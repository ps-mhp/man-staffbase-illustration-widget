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

/** Farbwahl im Editor: die gemeinsame `ColorTool` mit den CI-Farben des Widgets. */

import React, { ReactElement } from "react";
import { ColorTool } from "@man/config-ui/toolbar/color-tool";
import type { BrandColor } from "@man/config-ui/toolbar/colors";
import { PaintBucket } from "lucide-react";

import { CI_COLORS } from "../model/colors";
import { IllustrationConfig } from "../model/types";
import { ColorTarget } from "./editor-ops";

const NAMES: Readonly<Record<string, string>> = {
  "MAN-Anthrazit": "Anthrazit",
  "MAN-Rot": "MAN Rot",
  "MAN-Gelb": "Gelb",
  "MAN-Gruen": "Grün",
  "MAN-Blau": "Blau",
  "MAN-Silber": "Silber",
  Paper: "Weiß",
  Black: "Schwarz",
};

/** `ColorTool` vergleicht in Kleinbuchstaben. */
export const ILLUSTRATION_PALETTE: readonly BrandColor[] = Object.entries(CI_COLORS).map(([key, hex]) => ({
  hex: hex.toLowerCase(),
  name: NAMES[key] ?? key,
  group: "brand",
}));

/** Alle Farben der Grafik, für „Eigene Farben“ in der Farbwahl. */
export function usedColors(config: IllustrationConfig): string[] {
  const colors: string[] = [];
  const add = (color: string | undefined): void => {
    if (color !== undefined && color !== "transparent" && !colors.includes(color)) colors.push(color);
  };
  for (const style of Object.values(config.textStyles)) add(style.color);
  for (const content of Object.values(config.elements)) {
    switch (content.type) {
      case "text":
        content.paragraphs.forEach((p) => p.runs.forEach((run) => add(run.color)));
        break;
      case "line":
      case "arrow":
        add(content.stroke);
        break;
      case "rect":
      case "ellipse":
      case "diamond":
        add(content.fill);
        add(content.stroke);
        content.label?.forEach((p) => p.runs.forEach((run) => add(run.color)));
        break;
      case "image":
        break;
    }
  }
  for (const layout of Object.values(config.layouts)) add(layout?.background?.color);
  return colors;
}

export interface ColorBarProps {
  disabled: boolean;
  /** Nur die Linienfarbe sperren, etwa wenn nur Bilder gewählt sind. */
  strokeDisabled?: boolean;
  /** Nur die Füllung sperren, etwa wenn keine Fläche gewählt ist. */
  fillDisabled?: boolean;
  /** Linienfarbe des ersten gewählten Elements. */
  stroke?: string;
  /** Füllung des ersten gewählten Elements. */
  fill?: string;
  recent: readonly string[];
  onApply: (target: ColorTarget, color: string) => void;
}

/** CI-Farbleiste über der Fläche: färbt die Auswahl in Excalidraw. */
export function ColorBar({
  disabled,
  strokeDisabled = false,
  fillDisabled = false,
  stroke,
  fill,
  recent,
  onApply,
}: ColorBarProps): ReactElement {
  return (
    <div className="illustration-editor__colors" role="group" aria-label="Farbe der Auswahl">
      <ColorTool
        label="Linie und Text"
        value={stroke}
        onChange={(hex) => onApply("stroke", hex)}
        disabled={disabled || strokeDisabled}
        glyph="A"
        palette={ILLUSTRATION_PALETTE}
        recent={recent}
        testId="illustration-stroke"
      />
      <ColorTool
        label="Füllung"
        value={fill}
        onChange={(hex) => onApply("background", hex)}
        onClear={() => onApply("background", "transparent")}
        clearLabel="Keine"
        disabled={disabled || fillDisabled}
        glyph={<PaintBucket aria-hidden className="size-4" />}
        palette={ILLUSTRATION_PALETTE}
        recent={recent}
        testId="illustration-fill"
      />
    </div>
  );
}
