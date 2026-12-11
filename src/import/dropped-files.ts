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
 * Dateien und Ordner, die vom Rechner auf den Import gezogen werden – etwa
 * die IDML samt dem Ordner `…-web-resources/image` aus dem HTML-Export.
 */

/** Nur Dateien vom Rechner tragen „Files“; ein Medium aus der Leiste nicht. */
export const hasFiles = (dataTransfer: DataTransfer | null): boolean =>
  dataTransfer?.types.includes("Files") ?? false;

const fileOf = (entry: FileSystemFileEntry): Promise<File> =>
  new Promise((resolve, reject) => entry.file(resolve, reject));

/** `readEntries` liefert in Portionen; erst eine leere heißt „fertig“. */
async function entriesOf(directory: FileSystemDirectoryEntry): Promise<FileSystemEntry[]> {
  const reader = directory.createReader();
  const all: FileSystemEntry[] = [];
  for (;;) {
    const batch = await new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject));
    if (batch.length === 0) return all;
    all.push(...batch);
  }
}

async function filesOf(entry: FileSystemEntry): Promise<File[]> {
  if (entry.isFile) return [await fileOf(entry as FileSystemFileEntry)];
  if (!entry.isDirectory) return [];
  const children = await entriesOf(entry as FileSystemDirectoryEntry);
  return (await Promise.all(children.map(filesOf))).flat();
}

/**
 * Alle abgelegten Dateien, Ordner rekursiv. Die Einträge werden sofort
 * gelesen: nach dem `drop`-Ereignis gibt der Browser sie nicht mehr heraus.
 * Ohne lesbaren Eintrag gilt die einfache Dateiliste.
 */
export function droppedFiles(dataTransfer: DataTransfer): Promise<File[]> {
  const items = dataTransfer.items;
  const entries: FileSystemEntry[] = [];
  if (items !== undefined && items.length > 0 && typeof items[0]?.webkitGetAsEntry === "function") {
    for (let i = 0; i < items.length; i += 1) {
      const entry = items[i]?.webkitGetAsEntry();
      if (entry) entries.push(entry);
    }
    if (entries.length > 0) return Promise.all(entries.map(filesOf)).then((lists) => lists.flat());
  }
  return Promise.resolve(Array.from(dataTransfer.files ?? []));
}
