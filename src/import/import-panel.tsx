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

/** Import-Dialog: IDML lesen, Zeichenfläche, Webgrößen und Bilder wählen, übernehmen. */

import React, { ReactElement, useState } from "react";
import { DropZone } from "@man/config-ui/drop/drop-zone";
import { Field } from "@man/config-ui/form/field";
import { FormSection } from "@man/config-ui/form/form-section";
import { Note } from "@man/config-ui/form/note";
import { Button } from "@man/config-ui/primitives/button";
import { Input } from "@man/config-ui/primitives/input";
import { MediaClient } from "@shared/media/media-client";
import { PickedMedia } from "@shared/media/media-picker";
import { useMediaDrop } from "@shared/media/use-media-drop";

import { PickImage } from "../editor/settings-panel";
import { ImportResult, importIdml } from "../idml/import";
import { IllustrationConfig } from "../model/types";
import {
  applyImport,
  canvasLabel,
  defaultFontSizes,
  importErrorMessage,
  isUnsupportedLink,
  matchUpload,
  readFileBytes,
  replacesLayouts,
  toFontSizes,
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

  const assign = (key: string, media: PickedMedia): void =>
    setImages((current) => ({ ...current, [key]: { url: media.url, fileName: media.fileName } }));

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

  const load = async (file: File): Promise<void> => {
    setError(null);
    setConfirming(false);
    try {
      const bytes = await readFile(file);
      const preview = importIdml(bytes);
      setLoaded({ bytes, preview, canvasId: preview.canvasCandidates[0] });
      setSizes(sizeTexts(preview));
      setImages({});
      setDropStatus("");
    } catch (err) {
      setLoaded(null);
      setError(importErrorMessage(err));
    }
  };

  const chooseCanvas = (canvasId: string): void => {
    if (loaded === null) return;
    setError(null);
    try {
      const preview = importIdml(loaded.bytes, { canvasId });
      setLoaded({ ...loaded, preview, canvasId });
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

  return (
    <div className="illustration-import" data-testid="illustration-import">
      <h2 className="illustration-import__title">Aus InDesign importieren</h2>

      <FormSection title="Datei" description="Eine IDML-Datei aus InDesign (Datei → Exportieren → InDesign Markup).">
        <Field label="IDML-Datei">
          <input
            type="file"
            accept=".idml"
            onChange={(event) => {
              const file = event.target.files?.[0];
              // Leeren, damit dieselbe Datei erneut gewählt werden kann.
              event.target.value = "";
              if (file !== undefined) void load(file);
            }}
          />
        </Field>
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
          description="Je Bild eine Datei aus der Mediathek wählen oder aus der Leiste hierher ziehen; gleiche Namen werden automatisch zugeordnet."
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
                return (
                  <li key={link.key} className="illustration-import__link">
                    <span className="illustration-import__file">{link.fileName}</span>
                    {assigned !== undefined ? (
                      <span>{`→ ${assigned.fileName}`}</span>
                    ) : (
                      <span className="illustration-import__hint">
                        {isUnsupportedLink(link.fileName) ? "Als SVG oder PNG exportieren" : "noch keine Datei"}
                      </span>
                    )}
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
        <Button disabled={loaded === null} onClick={runImport}>
          {confirming ? "Ersetzen" : "Importieren"}
        </Button>
      </div>
    </div>
  );
}
