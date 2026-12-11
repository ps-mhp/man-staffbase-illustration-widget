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

import { VECTOR_HINT, VectorImageError, isPdfHeader, renderSize, vectorToPng } from "./vector-image";

const mockPdfjs = {
  workerLoaded: false,
  getDocument: jest.fn(),
  render: jest.fn(),
  destroy: jest.fn(),
};

jest.mock("pdfjs-dist/legacy/build/pdf.worker.min.mjs", () => {
  mockPdfjs.workerLoaded = true;
  return {};
});

jest.mock("pdfjs-dist/legacy/build/pdf.mjs", () => ({
  getDocument: (params: unknown) => mockPdfjs.getDocument(params),
}));

/** Eine Seite von 100 × 50 pt. */
function pdfWithPage(render: (params: unknown) => unknown = mockPdfjs.render) {
  const page = {
    getViewport: ({ scale }: { scale: number }) => ({ width: 100 * scale, height: 50 * scale }),
    render: (params: unknown) => ({ promise: Promise.resolve(render(params)) }),
  };
  return { promise: Promise.resolve({ getPage: jest.fn(async () => page) }), destroy: mockPdfjs.destroy };
}

const pdfFile = (name = "eMob Laden.ai"): File => new File(["%PDF-1.6\n…"], name);

beforeEach(() => {
  mockPdfjs.getDocument.mockReset();
  mockPdfjs.render.mockReset();
  mockPdfjs.destroy.mockReset();
  mockPdfjs.destroy.mockResolvedValue(undefined);
  mockPdfjs.getDocument.mockImplementation(() => {
    // Der Worker läuft im Hauptthread: er muss geladen sein, bevor pdf.js ein Dokument öffnet.
    expect(mockPdfjs.workerLoaded).toBe(true);
    return pdfWithPage();
  });
  jest
    .spyOn(HTMLCanvasElement.prototype, "getContext")
    .mockImplementation(function (this: HTMLCanvasElement) {
      return { canvas: this } as unknown as CanvasRenderingContext2D;
    });
  jest
    .spyOn(HTMLCanvasElement.prototype, "toBlob")
    .mockImplementation((callback: BlobCallback) => callback(new Blob(["png"], { type: "image/png" })));
});

afterEach(() => jest.restoreAllMocks());

describe("renderSize", () => {
  it("rendert doppelt so breit wie der Rahmen in der IDML", () => {
    expect(renderSize({ width: 100, height: 50 }, 200)).toEqual({ scale: 4, width: 400, height: 200 });
  });

  it("nimmt ohne Rahmenbreite die doppelte Seitengröße", () => {
    expect(renderSize({ width: 100, height: 50 }, undefined)).toEqual({ scale: 2, width: 200, height: 100 });
  });

  it("rendert mindestens in Seitengröße", () => {
    expect(renderSize({ width: 1000, height: 500 }, 300)).toEqual({ scale: 1, width: 1000, height: 500 });
  });

  it("begrenzt die längste Kante auf 4096 px, auch unter Seitengröße", () => {
    expect(renderSize({ width: 3000, height: 1000 }, 3000)).toEqual({ scale: 4096 / 3000, width: 4096, height: 1365 });
    expect(renderSize({ width: 500, height: 5000 }, 500)).toEqual({ scale: 4096 / 5000, width: 410, height: 4096 });
  });
});

describe("isPdfHeader", () => {
  it("erkennt PDF-kompatible Dateien am Dateibeginn", () => {
    const bytes = (text: string) => Uint8Array.from(text, (char) => char.charCodeAt(0));
    expect(isPdfHeader(bytes("%PDF-1.6\n"))).toBe(true);
    expect(isPdfHeader(bytes("%!PS-Adobe-3.0"))).toBe(false);
    expect(isPdfHeader(bytes("PK"))).toBe(false);
    expect(isPdfHeader(bytes(""))).toBe(false);
  });
});

describe("vectorToPng", () => {
  it("rendert Seite 1 transparent als PNG mit dem Namen der Datei", async () => {
    const png = await vectorToPng(pdfFile(), 200);
    expect(png.name).toBe("eMob Laden.png");
    expect(png.type).toBe("image/png");
    expect(mockPdfjs.getDocument).toHaveBeenCalledWith(expect.objectContaining({ data: expect.any(Uint8Array) }));
    const [params] = mockPdfjs.render.mock.calls[0] as [
      { canvas: null; canvasContext: CanvasRenderingContext2D; viewport: unknown; background: string },
    ];
    expect(params.background).toBe("rgba(0,0,0,0)");
    expect(params.viewport).toEqual({ width: 400, height: 200 });
    // Mit `canvas` nähme pdf.js einen Kontext ohne Alphakanal; nur der eigene Kontext bleibt transparent.
    expect(params.canvas).toBeNull();
    expect(params.canvasContext.canvas).toMatchObject({ width: 400, height: 200 });
    expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalledWith("2d");
    expect(mockPdfjs.destroy).toHaveBeenCalled();
  });

  it("lehnt Dateien ohne PDF-Kompatibilität ab, ohne pdf.js zu bemühen", async () => {
    await expect(vectorToPng(new File(["%!PS-Adobe"], "alt.ai"), 200)).rejects.toEqual(new VectorImageError(VECTOR_HINT));
    expect(mockPdfjs.getDocument).not.toHaveBeenCalled();
  });

  it("meldet einen Fehler beim Rendern mit dem Hinweis", async () => {
    mockPdfjs.getDocument.mockImplementation(() =>
      pdfWithPage(() => {
        throw new Error("kaputt");
      }),
    );
    await expect(vectorToPng(pdfFile(), 200)).rejects.toEqual(new VectorImageError(VECTOR_HINT));
    expect(mockPdfjs.destroy).toHaveBeenCalled();
  });

  it("meldet ein leeres Bild als Fehler", async () => {
    jest.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback: BlobCallback) => callback(null));
    await expect(vectorToPng(pdfFile(), 200)).rejects.toBeInstanceOf(VectorImageError);
  });

  it("meldet Lesefehler und nicht ladbares pdf.js mit dem Hinweis", async () => {
    await expect(vectorToPng(pdfFile(), 200, () => Promise.reject(new Error("NotReadableError")))).rejects.toEqual(
      new VectorImageError(VECTOR_HINT),
    );
    mockPdfjs.getDocument.mockImplementation(() => {
      throw new Error("ChunkLoadError");
    });
    await expect(vectorToPng(pdfFile(), 200)).rejects.toEqual(new VectorImageError(VECTOR_HINT));
  });

  it("liefert das PNG, auch wenn das Aufräumen von pdf.js scheitert", async () => {
    mockPdfjs.destroy.mockRejectedValue(new Error("destroyed"));
    await expect(vectorToPng(pdfFile(), 200)).resolves.toMatchObject({ name: "eMob Laden.png" });
  });
});
