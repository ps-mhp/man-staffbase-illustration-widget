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
 * Bild aus der Mediathek für einen Bildplatz – auch aus einer .ai/.pdf.
 *
 * Die Leiste zeigt alle Medien; Bilder übernimmt sie selbst. Eine .ai/.pdf
 * (am Namen erkannt; die Mediathek typisiert .ai je nach Ablage als `raw`
 * oder `image`) übernimmt der Adapter: über ihre geschützte Adresse laden –
 * sie liegt auf derselben Origin wie das Studio –, in PNG umwandeln,
 * hochladen, veröffentlichen.
 */

import { useCallback, useMemo, useState } from "react";
import { MediaClient, MediaItem } from "@shared/media/media-client";
import { MediaAdapter, PickedMedia } from "@shared/media/media-picker";
import { messageOf, pickMedia } from "@shared/media/media-picker-model";
import { OpenMediaOptions } from "@shared/media/use-media-panel";

import { isVectorFile, withImageType } from "../import/import-model";
import { VectorImageError, vectorToPng } from "../import/vector-image";

export type PickStep = "convert" | "upload";

export interface PickImageOptions {
  /** Breite des Bildplatzes; Zielgröße beim Umwandeln (2×). */
  frameWidth?: number;
  /** Fortschritt einer .ai/.pdf; ohne zeigt der Editor ihn selbst. */
  onStep?: (step: PickStep) => void;
  /** Warum eine .ai/.pdf scheiterte – zusätzlich zur Meldung in der Leiste. */
  onError?: (message: string) => void;
}

export type PickImage = (title: string, onPick: (media: PickedMedia) => void, options?: PickImageOptions) => void;

interface VectorDeps {
  convert?: (file: File, frameWidth: number | undefined) => Promise<File>;
  fetchImpl?: typeof fetch;
}

interface VectorOptions extends VectorDeps {
  frameWidth?: number;
  onStep?: (step: PickStep) => void;
}

type Media = Pick<MediaItem, "fileName" | "url">;

const urlFileName = (url: string): string => {
  const path = url.split(/[?#]/)[0];
  return decodeURIComponent(path.slice(path.lastIndexOf("/") + 1));
};

/** Der Name einer .ai/.pdf: der eigene, sonst der aus der Adresse (Cloudinary hängt die Endung an). */
const vectorName = (media: Media): string | undefined => [media.fileName, urlFileName(media.url)].find((name) => isVectorFile({ name }));

export const isVectorMedia = (media: Media): boolean => vectorName(media) !== undefined;

/** Lädt die Datei hinter einer Mediathek-Adresse (gleiche Origin, mit Anmeldung). */
async function fetchMediaFile(item: MediaItem, name: string, fetchImpl: typeof fetch): Promise<File> {
  const res = await fetchImpl(item.url, { credentials: "same-origin" });
  if (!res.ok) throw new Error(`„${item.fileName}“ konnte nicht aus der Mediathek geladen werden (HTTP ${res.status}).`);
  return new File([await res.blob()], name);
}

/** Macht aus einer .ai/.pdf der Mediathek ein veröffentlichtes PNG; scheitert mit einer Meldung für die Redaktion. */
export async function vectorImage(client: MediaClient, item: MediaItem, options: VectorOptions = {}): Promise<PickedMedia> {
  const { frameWidth, onStep, convert = vectorToPng, fetchImpl = (...args) => fetch(...args) } = options;
  const name = vectorName(item) ?? item.fileName;
  onStep?.("convert");
  const file = await fetchMediaFile(item, name, fetchImpl);
  let png: File;
  try {
    png = await convert(file, frameWidth);
  } catch (err) {
    throw new Error(`„${item.fileName}“: ${err instanceof VectorImageError ? err.message : messageOf(err, "")}`, { cause: err });
  }
  onStep?.("upload");
  return pickMedia(client, await client.uploadMedia(withImageType(png)), true);
}

export interface VectorAdapterOptions extends VectorDeps {
  /** Breite des Bildplatzes – fest oder je Medium (etwa beim Ablegen auf die Import-Liste). */
  frameWidth?: number | ((item: MediaItem) => number | undefined);
  onStep?: (step: PickStep, item: MediaItem) => void;
  onError?: (message: string, item: MediaItem) => void;
  /** Nach Erfolg oder Fehler. */
  onSettled?: () => void;
}

/** Lässt die Leiste und das Ablegen .ai/.pdf als Bild übernehmen. */
export function vectorMediaAdapter(client: MediaClient, options: VectorAdapterOptions = {}): MediaAdapter {
  const { frameWidth, onStep, onError, onSettled, convert, fetchImpl } = options;
  return {
    handles: isVectorMedia,
    fileAccept: ".ai,.pdf",
    pick: async (item) => {
      try {
        return await vectorImage(client, item, {
          frameWidth: typeof frameWidth === "function" ? frameWidth(item) : frameWidth,
          onStep: onStep === undefined ? undefined : (step) => onStep(step, item),
          convert,
          fetchImpl,
        });
      } catch (err) {
        const message = messageOf(err, `„${item.fileName}“ konnte nicht übernommen werden.`);
        onError?.(message, item);
        throw new Error(message, { cause: err });
      } finally {
        onSettled?.();
      }
    },
  };
}

export interface ImageSlotPicker {
  pickImage: PickImage;
  /** Für `useMediaDrop`: .ai/.pdf auch beim Ablegen. */
  adapter: MediaAdapter;
  /** Was gerade mit einer gewählten .ai/.pdf passiert, sonst `null`. */
  status: string | null;
}

const stepText = (step: PickStep, item: MediaItem): string =>
  `„${item.fileName}“ ${step === "convert" ? "wird umgewandelt …" : "wird hochgeladen …"}`;

/** `PickImage` über die Mediathek-Leiste, mit Umwandlung und eigener Fortschrittsanzeige als Vorgabe. */
export function useImageSlotPicker(
  client: MediaClient,
  openMedia: (options: OpenMediaOptions) => void,
  deps: VectorDeps = {},
): ImageSlotPicker {
  const [status, setStatus] = useState<string | null>(null);
  const { convert, fetchImpl } = deps;

  const adapterFor = useCallback(
    (options: PickImageOptions = {}): MediaAdapter =>
      vectorMediaAdapter(client, {
        frameWidth: options.frameWidth,
        onStep: (step, item) => (options.onStep === undefined ? setStatus(stepText(step, item)) : options.onStep(step)),
        onError: options.onError,
        onSettled: () => setStatus(null),
        convert,
        fetchImpl,
      }),
    [client, convert, fetchImpl],
  );

  const pickImage = useCallback<PickImage>(
    (title, onPick, options) => openMedia({ title, adapter: adapterFor(options), onSelect: onPick }),
    [openMedia, adapterFor],
  );
  const adapter = useMemo(() => adapterFor(), [adapterFor]);

  return { pickImage, adapter, status };
}
