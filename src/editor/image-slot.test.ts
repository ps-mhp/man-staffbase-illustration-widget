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

import { act, renderHook, waitFor } from "@testing-library/react";
import { MediaItem } from "@shared/media/media-client";
import { mediaItem, stubMediaClient } from "@shared/media/media-client.testing";

import { VECTOR_HINT, VectorImageError } from "../import/vector-image";
import { isVectorMedia, useImageSlotPicker, vectorImage, vectorMediaAdapter } from "./image-slot";

const AI_URL = "https://www.mti.man/api/media/secure/external/v2/raw/upload/abc123.ai";

/** Eine .ai, wie `toLibraryItem` sie aus der Mediathek liefert. */
const aiItem = (extra: Partial<MediaItem> = {}): MediaItem =>
  mediaItem("m1", { url: AI_URL, previewUrl: AI_URL, fileName: "eMob_Zellchemie_Laden.ai", type: "raw", format: "ai", ...extra });

const okFetch = (body = "%PDF-1.6\n…") =>
  jest.fn(async () => ({ ok: true, status: 200, blob: async () => new Blob([body]) }) as unknown as Response);

const pngOf = jest.fn(async (file: File, _frameWidth?: number) => new File(["png"], file.name.replace(/\.[^.]+$/, ".png"), { type: "image/png" }));

beforeEach(() => pngOf.mockClear());

describe("isVectorMedia", () => {
  it("erkennt .ai/.pdf am Namen oder an der Adresse, nicht am Typ", () => {
    expect(isVectorMedia(aiItem())).toBe(true);
    expect(isVectorMedia(aiItem({ type: "image" }))).toBe(true);
    expect(isVectorMedia(aiItem({ fileName: "abc123" }))).toBe(true);
    expect(isVectorMedia(aiItem({ fileName: "Plan.PDF", url: "https://x.test/raw/upload/p" }))).toBe(true);
    expect(isVectorMedia(mediaItem("foto"))).toBe(false);
  });
});

describe("vectorImage", () => {
  it("lädt eine .ai aus der Mediathek, wandelt sie um und setzt das hochgeladene PNG ein", async () => {
    const uploadMedia = jest.fn(async (file: File) => mediaItem("png", { fileName: file.name }));
    const client = stubMediaClient({ uploadMedia });
    const fetchImpl = okFetch();
    const steps: string[] = [];

    const result = await vectorImage(client, aiItem(), {
      frameWidth: 200,
      onStep: (step) => steps.push(step),
      convert: pngOf,
      fetchImpl,
    });

    expect(fetchImpl).toHaveBeenCalledWith(AI_URL, { credentials: "same-origin" });
    const [file, width] = pngOf.mock.calls[0];
    expect(file.name).toBe("eMob_Zellchemie_Laden.ai");
    expect(width).toBe(200);
    expect(uploadMedia.mock.calls[0][0].name).toBe("eMob_Zellchemie_Laden.png");
    expect(steps).toEqual(["convert", "upload"]);
    expect(result).toMatchObject({ kind: "image", fileName: "eMob_Zellchemie_Laden.png", url: "https://cdn.example.test/png.png?token=1" });
  });

  it("nimmt den Namen aus der Adresse, wenn der Dateiname keine Endung hat", async () => {
    await vectorImage(stubMediaClient(), aiItem({ fileName: "abc123" }), { convert: pngOf, fetchImpl: okFetch() });
    expect(pngOf.mock.calls[0][0].name).toBe("abc123.ai");
  });

  it("meldet eine nicht ladbare Datei verständlich", async () => {
    const fetchImpl = jest.fn(async () => ({ ok: false, status: 403 }) as unknown as Response);
    await expect(vectorImage(stubMediaClient(), aiItem(), { convert: pngOf, fetchImpl })).rejects.toThrow(
      "„eMob_Zellchemie_Laden.ai“ konnte nicht aus der Mediathek geladen werden (HTTP 403).",
    );
    expect(pngOf).not.toHaveBeenCalled();
  });

  it("gibt den Hinweis weiter, wenn die .ai nicht PDF-kompatibel ist", async () => {
    const convert = jest.fn(async () => {
      throw new VectorImageError();
    });
    const client = stubMediaClient();
    await expect(vectorImage(client, aiItem(), { convert, fetchImpl: okFetch("%!PS") })).rejects.toThrow(
      `„eMob_Zellchemie_Laden.ai“: ${VECTOR_HINT}`,
    );
    expect(client.uploadMedia).not.toHaveBeenCalled();
  });
});

describe("vectorMediaAdapter", () => {
  it("übernimmt .ai/.pdf, bietet sie im Dateidialog an und meldet Fehler auch dem Aufrufer", async () => {
    const onError = jest.fn();
    const fetchImpl = jest.fn(async () => ({ ok: false, status: 404 }) as unknown as Response);
    const adapter = vectorMediaAdapter(stubMediaClient(), { onError, convert: pngOf, fetchImpl });

    expect(adapter.handles(aiItem())).toBe(true);
    expect(adapter.handles(mediaItem("foto"))).toBe(false);
    expect(adapter.fileAccept).toBe(".ai,.pdf");
    await expect(adapter.pick(aiItem())).rejects.toThrow("(HTTP 404)");
    expect(onError).toHaveBeenCalledWith(expect.stringContaining("(HTTP 404)"), aiItem());
  });

  it("fragt die Breite je Medium ab", async () => {
    const adapter = vectorMediaAdapter(stubMediaClient(), { frameWidth: (item) => (item.id === "m1" ? 321 : undefined), convert: pngOf, fetchImpl: okFetch() });
    await adapter.pick(aiItem());
    expect(pngOf.mock.calls[0][1]).toBe(321);
  });
});

describe("useImageSlotPicker", () => {
  it("öffnet die Leiste für Bilder mit Adapter und zeigt den Fortschritt einer .ai", async () => {
    const openMedia = jest.fn();
    let finish: (file: File) => void = () => undefined;
    const convert = jest.fn(() => new Promise<File>((resolve) => (finish = resolve)));
    const { result } = renderHook(() => useImageSlotPicker(stubMediaClient(), openMedia, { convert, fetchImpl: okFetch() }));
    const onPick = jest.fn();

    act(() => result.current.pickImage("Bild einfügen", onPick, { frameWidth: 150 }));
    const options = openMedia.mock.calls[0][0];
    expect(options).toMatchObject({ title: "Bild einfügen", onSelect: onPick });
    expect(options.accept).toBeUndefined();
    expect(options.publish).toBeUndefined();

    let picking: Promise<unknown> = Promise.resolve();
    act(() => {
      picking = options.adapter.pick(aiItem());
    });
    expect(result.current.status).toBe("„eMob_Zellchemie_Laden.ai“ wird umgewandelt …");
    await waitFor(() => expect(convert).toHaveBeenCalledWith(expect.any(File), 150));
    await act(async () => {
      finish(new File(["png"], "eMob_Zellchemie_Laden.png", { type: "image/png" }));
      await picking;
    });
    expect(result.current.status).toBeNull();
  });

  it("gibt dem Ablegen einen Adapter mit derselben Anzeige", async () => {
    const fetchImpl = jest.fn(async () => ({ ok: false, status: 500 }) as unknown as Response);
    const { result } = renderHook(() => useImageSlotPicker(stubMediaClient(), jest.fn(), { convert: pngOf, fetchImpl }));

    await act(async () => {
      await expect(result.current.adapter.pick(aiItem())).rejects.toThrow("(HTTP 500)");
    });
    expect(result.current.status).toBeNull();
  });
});
