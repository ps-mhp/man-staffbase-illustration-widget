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
 * CI-Farben als Grundpalette (Quelle: man-theme, `design/craft/core-components/core-components.css`
 * und `design/ci/4.theme.css`). Farben sind sonst frei wählbar.
 */
export const CI_COLORS: Readonly<Record<string, string>> = {
  "MAN-Anthrazit": "#303C49",
  "MAN-Rot": "#E40045",
  "MAN-Gelb": "#FFCD00",
  "MAN-Gruen": "#91B900",
  "MAN-Blau": "#4B96D2",
  "MAN-Silber": "#8F8F8F",
  Paper: "#FFFFFF",
  Black: "#000000",
};

export const CI_PALETTE: readonly string[] = Object.values(CI_COLORS);

const channel = (value: number): string =>
  Math.round(Math.min(255, Math.max(0, value)))
    .toString(16)
    .padStart(2, "0")
    .toUpperCase();

export const rgbToHex = (r: number, g: number, b: number): string => `#${channel(r)}${channel(g)}${channel(b)}`;

/** Naive Umrechnung ohne Farbprofil; nur für Farbfelder außerhalb der CI-Tabelle. */
export function cmykToHex(c: number, m: number, y: number, k: number): string {
  const value = (part: number) => 255 * (1 - part / 100) * (1 - k / 100);
  return rgbToHex(value(c), value(m), value(y));
}

/** InDesign-Tönung: `percent` % Farbe, Rest Weiß. */
export function mixWithWhite(hex: string, percent: number): string {
  const n = parseInt(hex.slice(1), 16);
  const share = percent / 100;
  const mix = (value: number) => value * share + 255 * (1 - share);
  return rgbToHex(mix((n >> 16) & 255), mix((n >> 8) & 255), mix(n & 255));
}

const DRAWABLE_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

/**
 * Eine Farbe aus der Konfiguration, wie die Seite sie zeichnen darf:
 * `#RGB`, `#RRGGBB` oder `transparent`; alles andere `undefined`. Die
 * Konfiguration ist für die Seite nicht vertrauenswürdig: so kommt kein
 * `url(…)` (fremde Ressource) und kein anderer CSS-Wert in `fill`, `stroke`
 * oder `color`.
 */
export function safeColor(value: unknown): string | undefined {
  return typeof value === "string" && (value === "transparent" || DRAWABLE_COLOR.test(value)) ? value : undefined;
}

