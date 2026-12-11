/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/**
 * Import-Dialog in einem Schritt: IDML und Grafiken (auch ganze Ordner)
 * wählen oder hereinziehen; passende Bilder werden gesucht, .ai/.pdf in PNG
 * umgewandelt, hochgeladen und zugeordnet. Nur Fehlendes wird gezeigt.
 */

import React, { ReactElement, useRef, useState } from "react";
import { FileUp, FolderOpen } from "lucide-react";
import { DropZone } from "@man/config-ui/drop/drop-zone";
import { Field } from "@man/config-ui/form/field";
import { Note } from "@man/config-ui/form/note";
import { Button } from "@man/config-ui/primitives/button";
import { Input } from "@man/config-ui/primitives/input";
import { MediaClient } from "@shared/media/media-client";
import { MediaAdapter, PickedMedia } from "@shared/media/media-picker";
import { messageOf, pickMedia } from "@shared/media/media-picker-model";
import { useMediaDrop } from "@shared/media/use-media-drop";

import { PickImage, vectorMediaAdapter } from "../editor/image-slot";
import { ImportResult, UnresolvedLink, importIdml } from "../idml/import";
import { IllustrationConfig } from "../model/types";
import { droppedFiles, hasFiles } from "./dropped-files";
import {
  IMAGE_FILE_ACCEPT,
  IMPORT_FILE_ACCEPT,
  applyImport,
  canvasLabel,
  defaultFontSizes,
  imageFrameWidths,
  importErrorMessage,
  isIdmlFile,
  isVectorFile,
  matchImages,
  matchUpload,
  readFileBytes,
  replacesLayouts,
  sortImportFiles,
  toFontSizes,
  withImageType,
} from "./import-model";
import { VectorImageError, vectorToPng } from "./vector-image";

export interface ImportPanelProps {
  current: IllustrationConfig;
  client: MediaClient;
  pick: PickImage;
  onImport: (config: IllustrationConfig) => void;
  onCancel: () => void;
  /** Nur für Tests austauschbar. */
  readFile?: (file: File) => Promise<Uint8Array>;
  /** Nur für Tests austauschbar: .ai/.pdf → PNG. */
  convertVector?: (file: File, frameWidth: number | undefined) => Promise<File>;
}

/** Die gelesene Datei und ihre Vorschau (Import ohne Bilder und Webgrößen). */
interface Loaded {
  bytes: Uint8Array;
  preview: ImportResult;
  canvasId: string | undefined;
}

interface Assigned {
  url: string;
  fileName: string;
}

/** Eine Datei vom Rechner je Verknüpfung: wird umgewandelt, hochgeladen oder ist gescheitert. */
type Upload = { busy: true; step: "convert" | "upload" } | { busy: false; error: string };

const WAITING_HINT = "Die Grafiken werden zugeordnet, sobald eine IDML-Datei geladen ist.";

const sizeTexts = (preview: ImportResult): Record<string, string> =>
  Object.fromEntries(
    Object.entries(defaultFontSizes(preview.config.textStyles)).map(([name, size]) => [name, String(size)]),
  );

const plural = (count: number): string => (count === 1 ? "Bild" : "Bilder");

function foundText(found: number, total: number): string {
  return found === total ? `${total} ${plural(total)} gefunden` : `${found} von ${total} Bildern gefunden`;
}

/** Leert die Eingabe, damit dieselbe Datei erneut gewählt werden kann. */
function takeInput(event: React.ChangeEvent<HTMLInputElement>): File[] {
  const files = Array.from(event.target.files ?? []);
  event.target.value = "";
  return files;
}

// `webkitdirectory` fehlt in Reacts Typen; React reicht das Attribut so an das DOM durch.
const FOLDER_INPUT = { webkitdirectory: "" } as React.InputHTMLAttributes<HTMLInputElement>;

export function ImportPanel({
  current,
  client,
  pick,
  onImport,
  onCancel,
  readFile = readFileBytes,
  convertVector = vectorToPng,
}: ImportPanelProps): ReactElement {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sizes, setSizes] = useState<Record<string, string>>({});
  const [images, setImages] = useState<Record<string, Assigned>>({});
  const [dropStatus, setDropStatus] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [uploads, setUploads] = useState<Record<string, Upload>>({});
  const [fileNotes, setFileNotes] = useState<string[]>([]);
  const [filesOver, setFilesOver] = useState(false);
  /** Die Verknüpfungen der geladenen Datei – für Rückrufe nach `await`. */
  const linksRef = useRef<readonly UnresolvedLink[] | null>(null);
  /** Rahmenbreite je Verknüpfung: Zielgröße beim Umwandeln von .ai/.pdf. */
  const widthsRef = useRef<Record<string, number>>({});
  /** Bilder, die vor der IDML kamen. */
  const pendingRef = useRef<File[]>([]);
  /** Je Verknüpfung der jüngste Upload; ältere und solche zu einer früheren Datei verfallen. */
  const uploadTokens = useRef<Record<string, object>>({});
  const dragDepth = useRef(0);
  const filesInput = useRef<HTMLInputElement>(null);
  const folderInput = useRef<HTMLInputElement>(null);
  const linkInputs = useRef<Record<string, HTMLInputElement | null>>({});

  const forgetUpload = (key: string): void => {
    delete uploadTokens.current[key];
    setUploads((current) => {
      const rest = { ...current };
      delete rest[key];
      return rest;
    });
  };

  const assign = (key: string, media: PickedMedia): void => {
    forgetUpload(key);
    setImages((current) => ({ ...current, [key]: { url: media.url, fileName: media.fileName } }));
  };

  /** Beginnt einen Upload für die Verknüpfung; liefert, ob er noch der jüngste ist. */
  const startUpload = (key: string): (() => boolean) => {
    const token = {};
    uploadTokens.current[key] = token;
    return () => uploadTokens.current[key] === token;
  };

  const setUpload = (key: string, upload: Upload): void => setUploads((all) => ({ ...all, [key]: upload }));

  /** Wandelt .ai/.pdf um, lädt hoch und ordnet zu; scheitert eine Umwandlung, kommt der nächste Kandidat. */
  const uploadFor = async (link: UnresolvedLink, candidates: readonly File[]): Promise<void> => {
    const current = startUpload(link.key);
    let error = "";
    for (const file of candidates) {
      const vector = isVectorFile(file);
      setUpload(link.key, { busy: true, step: vector ? "convert" : "upload" });
      try {
        let image = file;
        if (vector) {
          image = await convertVector(file, widthsRef.current[link.key]);
          if (!current()) return;
          setUpload(link.key, { busy: true, step: "upload" });
        }
        const media = await pickMedia(client, await client.uploadMedia(withImageType(image)), true);
        if (current()) assign(link.key, media);
        return;
      } catch (err) {
        if (!current()) return;
        if (err instanceof VectorImageError) {
          error = err.message;
          continue;
        }
        error = messageOf(err, `„${file.name}“ konnte nicht hochgeladen werden.`);
        break;
      }
    }
    setUpload(link.key, { busy: false, error });
  };

  /**
   * Ein Bild aus der Mediathek; eine .ai/.pdf wandelt `pick` um und meldet
   * hierher. Erst die Wahl löst einen laufenden Upload ab – wer die Leiste
   * ohne Wahl schließt, lässt ihn weiterlaufen.
   */
  const pickFor = (link: UnresolvedLink): void => {
    let current: (() => boolean) | undefined;
    const ifCurrent =
      <T,>(apply: (value: T) => void) =>
      (value: T): void => {
        current ??= startUpload(link.key);
        if (current()) apply(value);
      };
    pick(
      `Bild für „${link.fileName}“`,
      ifCurrent((media: PickedMedia) => assign(link.key, media)),
      {
        frameWidth: widthsRef.current[link.key],
        onStep: ifCurrent((step: "convert" | "upload") => setUpload(link.key, { busy: true, step })),
        onError: ifCurrent((error: string) => setUpload(link.key, { busy: false, error })),
      },
    );
  };

  /** Eine abgelegte .ai/.pdf: umwandeln in Breite und mit Fortschritt der Verknüpfung, zu der sie passt. */
  const linkOfMedia = (fileName: string): UnresolvedLink | undefined =>
    linksRef.current === null ? undefined : matchUpload(linksRef.current, fileName);
  const vectorDrop = vectorMediaAdapter(client, {
    frameWidth: (item) => {
      const link = linkOfMedia(item.fileName);
      return link === undefined ? undefined : widthsRef.current[link.key];
    },
    onStep: (step, item) => {
      const link = linkOfMedia(item.fileName);
      if (link !== undefined) setUpload(link.key, { busy: true, step });
    },
    // Die Meldung steht schon unter der Liste (`drop.error`).
    onError: (_message, item) => {
      const link = linkOfMedia(item.fileName);
      if (link !== undefined) forgetUpload(link.key);
    },
    convert: convertVector,
  });
  // Ohne passende Verknüpfung gar nicht erst umwandeln – sonst bliebe ein PNG ohne Platz in der Mediathek.
  const dropAdapter: MediaAdapter = {
    ...vectorDrop,
    pick: (item) =>
      linkOfMedia(item.fileName) === undefined
        ? Promise.reject(new Error(`„${item.fileName}“ passt zu keinem verknüpften Bild.`))
        : vectorDrop.pick(item),
  };

  const drop = useMediaDrop({
    client,
    adapter: dropAdapter,
    disabled: loaded === null,
    onPick: (media) => {
      const link = loaded === null ? undefined : matchUpload(loaded.preview.unresolvedLinks, media.fileName);
      if (link === undefined) {
        setDropStatus(`„${media.fileName}“ passt zu keinem verknüpften Bild.`);
        return;
      }
      assign(link.key, media);
      setDropStatus(`„${media.fileName}“ für „${link.fileName}“ übernommen.`);
    },
  });

  const showPreview = (preview: ImportResult): void => {
    linksRef.current = preview.unresolvedLinks;
    widthsRef.current = imageFrameWidths(preview.config);
  };

  /** Liest die IDML; liefert ihre Verknüpfungen oder `null`, wenn sie nicht lesbar war. */
  const load = async (file: File): Promise<readonly UnresolvedLink[] | null> => {
    setError(null);
    setConfirming(false);
    // Bilder, die während des Ladens kommen, warten auf die neue Datei statt die alte zu treffen.
    linksRef.current = null;
    uploadTokens.current = {};
    setUploads({});
    try {
      const bytes = await readFile(file);
      const preview = importIdml(bytes);
      setLoaded({ bytes, preview, canvasId: preview.canvasCandidates[0] });
      setSizes(sizeTexts(preview));
      setImages({});
      setDropStatus("");
      showPreview(preview);
    } catch (err) {
      setLoaded(null);
      setError(importErrorMessage(err));
      linksRef.current = null;
    }
    return linksRef.current;
  };

  /** Gewählte oder abgelegte Dateien: die erste IDML laden, passende Grafiken hochladen, Rest still ignorieren. */
  const takeFiles = async (files: readonly File[]): Promise<void> => {
    const sorted = sortImportFiles(files);
    const links = sorted.idml === undefined ? linksRef.current : await load(sorted.idml);
    const candidates = [...pendingRef.current, ...sorted.images, ...sorted.vectors];
    const notes: string[] = [];
    if (sorted.idml !== undefined && sorted.ignored.some(isIdmlFile)) {
      notes.push(`Nur die erste IDML-Datei („${sorted.idml.name}“) wird importiert.`);
    }
    if (links === null) {
      pendingRef.current = candidates;
      setFileNotes(candidates.length > 0 ? [...notes, WAITING_HINT] : notes);
      return;
    }
    pendingRef.current = [];
    const { matched, unmatched } = matchImages(links, candidates);
    // Seiten-PDF und andere Vektordateien ohne passenden Namen gehören nicht zur Grafik.
    const strays = [...new Set(unmatched.filter((file) => !isVectorFile(file)).map((file) => file.name))];
    if (strays.length > 0) notes.push(`Nicht zugeordnet: ${strays.join(", ")}`);
    setFileNotes(notes);
    for (const { link, candidates: files } of matched) void uploadFor(link, files);
  };

  const fileDrop = {
    onDragEnter: (event: React.DragEvent) => {
      if (!hasFiles(event.dataTransfer)) return;
      event.preventDefault();
      dragDepth.current += 1;
      setFilesOver(true);
    },
    onDragOver: (event: React.DragEvent) => {
      if (!hasFiles(event.dataTransfer)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
    },
    onDragLeave: (event: React.DragEvent) => {
      if (!hasFiles(event.dataTransfer)) return;
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (dragDepth.current === 0) setFilesOver(false);
    },
    onDrop: (event: React.DragEvent) => {
      if (!hasFiles(event.dataTransfer)) return;
      event.preventDefault();
      dragDepth.current = 0;
      setFilesOver(false);
      droppedFiles(event.dataTransfer).then(takeFiles, () =>
        setError("Die abgelegten Dateien ließen sich nicht lesen."),
      );
    },
  };

  const chooseCanvas = (canvasId: string): void => {
    if (loaded === null) return;
    setError(null);
    try {
      const preview = importIdml(loaded.bytes, { canvasId });
      setLoaded({ ...loaded, preview, canvasId });
      showPreview(preview);
      setSizes((current) => ({ ...sizeTexts(preview), ...current }));
    } catch (err) {
      setError(importErrorMessage(err));
    }
  };

  const runImport = (): void => {
    if (loaded === null) return;
    if (replacesLayouts(current) && !confirming) {
      setConfirming(true);
      return;
    }
    setError(null);
    let result: ImportResult;
    try {
      result = importIdml(loaded.bytes, {
        canvasId: loaded.canvasId,
        fontSizes: toFontSizes(sizes),
        images: Object.fromEntries(Object.entries(images).map(([key, image]) => [key, image.url])),
      });
    } catch (err) {
      setError(importErrorMessage(err));
      return;
    }
    onImport(applyImport(current, result.config));
  };

  const preview = loaded?.preview;
  const styles = preview === undefined ? [] : Object.entries(preview.config.textStyles);
  const links = preview?.unresolvedLinks ?? [];
  const found = links.filter((link) => images[link.key] !== undefined && uploads[link.key] === undefined);
  const open = links.filter((link) => !found.includes(link));
  const uploading = Object.values(uploads).some((upload) => upload.busy);

  const linkStatus = (link: UnresolvedLink): ReactElement | null => {
    const upload = uploads[link.key];
    if (upload?.busy === true) {
      return (
        <span className="illustration-import__hint">
          {upload.step === "convert" ? "wird umgewandelt …" : "wird hochgeladen …"}
        </span>
      );
    }
    if (upload?.busy === false) return <span className="illustration-import__error">{upload.error}</span>;
    return null;
  };

  return (
    // Die ganze Ansicht nimmt Dateien an: daneben abgelegt, öffnete der Browser sie sonst selbst.
    <div
      className={`illustration-import-area${filesOver ? " illustration-import-area--over" : ""}`}
      data-testid="illustration-import"
      {...fileDrop}
    >
      <div className="illustration-import">
        <h2 className="illustration-import__title">Aus InDesign importieren</h2>

        <div className={`illustration-import__drop${loaded === null ? "" : " illustration-import__drop--compact"}`}>
          <FileUp className="illustration-import__drop-icon" aria-hidden />
          <p className="illustration-import__drop-text">IDML-Datei und Grafiken hierher ziehen – auch ganze Ordner</p>
          <div className="illustration-import__drop-actions">
            <Button onClick={() => filesInput.current?.click()}>
              <FileUp aria-hidden />
              Dateien wählen
            </Button>
            <Button variant="outline" onClick={() => folderInput.current?.click()}>
              <FolderOpen aria-hidden />
              Ordner wählen
            </Button>
          </div>
          <p className="illustration-import__hint">.ai-Dateien werden automatisch in PNG umgewandelt.</p>
          <input
            ref={filesInput}
            type="file"
            hidden
            multiple
            accept={IMPORT_FILE_ACCEPT}
            aria-label="IDML-Datei und Grafiken"
            onChange={(event) => {
              const files = takeInput(event);
              if (files.length > 0) void takeFiles(files);
            }}
          />
          <input
            ref={folderInput}
            type="file"
            hidden
            multiple
            {...FOLDER_INPUT}
            aria-label="Ordner mit IDML-Datei und Grafiken"
            onChange={(event) => {
              const files = takeInput(event);
              if (files.length > 0) void takeFiles(files);
            }}
          />
        </div>

        <p role="status" className="illustration-import__hint">
          {fileNotes.map((note) => (
            <span key={note} className="illustration-import__warning">
              {note}
            </span>
          ))}
        </p>
        {error !== null && (
          <p role="alert" className="illustration-import__error">
            {error}
          </p>
        )}
        {preview !== undefined && preview.warnings.length > 0 && (
          <Note tone="warning" data-testid="illustration-import-warnings">
            {preview.warnings.map((warning) => (
              <span key={warning} className="illustration-import__warning">
                {warning}
              </span>
            ))}
          </Note>
        )}

        {preview !== undefined && preview.canvasCandidates.length > 1 && (
          <Field label="Zeichenfläche">
            <select
              className="illustration-import__select"
              value={loaded?.canvasId}
              onChange={(event) => chooseCanvas(event.target.value)}
            >
              {preview.canvasCandidates.map((id, index) => (
                <option key={id} value={id}>
                  {canvasLabel(index)}
                </option>
              ))}
            </select>
          </Field>
        )}

        {links.length > 0 && (
          <DropZone zone={drop} busy={drop.busy} label="Bild zuordnen" data-testid="illustration-import-links">
            <details className="illustration-import__found">
              <summary className="illustration-import__summary">{foundText(found.length, links.length)}</summary>
              <ul className="illustration-import__links">
                {found.map((link) => (
                  <li key={link.key} className="illustration-import__link">
                    <span className="illustration-import__file">{link.fileName}</span>
                    <span>{`→ ${images[link.key]!.fileName}`}</span>
                  </li>
                ))}
              </ul>
            </details>
            {open.length > 0 && (
              <ul className="illustration-import__links illustration-import__missing">
                {open.map((link) => (
                  <li key={link.key} className="illustration-import__link">
                    <span className="illustration-import__file">{link.fileName}</span>
                    {linkStatus(link)}
                    <span className="illustration-import__link-actions">
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label={`Datei für „${link.fileName}“ wählen`}
                        onClick={() => linkInputs.current[link.key]?.click()}
                      >
                        Datei wählen
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Bild für „${link.fileName}“ aus der Mediathek wählen`}
                        onClick={() => pickFor(link)}
                      >
                        Aus Mediathek
                      </Button>
                    </span>
                    <input
                      ref={(input) => {
                        linkInputs.current[link.key] = input;
                      }}
                      type="file"
                      hidden
                      accept={IMAGE_FILE_ACCEPT}
                      aria-label={`Datei für „${link.fileName}“`}
                      onChange={(event) => {
                        const [file] = takeInput(event);
                        if (file !== undefined) void uploadFor(link, [file]);
                      }}
                    />
                  </li>
                ))}
              </ul>
            )}
            {/* Sichtbar und zugleich die einzige Ansage der Zuordnung; steht von
                Anfang an da, damit Screenreader die Änderung vorlesen. */}
            <p role="status" className="illustration-import__hint">
              {dropStatus}
            </p>
            {drop.error !== null && (
              <p role="alert" className="illustration-import__error">
                {drop.error}
              </p>
            )}
          </DropZone>
        )}

        {styles.length > 0 && (
          <details className="illustration-import__sizes">
            <summary className="illustration-import__summary">Schriftgrößen fürs Web</summary>
            <table className="illustration-import__table">
              <thead>
                <tr>
                  <th scope="col">Absatzformat</th>
                  <th scope="col">Druck</th>
                  <th scope="col">Web (px)</th>
                </tr>
              </thead>
              <tbody>
                {styles.map(([name, style]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{style.fontSize}</td>
                    <td>
                      <Input
                        aria-label={`${name}: Webgröße (px)`}
                        inputMode="decimal"
                        value={sizes[name] ?? ""}
                        onChange={(event) => {
                          const text = event.target.value;
                          setSizes((current) => ({ ...current, [name]: text }));
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        )}

        {confirming && (
          <Note tone="warning" data-testid="illustration-import-confirm">
            Die vorhandene Grafik und alle ihre Layouts werden ersetzt.
          </Note>
        )}

        <div className="illustration-import__actions">
          <Button variant="ghost" onClick={onCancel}>
            Abbrechen
          </Button>
          <Button disabled={loaded === null || uploading} onClick={runImport}>
            {confirming ? "Ersetzen" : "Importieren"}
          </Button>
        </div>
      </div>
    </div>
  );
}
