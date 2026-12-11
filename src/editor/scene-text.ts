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
 * Text zwischen Modell und Excalidraw. Excalidraw kennt je Textelement nur
 * einen Klartext, eine Farbe und eine Größe; das Modell kennt Absätze mit
 * Format und Runs mit Farbe und Fett. Die Absätze reisen deshalb in
 * `customData` mit, abgeglichen wird nur Zeile für Zeile (Spec, Abschnitt Editor).
 */

import { round2, round4 } from "../model/round";
import { paragraphText } from "../model/text";
import { Paragraph, Run, TextStyle } from "../model/types";

export type TextStyles = Readonly<Record<string, TextStyle>>;

/** Für Absätze, deren Format nicht (mehr) in `textStyles` steht. */
export const FALLBACK_STYLE: TextStyle = { fontSize: 16, lineHeight: 20, fontWeight: 400, color: "#000000" };

export const styleOf = (styles: TextStyles, name: string | undefined): TextStyle =>
  (name === undefined ? undefined : styles[name]) ?? FALLBACK_STYLE;

export const sameColor = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

/** Je Absatz eine Zeile – so steht der Text im Excalidraw-Element. */
export const editorText = (paragraphs: readonly Paragraph[]): string => paragraphs.map(paragraphText).join("\n");

/** Excalidraw zeigt eine Farbe je Element: die des ersten Runs, sonst die seines Formats. */
export function shownColor(paragraphs: readonly Paragraph[], styles: TextStyles): string {
  const first = paragraphs[0];
  return first?.runs[0]?.color ?? styleOf(styles, first?.style).color;
}

/** Alle Runs in `color`; entspricht sie der Farbe des Formats, ohne eigene Farbe. */
export function recolor(paragraphs: readonly Paragraph[], color: string, styles: TextStyles): Paragraph[] {
  return paragraphs.map((paragraph) => {
    const plain = sameColor(color, styleOf(styles, paragraph.style).color);
    return {
      ...paragraph,
      runs: paragraph.runs.map((run): Run => {
        const next: Run = { ...run };
        delete next.color;
        if (!plain) next.color = color;
        return next;
      }),
    };
  });
}

/** Absätze aus `customData` eines kopierten oder eingefügten Elements. */
export function readBaseline(customData: unknown): Paragraph[] | undefined {
  if (typeof customData !== "object" || customData === null) return undefined;
  const paragraphs = (customData as { paragraphs?: unknown }).paragraphs;
  return Array.isArray(paragraphs) ? (paragraphs as Paragraph[]) : undefined;
}

/**
 * Rahmenhöhe eines freien Textes aus `customData`: Excalidraw zeigt Text nur
 * so hoch wie seinen Inhalt, eine Kopie behält so den Rahmen des Originals.
 * `customData` kann aus der Zwischenablage stammen: nur positive Zahlen gelten.
 */
export function readFrameHeight(customData: unknown): number | undefined {
  if (typeof customData !== "object" || customData === null) return undefined;
  const height = (customData as { frameHeight?: unknown }).frameHeight;
  return typeof height === "number" && Number.isFinite(height) && height > 0 ? height : undefined;
}

/**
 * Klartext und Farbe aus Excalidraw zurück in Absätze. Unveränderte Zeilen
 * behalten Format, Farben und Fett. Eine geänderte oder neue Zeile nimmt
 * Format, Farbe und Fett des ersten Runs der Zeile an ihrer Stelle (sonst der
 * letzten, sonst `styleName`); weitere Wechsel in der Zeile gehen verloren.
 * Hat sich die Farbe des Elements geändert, gilt sie für alle Runs.
 */
export function paragraphsFromScene(
  text: string,
  color: string,
  baseline: readonly Paragraph[],
  styleName: string,
  styles: TextStyles,
): Paragraph[] {
  const before = baseline.length > 0 ? shownColor(baseline, styles) : styleOf(styles, styleName).color;
  const paragraphs = text.split("\n").map((line, index): Paragraph => {
    const old = baseline[index];
    if (old !== undefined && paragraphText(old) === line) return old;
    const model = old ?? baseline[baseline.length - 1];
    const first = model?.runs[0];
    const run: Run = {
      text: line,
      ...(first?.color !== undefined ? { color: first.color } : {}),
      ...(first?.bold ? { bold: true } : {}),
    };
    return { style: model?.style ?? styleName, runs: line === "" ? [] : [run] };
  });
  return sameColor(color, before) ? paragraphs : recolor(paragraphs, color, styles);
}

/** Excalidraw misst die Zeilenhöhe einheitenlos, das Modell in px. */
export const lineHeightOf = (style: TextStyle): number => round4(style.lineHeight / style.fontSize);

export function fontScaleOf(fontSize: number, style: TextStyle): number | undefined {
  const scale = fontSize / style.fontSize;
  return Math.abs(scale - 1) < 0.001 ? undefined : round4(scale);
}

/** Ein Format für neuen Text: „Text“, sonst das erste vorhandene, sonst ein neues „Text“. */
export function ensureTextStyle(
  styles: TextStyles,
  fontSize: number,
): { textStyles: Record<string, TextStyle>; style: string } {
  if (styles.Text !== undefined) return { textStyles: { ...styles }, style: "Text" };
  const first = Object.keys(styles)[0];
  if (first !== undefined) return { textStyles: { ...styles }, style: first };
  return {
    textStyles: { Text: { fontSize, lineHeight: round2(fontSize * 1.25), fontWeight: 400, color: "#000000" } },
    style: "Text",
  };
}
