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
 * Import-Dialog: IDML lesen, Zeichenfläche, Webgrößen und Bilder wählen,
 * übernehmen. Bilder vom Rechner (gewählt oder hereingezogen) werden nur
 * hochgeladen, wenn ihr Name zu einer Verknüpfung passt.
 */

import React, { ReactElement, useRef, useState } from "react";
import { DropZone } from "@man/config-ui/drop/drop-zone";
import { Field } from "@man/config-ui/form/field";
import { FormSection } from "@man/config-ui/form/form-section";
import { Note } from "@man/config-ui/form/note";
import { Button } from "@man/config-ui/primitives/button";
import { Input } from "@man/config-ui/primitives/input";
import { MediaClient } from "@shared/media/media-client";
import { PickedMedia } from "@shared/media/media-picker";
import { messageOf, pickMedia } from "@shared/media/media-picker-model";
import { useMediaDrop } from "@shared/media/use-media-drop";

import { PickImage } from "../editor/settings-panel";
import { ImportResult, UnresolvedLink, importIdml } from "../idml/import";
import { IllustrationConfig } from "../model/types";
import { droppedFiles, hasFiles } from "./dropped-files";
import {
  IMPORT_FILE_ACCEPT,
  applyImport,
  canvasLabel,
  defaultFontSizes,
  importErrorMessage,
  isIdmlFile,
  isUnsupportedLink,
  matchImages,
  matchUpload,
  readFileBytes,
  replacesLayouts,
  sortImportFiles,
  toFontSizes,
  withImageType,
} from "./import-model";

export interface ImportPanelProps {
  current: IllustrationConfig;
  client: MediaClient;
  pick: PickImage;
  onImport: (config: IllustrationConfig) => void;
  onCancel: () => void;
  /** Nur für Tests austauschbar. */
  readFile?: (file: File) => Promise<Uint8Array>;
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

/** Ein Upload vom Rechner je Verknüpfung: läuft noch oder ist gescheitert. */
type Upload = { busy: true } | { busy: false; error: string };

export const VECTOR_HINT = "Bitte als PNG oder SVG exportieren (z. B. InDesign → Export → HTML liefert passende PNGs).";
const WAITING_HINT = "Die Bilder werden zugeordnet, sobald eine IDML-Datei geladen ist.";

const sizeTexts = (preview: ImportResult): Record<string, string> =>
  Object.fromEntries(
    Object.entries(defaultFontSizes(preview.config.textStyles)).map(([name, size]) => [name, String(size)]),
  );

export function ImportPanel({
  current,
  client,
  pick,
  onImport,
  onCancel,
  readFile = readFileBytes,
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
  /** Bilder, die vor der IDML kamen. */
  const pendingRef = useRef<File[]>([]);
  /** Je Verknüpfung der jüngste Upload; ältere und solche zu einer früheren Datei verfallen. */
  const uploadTokens = useRef<Record<string, object>>({});
  const dragDepth = useRef(0);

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

  const uploadFor = async (link: UnresolvedLink, file: File): Promise<void> => {
    const token = {};
    uploadTokens.current[link.key] = token;
    setUploads((current) => ({ ...current, [link.key]: { busy: true } }));
    try {
      const media = await pickMedia(client, await client.uploadMedia(withImageType(file)), true);
      if (uploadTokens.current[link.key] === token) assign(link.key, media);
    } catch (err) {
      if (uploadTokens.current[link.key] !== token) return;
      const error = messageOf(err, `„${file.name}“ konnte nicht hochgeladen werden.`);
      setUploads((current) => ({ ...current, [link.key]: { busy: false, error } }));
    }
  };

  const drop = useMediaDrop({
    client,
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
      linksRef.current = preview.unresolvedLinks;
    } catch (err) {
      setLoaded(null);
      setError(importErrorMessage(err));
      linksRef.current = null;
    }
    return linksRef.current;
  };

  /** Gewählte oder abgelegte Dateien: die erste IDML laden, passende Bilder hochladen. */
  const takeFiles = async (files: readonly File[]): Promise<void> => {
    const sorted = sortImportFiles(files);
    const links = sorted.idml === undefined ? linksRef.current : await load(sorted.idml);
    const images = [...pendingRef.current, ...sorted.images];
    const notes: string[] = [];
    if (sorted.idml !== undefined && sorted.ignored.some(isIdmlFile)) {
      notes.push(`Nur die erste IDML-Datei („${sorted.idml.name}“) wird importiert.`);
    }
    if (sorted.vectors.length > 0) notes.push(VECTOR_HINT);
    if (links === null) {
      pendingRef.current = images;
      setFileNotes(images.length > 0 ? [...notes, WAITING_HINT] : notes);
      return;
    }
    pendingRef.current = [];
    const { matched, unmatched } = matchImages(links, images);
    const unmatchedNotes = unmatched.map((file) => `„${file.name}“ passt zu keinem verknüpften Bild.`);
    // Gleichnamige Dateien aus verschiedenen Ordnern ergäben doppelte Hinweise.
    setFileNotes([...new Set([...notes, ...unmatchedNotes])]);
    for (const { link, file } of matched) void uploadFor(link, file);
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
      linksRef.current = preview.unresolvedLinks;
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
  const uploading = Object.values(uploads).some((upload) => upload.busy);

  return (
    // Die ganze Ansicht nimmt Dateien an: daneben abgelegt, öffnete der Browser sie sonst selbst.
    <div
      className={`illustration-import-area${filesOver ? " illustration-import-area--over" : ""}`}
      data-testid="illustration-import"
      {...fileDrop}
    >
      <div className="illustration-import">
        <h2 className="illustration-import__title">Aus InDesign importieren</h2>

        <FormSection
          title="Datei"
          description="Die IDML-Datei aus InDesign (Datei → Exportieren → InDesign Markup) und die Bilder dazu. Wählen Sie alles zusammen oder ziehen Sie Dateien und Ordner hierher. Tipp: InDesign → Exportieren → HTML legt die Bilder passend benannt im Ordner „…-web-resources/image“ ab."
        >
          <Field label="IDML-Datei und Bilder">
            <input
              type="file"
              multiple
              accept={IMPORT_FILE_ACCEPT}
              onChange={(event) => {
                const files = Array.from(event.target.files ?? []);
                // Leeren, damit dieselbe Datei erneut gewählt werden kann.
                event.target.value = "";
                if (files.length > 0) void takeFiles(files);
              }}
            />
          </Field>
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
        </FormSection>

        {preview !== undefined && preview.canvasCandidates.length > 1 && (
          <FormSection title="Welche Fläche?" description="Mehrere gefüllte Rechtecke kommen als Zeichenfläche infrage.">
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
          </FormSection>
        )}

        {styles.length > 0 && (
          <FormSection title="Schriftgrößen fürs Web" description="Druckgröße aus InDesign, daneben die Größe im Web.">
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
          </FormSection>
        )}

        {links.length > 0 && (
          <FormSection
            title="Verknüpfte Bilder"
            description="Bilder vom Rechner mit gleichem Namen (Endung egal) lädt der Import beim Wählen oder Hereinziehen hoch und ordnet sie zu – etwa aus dem Ordner „…-web-resources/image“ des HTML-Exports. Sie können je Bild auch eine Datei aus der Mediathek wählen oder aus der Leiste hierher ziehen."
          >
            <DropZone
              zone={drop}
              busy={drop.busy}
              label="Bild zuordnen"
              data-testid="illustration-import-links"
            >
              <ul className="illustration-import__links">
                {links.map((link) => {
                  const assigned = images[link.key];
                  const upload = uploads[link.key];
                  return (
                    <li key={link.key} className="illustration-import__link">
                      <span className="illustration-import__file">{link.fileName}</span>
                      {upload?.busy === true ? (
                        <span className="illustration-import__hint">wird hochgeladen …</span>
                      ) : assigned !== undefined ? (
                        <span>{`→ ${assigned.fileName}`}</span>
                      ) : (
                        <span className="illustration-import__hint">
                          {isUnsupportedLink(link.fileName) ? "Als SVG oder PNG exportieren" : "noch keine Datei"}
                        </span>
                      )}
                      {upload?.busy === false && <span className="illustration-import__error">{upload.error}</span>}
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label={`Bild für „${link.fileName}“ wählen`}
                        onClick={() => pick(`Bild für „${link.fileName}“`, (media) => assign(link.key, media))}
                      >
                        Wählen
                      </Button>
                    </li>
                  );
                })}
              </ul>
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
            <p className="illustration-import__hint">
              Bilder ohne Datei bleiben leer und lassen sich später rechts unter „Bilder ohne Datei“ wählen.
            </p>
          </FormSection>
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
