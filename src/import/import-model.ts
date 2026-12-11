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

/** Illustrator-Dateien kann der Browser nicht zeigen. */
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

/** Für das `accept` der Datei-Eingabe. */
export const IMPORT_FILE_ACCEPT = [".idml", ...Object.keys(IMAGE_TYPES).map((ext) => `.${ext}`)].join(",");

const extensionOf = (name: string): string => /\.([^.]+)$/.exec(name)?.[1]?.toLowerCase() ?? "";

export const isIdmlFile = (file: { name: string }): boolean => extensionOf(file.name) === "idml";

/** Druckformate, die der Browser nicht zeigt; sie müssen vorher exportiert werden. */
const VECTOR_EXTENSIONS = new Set(["ai", "eps", "pdf"]);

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
  matched: { link: UnresolvedLink; file: F }[];
  unmatched: F[];
}

/** Ordnet Bilder über den Namen zu; passen mehrere zu einer Verknüpfung, gilt das letzte. */
export function matchImages<F extends { name: string }>(
  links: readonly UnresolvedLink[],
  images: readonly F[],
): ImageMatches<F> {
  const byKey = new Map<string, { link: UnresolvedLink; file: F }>();
  const unmatched: F[] = [];
  for (const file of images) {
    const link = matchUpload(links, file.name);
    if (link === undefined) unmatched.push(file);
    else byKey.set(link.key, { link, file });
  }
  return { matched: links.flatMap((link) => byKey.get(link.key) ?? []), unmatched };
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
