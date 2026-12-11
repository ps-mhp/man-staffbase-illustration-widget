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
 * Icons auf der Fläche: Excalidraw kennt keine Icons, nur Bilder. Ein Icon
 * ist dort ein Bild-Element, dessen Datei eine SVG-dataURL aus der
 * gespeicherten Zeichnung ist; die Kennung (ID, viewBox, Pfade) steht in
 * `customData`, die Farbe in `strokeColor`. So färbt die Linienfarbe das
 * Icon, und Kopien (Duplizieren, Einfügen) bleiben Icons.
 *
 * Rein und ohne Excalidraw: Der Host spielt die Ergebnisse ein.
 */

import { IconContent, IconPath } from "../model/types";

/** Schlüssel in `customData` eines Icon-Elements. */
export const ICON_CUSTOM_DATA_KEY = "illustrationIcon";

/** Ein Icon ohne Farbe: das, was in `customData` steht. */
export type IconDrawing = Pick<IconContent, "icon" | "viewBox" | "paths">;

/** Die Datei eines Icons in einer Farbe; gleiche Zeichnung und Farbe ergeben dieselbe ID. */
export interface IconFile {
  fileId: string;
  url: string;
  mimeType: "image/svg+xml";
}

/** Längere Seite der SVG-Datei in px; ohne Maße hätte das Bild in Firefox keine Größe. */
const FILE_SIZE = 256;

const escapeAttribute = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Breite und Höhe der Datei im Seitenverhältnis der viewBox. */
function fileSize(viewBox: string): { width: number; height: number } {
  const [, , w = 1, h = 1] = viewBox.trim().split(/[\s,]+/).map(Number);
  if (!(w > 0) || !(h > 0)) return { width: FILE_SIZE, height: FILE_SIZE };
  const scale = FILE_SIZE / Math.max(w, h);
  return { width: Math.round(w * scale), height: Math.round(h * scale) };
}

/** Das SVG eines Icons in `color`. Alle Werte maskiert: `customData` kann aus der Zwischenablage stammen. */
export function iconSvgMarkup(drawing: Pick<IconContent, "viewBox" | "paths">, color: string): string {
  const { width, height } = fileSize(drawing.viewBox);
  const paths = drawing.paths
    .map((path) => `<path d="${escapeAttribute(path.d)}"${path.evenOdd ? ' fill-rule="evenodd"' : ""}/>`)
    .join("");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${escapeAttribute(drawing.viewBox)}" ` +
    `width="${width}" height="${height}" fill="${escapeAttribute(color)}">${paths}</svg>`
  );
}

/** FNV-1a, 32 Bit, zur Basis 36. */
function hashOf(text: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

/** Base64 der UTF-8-Bytes: `btoa` allein scheitert an Zeichen über 255 (etwa aus eingefügtem `customData`). */
const base64 = (text: string): string =>
  btoa(encodeURIComponent(text).replace(/%([0-9A-F]{2})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16))));

export function iconFileOf(drawing: Pick<IconContent, "viewBox" | "paths">, color: string): IconFile {
  const markup = iconSvgMarkup(drawing, color);
  return { fileId: `icon-${hashOf(markup)}`, url: `data:image/svg+xml;base64,${base64(markup)}`, mimeType: "image/svg+xml" };
}

export const iconCustomData = (content: IconDrawing): Record<string, IconDrawing> => ({
  [ICON_CUSTOM_DATA_KEY]: {
    icon: content.icon,
    viewBox: content.viewBox,
    paths: content.paths.map((path) => ({ ...path })),
  },
});

function readPath(value: unknown): IconPath | undefined {
  if (!isRecord(value) || typeof value.d !== "string") return undefined;
  return value.evenOdd === true ? { d: value.d, evenOdd: true } : { d: value.d };
}

/** Die Kennung eines Icon-Elements, oder `undefined` für alles andere. */
export function readIconDrawing(customData: unknown): IconDrawing | undefined {
  const data = isRecord(customData) ? customData[ICON_CUSTOM_DATA_KEY] : undefined;
  if (!isRecord(data) || typeof data.icon !== "string" || typeof data.viewBox !== "string") return undefined;
  if (!Array.isArray(data.paths) || data.paths.length === 0) return undefined;
  const paths = data.paths.map(readPath);
  if (paths.some((path) => path === undefined)) return undefined;
  return { icon: data.icon, viewBox: data.viewBox, paths: paths as IconPath[] };
}

/** Die Felder eines Excalidraw-Elements, die `iconFileFixes` liest. */
export interface IconSceneElement {
  id: string;
  type: string;
  isDeleted?: boolean;
  strokeColor: string;
  fileId?: string | null;
  customData?: unknown;
}

/**
 * Icons, deren Datei nicht (mehr) zur Linienfarbe passt – etwa nach der
 * Farbleiste oder „Stil einfügen“ –, mit der passenden Datei.
 */
export function iconFileFixes(elements: readonly IconSceneElement[]): { id: string; file: IconFile }[] {
  const fixes: { id: string; file: IconFile }[] = [];
  for (const element of elements) {
    if (element.isDeleted === true || element.type !== "image") continue;
    const drawing = readIconDrawing(element.customData);
    if (drawing === undefined) continue;
    const file = iconFileOf(drawing, element.strokeColor);
    if (file.fileId !== element.fileId) fixes.push({ id: element.id, file });
  }
  return fixes;
}
