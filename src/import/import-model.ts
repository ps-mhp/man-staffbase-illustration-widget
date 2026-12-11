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

/** Reine Hilfen des Import-Dialogs: Webgrößen, Bildzuordnung, Übernehmen. */

import { UnresolvedLink, keyOf } from "../idml/import";
import { IdmlError } from "../idml/xml";
import { IllustrationConfig, TextStyle } from "../model/types";
import { isEmptyConfig } from "../editor/editor-ops";

/** MAN-Vorgaben fürs Web (Spec „Textgrößen fürs Web“); sonst gilt die Druckgröße. */
export const MAN_WEB_SIZES: Readonly<Record<string, number>> = { Infografik_Text: 14, Infografik_Head: 28 };

export function defaultFontSizes(textStyles: Readonly<Record<string, TextStyle>>): Record<string, number> {
  return Object.fromEntries(
    Object.entries(textStyles).map(([name, style]) => [name, MAN_WEB_SIZES[name] ?? style.fontSize]),
  );
}

/** Eingaben der Tabelle → `ImportOptions.fontSizes`; leere und ungültige fallen weg. */
export function toFontSizes(texts: Readonly<Record<string, string>>): Record<string, number> {
  const sizes: Record<string, number> = {};
  for (const [name, text] of Object.entries(texts)) {
    const size = Number(text.trim().replace(",", "."));
    if (Number.isFinite(size) && size > 0) sizes[name] = size;
  }
  return sizes;
}

/** Verknüpfung auf eine Illustrator-Datei: die Mediathek-Leiste bietet solche Dateien nicht an. */
export const isUnsupportedLink = (fileName: string): boolean => /\.ai$/i.test(fileName);

/** Die Verknüpfung, die wie die Datei heißt – Endung und Groß-/Kleinschreibung egal. */
export function matchUpload(links: readonly UnresolvedLink[], fileName: string): UnresolvedLink | undefined {
  const key = keyOf(fileName).toLowerCase();
  return links.find((link) => link.key.toLowerCase() === key);
}

/** Bildformate, die der Import vom Rechner hochlädt, mit ihrem MIME-Typ. */
const IMAGE_TYPES: Readonly<Record<string, string>> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  svg: "image/svg+xml",
  webp: "image/webp",
  gif: "image/gif",
};

/** Illustrator- und PDF-Dateien wandelt der Import im Browser in PNG um. */
const VECTOR_EXTENSIONS = new Set(["ai", "pdf"]);

/** Für die Wahl eines einzelnen Bildes zu einer Verknüpfung. */
export const IMAGE_FILE_ACCEPT = [...Object.keys(IMAGE_TYPES), ...VECTOR_EXTENSIONS].map((ext) => `.${ext}`).join(",");

/** Für das `accept` der Datei-Eingabe des Imports. */
export const IMPORT_FILE_ACCEPT = `.idml,${IMAGE_FILE_ACCEPT}`;

const extensionOf = (name: string): string => /\.([^.]+)$/.exec(name)?.[1]?.toLowerCase() ?? "";

export const isIdmlFile = (file: { name: string }): boolean => extensionOf(file.name) === "idml";

/** Muss vor dem Hochladen in PNG umgewandelt werden. */
export const isVectorFile = (file: { name: string }): boolean => VECTOR_EXTENSIONS.has(extensionOf(file.name));

export interface SortedFiles<F extends { name: string }> {
  /** Die erste IDML; weitere landen in `ignored`. */
  idml: F | undefined;
  images: F[];
  vectors: F[];
  ignored: F[];
}

/** Teilt abgelegte oder gewählte Dateien nach ihrer Rolle im Import auf. */
export function sortImportFiles<F extends { name: string }>(files: readonly F[]): SortedFiles<F> {
  const sorted: SortedFiles<F> = { idml: undefined, images: [], vectors: [], ignored: [] };
  for (const file of files) {
    const ext = extensionOf(file.name);
    if (isIdmlFile(file) && sorted.idml === undefined) sorted.idml = file;
    else if (IMAGE_TYPES[ext] !== undefined) sorted.images.push(file);
    else if (VECTOR_EXTENSIONS.has(ext)) sorted.vectors.push(file);
    else sorted.ignored.push(file);
  }
  return sorted;
}

export interface ImageMatches<F extends { name: string }> {
  /** `file` ist der beste Kandidat; `candidates` alle passenden, bester zuerst – Ersatz, falls einer scheitert. */
  matched: { link: UnresolvedLink; file: F; candidates: F[] }[];
  unmatched: F[];
}

/**
 * Rang einer Datei für eine Verknüpfung, kleiner ist besser: das Original
 * selbst ist am schärfsten, dann SVG, dann Pixelbilder, zuletzt PDF/AI.
 */
function rankOf(link: UnresolvedLink, fileName: string): number {
  if (fileName.toLowerCase() === link.fileName.toLowerCase()) return 0;
  const ext = extensionOf(fileName);
  if (ext === "svg") return 1;
  return VECTOR_EXTENSIONS.has(ext) ? 3 : 2;
}

/** Ordnet Bilder über den Namen zu; je Verknüpfung gewinnt der beste Rang, bei Gleichstand das letzte. */
export function matchImages<F extends { name: string }>(
  links: readonly UnresolvedLink[],
  images: readonly F[],
): ImageMatches<F> {
  const byKey = new Map<string, { link: UnresolvedLink; files: { file: F; rank: number; order: number }[] }>();
  const unmatched: F[] = [];
  images.forEach((file, order) => {
    const link = matchUpload(links, file.name);
    if (link === undefined) {
      unmatched.push(file);
      return;
    }
    const entry = byKey.get(link.key) ?? { link, files: [] };
    entry.files.push({ file, rank: rankOf(link, file.name), order });
    byKey.set(link.key, entry);
  });
  return {
    matched: links.flatMap((link) => {
      const match = byKey.get(link.key);
      if (match === undefined) return [];
      const candidates = [...match.files].sort((a, b) => a.rank - b.rank || b.order - a.order).map(({ file }) => file);
      return [{ link: match.link, file: candidates[0], candidates }];
    }),
    unmatched,
  };
}

/**
 * Größte Rahmenbreite je Bild über alle Layouts – Schlüssel `alt` (der Name
 * der Verknüpfung, wie `importIdml` ihn setzt) oder die Element-ID.
 */
export function imageFrameWidths(config: IllustrationConfig, by: "alt" | "id" = "alt"): Record<string, number> {
  const widths: Record<string, number> = {};
  for (const layout of Object.values(config.layouts)) {
    for (const item of layout?.items ?? []) {
      const element = config.elements[item.id];
      if (element?.type !== "image") continue;
      const key = by === "alt" ? element.alt : item.id;
      widths[key] = Math.max(widths[key] ?? 0, item.w);
    }
  }
  return widths;
}

/** Ohne MIME-Typ legte die Mediathek die Datei nicht als Bild an (`uploadMedia` liest `file.type`). */
export function withImageType(file: File): File {
  const type = IMAGE_TYPES[extensionOf(file.name)];
  if (file.type !== "" || type === undefined) return file;
  return new File([file], file.name, { type, lastModified: file.lastModified });
}

/** `canvasCandidates` ist nach Fläche sortiert, die größte zuerst. */
export const canvasLabel = (index: number): string => (index === 0 ? "Fläche 1 (größte)" : `Fläche ${index + 1}`);

export const replacesLayouts = (current: IllustrationConfig): boolean => !isEmptyConfig(current);

/** Der Import ersetzt die Grafik; was die Redaktion außerhalb der Grafik eingestellt hat, bleibt. */
export function applyImport(current: IllustrationConfig, imported: IllustrationConfig): IllustrationConfig {
  return {
    ...imported,
    altText: current.altText.trim() === "" ? imported.altText : current.altText,
    fallback: current.fallback,
    mobileBelow: current.mobileBelow,
  };
}

export function importErrorMessage(err: unknown): string {
  return err instanceof IdmlError ? err.message : "Die Datei ließ sich nicht lesen. Ist es eine IDML-Datei aus InDesign?";
}

/** Über `FileReader`: `Blob.arrayBuffer` fehlt in jsdom. */
export function readFileBytes(file: Blob): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => reject(reader.error ?? new Error("Datei nicht lesbar"));
    reader.readAsArrayBuffer(file);
  });
}
