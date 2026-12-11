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

import { droppedFiles, hasFiles } from "./dropped-files";

const file = (name: string): File => new File(["x"], name);

function fileEntry(name: string): FileSystemFileEntry {
  return { isFile: true, isDirectory: false, name, file: (done: FileCallback) => done(file(name)) } as unknown as FileSystemFileEntry;
}

/** Liefert die Einträge wie Chrome in Portionen, zuletzt eine leere. */
function dirEntry(name: string, batches: FileSystemEntry[][]): FileSystemDirectoryEntry {
  return {
    isFile: false,
    isDirectory: true,
    name,
    createReader: () => {
      const queue = [...batches];
      return { readEntries: (done: FileSystemEntriesCallback) => done(queue.shift() ?? []) };
    },
  } as unknown as FileSystemDirectoryEntry;
}

const transfer = (init: Partial<DataTransfer>): DataTransfer => ({ types: ["Files"], ...init }) as DataTransfer;

describe("droppedFiles", () => {
  it("erkennt Dateien vom Rechner an „Files“", () => {
    expect(hasFiles(transfer({}))).toBe(true);
    expect(hasFiles(transfer({ types: ["application/x-man-media"] }))).toBe(false);
    expect(hasFiles(null)).toBe(false);
  });

  it("liest Ordner rekursiv und über alle Portionen", async () => {
    const image = dirEntry("image", [[fileEntry("a.png")], [fileEntry("b.png")]]);
    const resources = dirEntry("Grafik-web-resources", [[image]]);
    const items = [
      { kind: "file", webkitGetAsEntry: () => fileEntry("Grafik.idml") },
      { kind: "file", webkitGetAsEntry: () => resources },
      { kind: "string", webkitGetAsEntry: () => null },
    ];
    const names = (await droppedFiles(transfer({ items: items as unknown as DataTransferItemList }))).map((f) => f.name);
    expect(names).toEqual(["Grafik.idml", "a.png", "b.png"]);
  });

  it("nimmt die Dateiliste, wenn kein Eintrag lesbar ist", async () => {
    const items = [{ kind: "file", webkitGetAsEntry: () => null }];
    const files = [file("a.idml")];
    const dropped = await droppedFiles(
      transfer({ items: items as unknown as DataTransferItemList, files: files as unknown as FileList }),
    );
    expect(dropped.map((f) => f.name)).toEqual(["a.idml"]);
  });

  it("nimmt ohne Einträge die Dateiliste", async () => {
    const files = [file("a.idml"), file("b.png")];
    const names = (await droppedFiles(transfer({ files: files as unknown as FileList }))).map((f) => f.name);
    expect(names).toEqual(["a.idml", "b.png"]);
  });
});
