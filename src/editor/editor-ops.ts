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

/** Reine Operationen des Editors auf dem Modell – ohne React, ohne Excalidraw. */

import type { PickedImage } from "@shared/media/media-picker";

import { round2 } from "../model/round";
import { plainText } from "../model/text";
import { Breakpoint, IconContent, IllustrationConfig, ImageContent, Layout } from "../model/types";
import { readIconDrawing } from "./scene-icon";

export type ConfigUpdate = (change: (config: IllustrationConfig) => IllustrationConfig) => void;

export const BREAKPOINTS: readonly Breakpoint[] = ["desktop", "mobile"];
export const BREAKPOINT_LABEL: Readonly<Record<Breakpoint, string>> = { desktop: "Desktop", mobile: "Mobil" };

export const hasLayout = (config: IllustrationConfig, breakpoint: Breakpoint): boolean =>
  config.layouts[breakpoint] !== undefined;

export const isEmptyConfig = (config: IllustrationConfig): boolean => !BREAKPOINTS.some((bp) => hasLayout(config, bp));

export function withBlankCanvas(config: IllustrationConfig): IllustrationConfig {
  return {
    ...config,
    base: "desktop",
    layouts: { desktop: { width: 1000, height: 600, background: { color: "#FFFFFF" }, items: [] } },
  };
}

export const newElementId = (now: number = Date.now(), random: () => number = Math.random): string =>
  `el-${now.toString(36)}-${Math.floor(random() * 1_000_000).toString(36)}`;

function updateLayout(
  config: IllustrationConfig,
  breakpoint: Breakpoint,
  change: (layout: Layout) => Layout,
): IllustrationConfig {
  const layout = config.layouts[breakpoint];
  if (layout === undefined) return config;
  return { ...config, layouts: { ...config.layouts, [breakpoint]: change(layout) } };
}

const DEFAULT_IMAGE = { width: 400, height: 300 };

/** Neues Bild mittig, höchstens halb so breit und hoch wie die Fläche. */
export function addImage(
  config: IllustrationConfig,
  breakpoint: Breakpoint,
  media: PickedImage,
  id: string,
): IllustrationConfig {
  const layout = config.layouts[breakpoint];
  if (layout === undefined) return config;
  // Ohne oder mit Größe 0 (etwa SVG ohne Maße) die Vorgabe, sonst teilte die Skalierung durch 0.
  const { width: givenWidth = 0, height: givenHeight = 0 } = media;
  const known = givenWidth > 0 && givenHeight > 0;
  const width = known ? givenWidth : DEFAULT_IMAGE.width;
  const height = known ? givenHeight : DEFAULT_IMAGE.height;
  const scale = Math.min(1, (layout.width * 0.5) / width, (layout.height * 0.5) / height);
  const w = round2(width * scale);
  const h = round2(height * scale);
  const content: ImageContent = { type: "image", src: media.url, alt: media.alt ?? "" };
  return {
    ...updateLayout(config, breakpoint, (current) => ({
      ...current,
      items: [
        ...current.items,
        { id, x: round2((current.width - w) / 2), y: round2((current.height - h) / 2), w, h, rotation: 0 },
      ],
    })),
    elements: { ...config.elements, [id]: content },
  };
}

/** Breite neuer Icons in px. */
export const ICON_SIZE = 48;

/** Breite und Höhe im Seitenverhältnis der viewBox, die längere Seite `size`. */
function iconBox(viewBox: string, size: number): { w: number; h: number } {
  const [, , width = 1, height = 1] = viewBox.trim().split(/[\s,]+/).map(Number);
  if (!(width > 0) || !(height > 0)) return { w: size, h: size };
  const scale = size / Math.max(width, height);
  return { w: round2(width * scale), h: round2(height * scale) };
}

const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), Math.max(min, max));

/**
 * Neues Icon zuoberst, um `center` (etwa die Mitte des sichtbaren Bereichs)
 * und ganz in der Fläche; ohne `center` in der Mitte des Layouts.
 */
export function addIcon(
  config: IllustrationConfig,
  breakpoint: Breakpoint,
  content: IconContent,
  id: string,
  center?: { x: number; y: number },
): IllustrationConfig {
  const layout = config.layouts[breakpoint];
  if (layout === undefined) return config;
  const { w, h } = iconBox(content.viewBox, ICON_SIZE);
  const middle = center ?? { x: layout.width / 2, y: layout.height / 2 };
  const x = round2(clamp(middle.x - w / 2, 0, layout.width - w));
  const y = round2(clamp(middle.y - h / 2, 0, layout.height - h));
  return {
    ...updateLayout(config, breakpoint, (current) => ({
      ...current,
      items: [...current.items, { id, x, y, w, h, rotation: 0 }],
    })),
    elements: { ...config.elements, [id]: content },
  };
}

export function setImageSrc(config: IllustrationConfig, id: string, src: string): IllustrationConfig {
  const content = config.elements[id];
  if (content?.type !== "image") return config;
  return { ...config, elements: { ...config.elements, [id]: { ...content, src } } };
}

export const missingImageIds = (config: IllustrationConfig): string[] =>
  Object.entries(config.elements)
    .filter(([, content]) => content.type === "image" && content.src === "")
    .map(([id]) => id);

const shorten = (text: string): string => (text.length > 30 ? `${text.slice(0, 29)}…` : text);

/** Lesbarer Name eines Elements für Listen in der Seitenleiste. */
export function elementLabel(config: IllustrationConfig, id: string): string {
  const content = config.elements[id];
  switch (content?.type) {
    case undefined:
      return id;
    case "text":
      return `Text „${shorten(plainText(content.paragraphs))}“`;
    case "image":
      return content.alt === "" ? "Bild" : `Bild „${shorten(content.alt)}“`;
    case "line":
      return "Linie";
    case "arrow":
      return "Pfeil";
    case "icon":
      return "Icon";
    default: {
      const label = plainText(content.label ?? []);
      return label === "" ? "Form" : `Form „${shorten(label)}“`;
    }
  }
}

export function setCanvasSize(
  config: IllustrationConfig,
  breakpoint: Breakpoint,
  size: { width?: number; height?: number },
): IllustrationConfig {
  return updateLayout(config, breakpoint, (layout) => ({
    ...layout,
    width: size.width ?? layout.width,
    height: size.height ?? layout.height,
  }));
}

/** `null` entfernt einen Wert, `undefined` lässt ihn stehen; ein leerer Hintergrund fällt weg. */
export function setBackground(
  config: IllustrationConfig,
  breakpoint: Breakpoint,
  change: { color?: string | null; image?: string | null },
): IllustrationConfig {
  return updateLayout(config, breakpoint, (layout) => {
    const color = change.color === undefined ? layout.background?.color : (change.color ?? undefined);
    const image = change.image === undefined ? layout.background?.image : (change.image ?? undefined);
    const rest: Layout = { ...layout };
    delete rest.background;
    if (color === undefined && image === undefined) return rest;
    return {
      ...rest,
      background: { ...(color !== undefined ? { color } : {}), ...(image !== undefined ? { image } : {}) },
    };
  });
}

export function setStyleSize(config: IllustrationConfig, styleName: string, fontSize: number): IllustrationConfig {
  const style = config.textStyles[styleName];
  if (style === undefined || fontSize <= 0) return config;
  return {
    ...config,
    textStyles: {
      ...config.textStyles,
      [styleName]: { ...style, fontSize, lineHeight: round2((style.lineHeight * fontSize) / style.fontSize) },
    },
  };
}

export type ColorTarget = "stroke" | "background";

/** Die Felder eines Excalidraw-Elements, die `colorUpdates` liest. */
export interface ColorableElement {
  id: string;
  type: string;
  locked: boolean;
  isDeleted: boolean;
  containerId?: string | null;
  boundElements?: readonly { id: string; type: string }[] | null;
  /** Bei Icons die Kennung (`scene-icon.ts`). */
  customData?: unknown;
}

const FILLABLE = new Set(["rectangle", "ellipse", "diamond"]);

/**
 * Was die CI-Farbleiste ändert: Linie/Text bei allem außer Bildern (samt
 * gebundener Beschriftung), Füllung nur bei Flächen. Icons sind Bilder, ihre
 * Farbe ist aber die Linienfarbe. Gesperrte Elemente bleiben unberührt.
 */
export function colorUpdates(
  elements: readonly ColorableElement[],
  selectedIds: Readonly<Record<string, boolean>>,
  target: ColorTarget,
  color: string,
): { id: string; updates: { strokeColor?: string; backgroundColor?: string } }[] {
  const updates = new Map<string, { strokeColor?: string; backgroundColor?: string }>();
  for (const element of elements) {
    if (selectedIds[element.id] !== true || element.locked || element.isDeleted) continue;
    if (target === "background") {
      if (FILLABLE.has(element.type)) updates.set(element.id, { backgroundColor: color });
      continue;
    }
    if (element.type === "image" && readIconDrawing(element.customData) === undefined) continue;
    updates.set(element.id, { strokeColor: color });
    for (const bound of element.boundElements ?? []) {
      if (bound.type === "text") updates.set(bound.id, { strokeColor: color });
    }
  }
  return [...updates].map(([id, change]) => ({ id, updates: change }));
}
