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
 * Illustrator- (PDF-kompatibel) und PDF-Dateien → PNG im Browser, über pdf.js.
 *
 * pdf.js wird nur hier und nur per dynamischem `import()` geladen. Den Worker
 * kann das Widget nicht starten: es läuft im Studio auf fremder Origin, und
 * `new Worker(url)` von dort scheitert. Darum wird zuerst das Worker-Modul im
 * Hauptthread geladen; es setzt `globalThis.pdfjsWorker`. pdf.js (6.5) prüft in
 * `PDFWorker#initialize` zuerst `#mainThreadWorkerMessageHandler`
 * (= `globalThis.pdfjsWorker?.WorkerMessageHandler`) und richtet dann ohne
 * `new Worker` den „Fake-Worker“ über einen `LoopbackPort` ein.
 */

import { readFileBytes } from "./import-model";

export const VECTOR_HINT = "In Illustrator als PNG/SVG exportieren oder mit PDF-Kompatibilität speichern";

/** Kantenlänge, die das PNG höchstens bekommt. */
export const MAX_EDGE = 4096;

export class VectorImageError extends Error {
  constructor(message: string = VECTOR_HINT) {
    super(message);
    this.name = "VectorImageError";
  }
}

/**
 * Maßstab und Pixelgröße fürs Rendern einer Seite (`page` in pt, Maßstab 1):
 * doppelt so breit wie der Rahmen in der IDML (ohne Rahmen: doppelte Seite),
 * mindestens in Seitengröße, die längste Kante höchstens `MAX_EDGE`.
 */
export function renderSize(
  page: { width: number; height: number },
  frameWidth: number | undefined,
): { scale: number; width: number; height: number } {
  const wanted = frameWidth !== undefined && frameWidth > 0 ? (2 * frameWidth) / page.width : 2;
  const scale = Math.min(Math.max(wanted, 1), MAX_EDGE / Math.max(page.width, page.height));
  return {
    scale,
    width: Math.min(MAX_EDGE, Math.round(page.width * scale)),
    height: Math.min(MAX_EDGE, Math.round(page.height * scale)),
  };
}

/** PDF-kompatible Illustrator-Dateien beginnen wie jedes PDF mit `%PDF`. */
const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46];

export const isPdfHeader = (bytes: Uint8Array): boolean => PDF_MAGIC.every((byte, index) => bytes[index] === byte);

/**
 * Der Legacy-Build: der moderne ruft z. B. `Map.prototype.getOrInsertComputed`
 * und `Math.sumPrecise` ohne Polyfill auf; der Legacy-Build bringt sie mit.
 */
async function loadPdfjs(): Promise<typeof import("pdfjs-dist/legacy/build/pdf.mjs")> {
  await import("pdfjs-dist/legacy/build/pdf.worker.min.mjs");
  return import("pdfjs-dist/legacy/build/pdf.mjs");
}

function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob === null ? reject(new VectorImageError()) : resolve(blob)), "image/png"),
  );
}

const pngName = (fileName: string): string => `${fileName.replace(/\.[^.]+$/, "")}.png`;

/** Rendert Seite 1 einer PDF-Datei transparent in ein PNG. */
async function renderFirstPage(bytes: Uint8Array, fileName: string, frameWidth: number | undefined): Promise<File> {
  const { getDocument } = await loadPdfjs();
  const task = getDocument({ data: bytes });
  try {
    const pdf = await task.promise;
    const page = await pdf.getPage(1);
    const size = renderSize(page.getViewport({ scale: 1 }), frameWidth);
    const viewport = page.getViewport({ scale: size.scale });
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    // Mit `canvas` holt pdf.js selbst einen Kontext mit `alpha: false`
    // (`getNoAlphaContext`); transparent bleibt nur ein eigener Kontext bei `canvas: null`.
    const canvasContext = canvas.getContext("2d");
    if (canvasContext === null) throw new VectorImageError();
    await page.render({ canvas: null, canvasContext, viewport, background: "rgba(0,0,0,0)" }).promise;
    const png = await canvasToPng(canvas);
    return new File([png], pngName(fileName), { type: "image/png" });
  } finally {
    task.destroy().catch(() => undefined);
  }
}

/**
 * Rendert Seite 1 der Datei transparent als PNG. Jeder Fehler – auch ein
 * nicht ladbarer pdf.js-Chunk – endet als `VectorImageError`.
 */
export async function vectorToPng(
  file: File,
  frameWidth: number | undefined,
  readFile: (file: File) => Promise<Uint8Array> = readFileBytes,
): Promise<File> {
  try {
    const bytes = await readFile(file);
    if (!isPdfHeader(bytes)) throw new VectorImageError();
    return await renderFirstPage(bytes, file.name, frameWidth);
  } catch (err) {
    throw err instanceof VectorImageError ? err : new VectorImageError();
  }
}
