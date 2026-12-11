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

/** Seitenleiste „Einstellungen“: alles, was nicht auf der Fläche gezeichnet wird. */

import React, { ReactElement, useState } from "react";
import { Field } from "@man/config-ui/form/field";
import { FormSection } from "@man/config-ui/form/form-section";
import { Note } from "@man/config-ui/form/note";
import { SegmentedField } from "@man/config-ui/form/segmented-field";
import { Button } from "@man/config-ui/primitives/button";
import { Input } from "@man/config-ui/primitives/input";
import { Textarea } from "@man/config-ui/primitives/textarea";
import { ColorTool } from "@man/config-ui/toolbar/color-tool";

import { adoptFromBase, hiddenIn, pendingFromBase, showIn } from "../model/layout-ops";
import { round2 } from "../model/round";
import { Breakpoint, IllustrationConfig } from "../model/types";
import { ILLUSTRATION_PALETTE, usedColors } from "./color-tools";
import type { PickImage } from "./image-slot";
import {
  BREAKPOINT_LABEL,
  ConfigUpdate,
  elementLabel,
  missingImageIds,
  setBackground,
  setCanvasSize,
  setImageSrc,
  setStyleSize,
} from "./editor-ops";

export type { PickImage };

/** Breiteste Stelle, an der ein Bild steht: Zielgröße beim Umwandeln einer .ai. */
const frameWidthOf = (config: IllustrationConfig, id: string): number | undefined => {
  const widths = Object.values(config.layouts).flatMap((layout) =>
    (layout?.items ?? []).filter((item) => item.id === id).map((item) => item.w),
  );
  return widths.length === 0 ? undefined : Math.max(...widths);
};

export interface SettingsPanelProps {
  config: IllustrationConfig;
  breakpoint: Breakpoint;
  update: ConfigUpdate;
  pickImage: PickImage;
}

/** Zahl in px; übernimmt beim Verlassen oder mit Enter, verwirft alles ≤ 0. */
function PxField({ label, value, onCommit }: { label: string; value: number; onCommit: (value: number) => void }): ReactElement {
  const [text, setText] = useState(String(value));
  const commit = (): void => {
    const parsed = Number(text.replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setText(String(value));
      return;
    }
    const next = round2(parsed);
    setText(String(next));
    if (next !== value) onCommit(next);
  };
  return (
    <Field label={label}>
      <Input
        type="text"
        inputMode="decimal"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") commit();
        }}
      />
    </Field>
  );
}

const FALLBACK_OPTIONS = [
  { id: "scale", label: "Skalieren" },
  { id: "link", label: "Link „Infografik anzeigen“" },
] as const;

const elementCount = (count: number): string => (count === 1 ? "1 neues Element" : `${count} neue Elemente`);

export function SettingsPanel({ config, breakpoint, update, pickImage }: SettingsPanelProps): ReactElement {
  const layout = config.layouts[breakpoint];
  const background = layout?.background;
  const missing = missingImageIds(config);
  const isBase = breakpoint === config.base;
  const hidden = hiddenIn(config, breakpoint);
  const pending = pendingFromBase(config, breakpoint);
  const styles = Object.entries(config.textStyles);

  return (
    <div className="flex flex-col gap-4">
      {layout !== undefined && (
        <FormSection title={`Zeichenfläche ${BREAKPOINT_LABEL[breakpoint]}`}>
          <PxField
            key={`w:${layout.width}`}
            label="Breite (px)"
            value={layout.width}
            onCommit={(width) => update((current) => setCanvasSize(current, breakpoint, { width }))}
          />
          <PxField
            key={`h:${layout.height}`}
            label="Höhe (px)"
            value={layout.height}
            onCommit={(height) => update((current) => setCanvasSize(current, breakpoint, { height }))}
          />
          <div className="flex items-center gap-2">
            <ColorTool
              label="Hintergrundfarbe"
              value={background?.color}
              onChange={(color) => update((current) => setBackground(current, breakpoint, { color }))}
              onClear={() => update((current) => setBackground(current, breakpoint, { color: null }))}
              clearLabel="Keine"
              glyph="■"
              palette={ILLUSTRATION_PALETTE}
              recent={usedColors(config)}
              testId="illustration-background"
            />
            <span className="text-[13px]">Hintergrundfarbe</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                pickImage("Hintergrundbild", (media) =>
                  update((current) => setBackground(current, breakpoint, { image: media.url })),
                )
              }
            >
              {background?.image === undefined ? "Hintergrundbild wählen" : "Hintergrundbild ändern"}
            </Button>
            {background?.image !== undefined && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => update((current) => setBackground(current, breakpoint, { image: null }))}
              >
                Hintergrundbild entfernen
              </Button>
            )}
          </div>
        </FormSection>
      )}

      {!isBase && layout !== undefined && (
        <FormSection title="Auf Mobil ausgeblendet">
          {pending.length > 0 && (
            <Note>
              {/* `Note` ist selbst ein `<p>`: kein verschachteltes `<p>`. */}
              <span className="mb-2 block">{`${elementCount(pending.length)} aus ${BREAKPOINT_LABEL[config.base]} übernehmen?`}</span>
              <Button size="sm" onClick={() => update((current) => adoptFromBase(current, breakpoint))}>
                Übernehmen
              </Button>
            </Note>
          )}
          {hidden.length === 0 ? (
            <p className="text-[13px] text-muted-foreground">Keine Elemente ausgeblendet.</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {hidden.map((id) => (
                <li key={id} className="flex items-center justify-between gap-2 text-[13px]">
                  <span>{elementLabel(config, id)}</span>
                  <Button
                    variant="outline"
                    size="xs"
                    aria-label={`${elementLabel(config, id)}: wieder einblenden`}
                    onClick={() => update((current) => showIn(current, breakpoint, id))}
                  >
                    Wieder einblenden
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </FormSection>
      )}

      {missing.length > 0 && (
        <FormSection title="Bilder ohne Datei">
          <ul className="flex flex-col gap-1">
            {missing.map((id) => {
              const label = elementLabel(config, id);
              return (
                <li key={id} className="flex items-center justify-between gap-2 text-[13px]">
                  <span>{label}</span>
                  <Button
                    variant="outline"
                    size="xs"
                    aria-label={`${label}: Datei wählen`}
                    onClick={() =>
                      pickImage(label, (media) => update((current) => setImageSrc(current, id, media.url)), {
                        frameWidth: frameWidthOf(config, id),
                      })
                    }
                  >
                    Datei wählen
                  </Button>
                </li>
              );
            })}
          </ul>
        </FormSection>
      )}

      <FormSection title="Textformate">
        {styles.length === 0 ? (
          <Note>Noch keine Textformate. Sie entstehen mit dem ersten Text oder beim Import.</Note>
        ) : (
          styles.map(([name, style]) => (
            <PxField
              key={`${name}:${style.fontSize}`}
              label={`${name}: Schriftgröße (px)`}
              value={style.fontSize}
              onCommit={(fontSize) => update((current) => setStyleSize(current, name, fontSize))}
            />
          ))
        )}
      </FormSection>

      <FormSection title="Darstellung">
        <SegmentedField
          label="Wenn die Grafik zu schmal wird"
          options={FALLBACK_OPTIONS}
          value={config.fallback}
          onChange={(fallback) => update((current) => ({ ...current, fallback }))}
        />
        <PxField
          key={`m:${config.mobileBelow}`}
          label="Mobil-Layout unter (px)"
          value={config.mobileBelow}
          onCommit={(mobileBelow) => update((current) => ({ ...current, mobileBelow }))}
        />
        <Field label="Alternativtext" hint="Beschreibt die Grafik für Screenreader.">
          <Textarea
            value={config.altText}
            onChange={(event) => {
              const altText = event.target.value;
              update((current) => ({ ...current, altText }));
            }}
          />
        </Field>
      </FormSection>
    </div>
  );
}
