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
 * Modell → Excalidraw-Szene für genau ein Layout. Rein und ohne Laufzeit-
 * Import aus Excalidraw: die Rohdaten vervollständigt `restoreElements` im
 * Host. Bilder verweisen über `fileId` = Medien-URL auf ihre Datei; Excalidraw
 * lädt sie per `img.src`, ohne sie abzurufen oder zu speichern. Icons sind
 * Bilder mit einer SVG-dataURL aus ihrer Zeichnung (`scene-icon.ts`).
 */

import { round2 } from "../model/round";
import {
  Breakpoint,
  ElementContent,
  IconContent,
  IllustrationConfig,
  Layout,
  LayoutItem,
  LineContent,
  Paragraph,
  ShapeContent,
  TextContent,
} from "../model/types";
import { BindTarget, fixedPointBindingOf, pointBindingOf } from "./scene-binding";
import { IconFile, iconCustomData, iconFileOf } from "./scene-icon";
import { TextStyles, editorText, lineHeightOf, shownColor, styleOf } from "./scene-text";

export const CANVAS_ID = "__illustration_canvas";
export const BG_IMAGE_ID = "__illustration_bg_image";
export const LABEL_SUFFIX = "__label";
/** `FONT_FAMILY.Helvetica` in Excalidraw 0.18.1: lokal, ohne Netzabruf. */
export const HELVETICA = 2;
/** `ROUNDNESS.ADAPTIVE_RADIUS`: fester Eckenradius in px. */
export const ADAPTIVE_RADIUS = 3;
/** Excalidraws Radius, wenn `roundness.value` fehlt (`DEFAULT_ADAPTIVE_RADIUS`). */
export const DEFAULT_RADIUS = 32;
/** `BOUND_TEXT_PADDING` in Excalidraw. */
const LABEL_PADDING = 5;
const CANVAS_STROKE = "#CBD5E1";

export const isReservedId = (id: string): boolean => id === CANVAS_ID || id === BG_IMAGE_ID || id.endsWith(LABEL_SUFFIX);
export const labelIdOf = (id: string): string => `${id}${LABEL_SUFFIX}`;
export const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

export type Point = [number, number];

/** Dreht `point` um `center` im Uhrzeigersinn – wie SVG `rotate()` und Excalidraw `angle` (y nach unten). */
export function rotatePoint([x, y]: Point, [cx, cy]: Point, degrees: number): Point {
  if (degrees === 0) return [x, y];
  const rad = toRadians(degrees);
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = x - cx;
  const dy = y - cy;
  return [cx + dx * cos - dy * sin, cy + dx * sin + dy * cos];
}

export interface SceneElement {
  id: string;
  type: string;
  [key: string]: unknown;
}

export interface SceneImage {
  fileId: string;
  url: string;
  /** Nur Icons: ihre SVG-dataURL. Medien gelten als PNG (siehe `filesFor`). */
  mimeType?: "image/svg+xml";
}

export interface Scene {
  elements: SceneElement[];
  images: SceneImage[];
}

/** Gestalt von Excalidraws `BinaryFileData`; die dataURL ist hier die Medien-URL oder das SVG eines Icons. */
export interface SceneFile {
  id: string;
  mimeType: "image/png" | "image/svg+xml";
  dataURL: string;
  created: number;
}

/**
 * Medien immer als PNG: bei `image/svg+xml` läse Excalidraw die URL als
 * SVG-Text. Icons sind echte SVG-dataURLs und bleiben SVG.
 */
export const filesFor = (images: readonly SceneImage[]): SceneFile[] =>
  images.map((image) => ({ id: image.fileId, mimeType: image.mimeType ?? "image/png", dataURL: image.url, created: 0 }));

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const boxOf = (item: LayoutItem): Box => ({ x: item.x, y: item.y, w: item.w, h: item.h });

/** Gruppen und Sperre eines LayoutItems; Excalidraw gibt sie auch der gebundenen Beschriftung. */
interface Membership {
  groupIds: string[];
  locked: boolean;
}

const NO_MEMBERSHIP: Membership = { groupIds: [], locked: false };
const membershipOf = (item: LayoutItem): Membership => ({ groupIds: [...(item.groupIds ?? [])], locked: item.locked === true });

function common(id: string, type: string, box: Box, angle = 0, membership: Membership = NO_MEMBERSHIP): SceneElement {
  return {
    id,
    type,
    x: box.x,
    y: box.y,
    width: box.w,
    height: box.h,
    angle,
    strokeColor: "#000000",
    backgroundColor: "transparent",
    fillStyle: "solid",
    strokeWidth: 1,
    strokeStyle: "solid",
    roughness: 0,
    opacity: 100,
    roundness: null,
    groupIds: [...membership.groupIds],
    frameId: null,
    boundElements: null,
    link: null,
    locked: membership.locked,
    isDeleted: false,
  };
}

function textElement(
  id: string,
  box: Box,
  angle: number,
  paragraphs: readonly Paragraph[],
  styles: TextStyles,
  scale: number,
  membership: Membership,
): SceneElement {
  const style = styleOf(styles, paragraphs[0]?.style);
  const text = editorText(paragraphs);
  return {
    ...common(id, "text", box, angle, membership),
    strokeColor: shownColor(paragraphs, styles),
    text,
    originalText: text,
    fontSize: round2(style.fontSize * scale),
    fontFamily: HELVETICA,
    lineHeight: lineHeightOf(style),
    textAlign: "left",
    verticalAlign: "top",
    containerId: null,
    autoResize: false,
    customData: { paragraphs },
  };
}

const SHAPE_TYPE: Readonly<Record<ShapeContent["type"], string>> = {
  rect: "rectangle",
  ellipse: "ellipse",
  diamond: "diamond",
};

function shapeElements(item: LayoutItem, content: ShapeContent, styles: TextStyles, arrows: string[]): SceneElement[] {
  const angle = toRadians(item.rotation);
  const radius = content.type === "rect" ? (content.radius ?? 0) : 0;
  const label = content.label !== undefined && content.label.length > 0 ? content.label : undefined;
  const bound = [
    ...(label !== undefined ? [{ id: labelIdOf(item.id), type: "text" }] : []),
    ...arrows.map((id) => ({ id, type: "arrow" })),
  ];
  const membership = membershipOf(item);
  const shape: SceneElement = {
    ...common(item.id, SHAPE_TYPE[content.type], boxOf(item), angle, membership),
    backgroundColor: content.fill ?? "transparent",
    strokeColor: content.stroke ?? "transparent",
    strokeWidth: content.strokeWidth ?? 1,
    roundness: radius > 0 ? { type: ADAPTIVE_RADIUS, value: radius } : null,
    boundElements: bound.length > 0 ? bound : null,
  };
  if (label === undefined) return [shape];
  const scale = item.fontScale ?? 1;
  const style = styleOf(styles, label[0]?.style);
  const height = round2(label.length * style.fontSize * scale * lineHeightOf(style));
  const box: Box = {
    x: item.x + LABEL_PADDING,
    y: round2(item.y + (item.h - height) / 2),
    w: Math.max(0, item.w - 2 * LABEL_PADDING),
    h: height,
  };
  return [
    shape,
    {
      ...textElement(labelIdOf(item.id), box, angle, label, styles, scale, membership),
      textAlign: "center",
      verticalAlign: "middle",
      containerId: item.id,
      autoResize: true,
    },
  ];
}

/** Excalidraws Elementart, an die ein Verbinder andocken kann; Icons sind Bilder. */
const BIND_TYPE: Readonly<Partial<Record<ElementContent["type"], string>>> = {
  text: "text",
  rect: "rectangle",
  ellipse: "ellipse",
  diamond: "diamond",
  image: "image",
  icon: "image",
};

/** Die Formen des Layouts, an die Verbinder andocken, mit ihrer Lage in der Szene. */
function bindTargets(config: IllustrationConfig, items: readonly LayoutItem[]): Map<string, BindTarget> {
  const targets = new Map<string, BindTarget>();
  for (const item of items) {
    const type = BIND_TYPE[config.elements[item.id]?.type ?? "line"];
    if (type === undefined) continue;
    targets.set(item.id, { type, x: item.x, y: item.y, width: item.w, height: item.h, angle: toRadians(item.rotation) });
  }
  return targets;
}

/**
 * Bindung eines Endes: wie der Verbinder auf die Form zielt, aus seinen
 * Punkten gerechnet (`scene-binding.ts`). Fehlt das Ziel in der Szene,
 * entfernt `restoreElements` die Bindung ohnehin.
 */
function bindingAt(
  id: string | undefined,
  edge: Point,
  adjacent: Point,
  elbow: boolean,
  targets: ReadonlyMap<string, BindTarget>,
): Record<string, unknown> | null {
  if (id === undefined) return null;
  const target = targets.get(id);
  if (target === undefined) return { elementId: id, focus: 0, gap: 0 };
  return { ...(elbow ? fixedPointBindingOf(id, target, edge) : pointBindingOf(id, target, edge, adjacent)) };
}

/**
 * Rechtwinklige Pfeile wie Excalidraw `elbowed`. Ohne `fixedSegments`: die
 * Punkte stehen fest, bis Excalidraw den Pfeil neu führt (etwa beim
 * Verschieben einer angedockten Form). Linien kennen keinen Verlauf.
 */
function routingFields(content: LineContent): Record<string, unknown> {
  if (content.type !== "arrow") return {};
  if (content.routing !== "elbow") return { elbowed: false };
  return { elbowed: true, fixedSegments: null, startIsSpecial: null, endIsSpecial: null };
}

function lineElement(item: LayoutItem, content: LineContent, targets: ReadonlyMap<string, BindTarget>): SceneElement {
  const center: Point = [item.x + item.w / 2, item.y + item.h / 2];
  const absolute = content.points.map(([px, py]) =>
    rotatePoint([item.x + px * item.w, item.y + py * item.h], center, item.rotation),
  );
  const [x0, y0] = absolute[0] ?? [item.x, item.y];
  const points = absolute.map(([x, y]): Point => [round2(x - x0), round2(y - y0)]);
  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  // Die Enden so, wie Excalidraw sie sieht: Ursprung plus gerundeter Punkt.
  const global = points.map(([x, y]): Point => [round2(x0) + x, round2(y0) + y]);
  const first = global[0] ?? [round2(x0), round2(y0)];
  const last = global.at(-1) ?? first;
  const elbow = content.type === "arrow" && content.routing === "elbow";
  return {
    ...common(
      item.id,
      content.type,
      {
        x: round2(x0),
        y: round2(y0),
        w: round2(Math.max(0, ...xs) - Math.min(0, ...xs)),
        h: round2(Math.max(0, ...ys) - Math.min(0, ...ys)),
      },
      0,
      membershipOf(item),
    ),
    strokeColor: content.stroke,
    strokeWidth: content.strokeWidth,
    strokeStyle: content.dashed ? "dashed" : "solid",
    points,
    lastCommittedPoint: null,
    startArrowhead: content.startArrow ? "triangle" : null,
    endArrowhead: content.endArrow ? "triangle" : null,
    startBinding: bindingAt(content.startBinding, first, global[1] ?? first, elbow, targets),
    endBinding: bindingAt(content.endBinding, last, global.at(-2) ?? last, elbow, targets),
    ...routingFields(content),
  };
}

function imageElement(id: string, box: Box, angle: number, src: string, membership: Membership = NO_MEMBERSHIP): SceneElement {
  return {
    ...common(id, "image", box, angle, membership),
    strokeColor: "transparent",
    fileId: src === "" ? null : src,
    status: "pending",
    scale: [1, 1],
    crop: null,
  };
}

/** Ein Icon als Bild seiner SVG-Datei; die Farbe steht in `strokeColor`, die Kennung in `customData`. */
function iconElement(item: LayoutItem, content: IconContent, file: IconFile): SceneElement {
  return {
    ...imageElement(item.id, boxOf(item), toRadians(item.rotation), file.fileId, membershipOf(item)),
    strokeColor: content.color,
    customData: iconCustomData(content),
  };
}

function withArrows(element: SceneElement, arrows: string[]): SceneElement {
  if (arrows.length === 0) return element;
  return { ...element, boundElements: arrows.map((id) => ({ id, type: "arrow" })) };
}

/** Zeichenfläche und Hintergrundbild: gesperrt und ganz unten. */
function canvasElements(layout: Layout): SceneElement[] {
  const full: Box = { x: 0, y: 0, w: layout.width, h: layout.height };
  const canvas: SceneElement = {
    ...common(CANVAS_ID, "rectangle", full),
    strokeColor: CANVAS_STROKE,
    backgroundColor: layout.background?.color ?? "transparent",
    locked: true,
  };
  const image = layout.background?.image;
  return image === undefined || image === "" ? [canvas] : [canvas, { ...imageElement(BG_IMAGE_ID, full, 0, image), locked: true }];
}

/** Je Form die Verbinder, die an ihr andocken (für `boundElements`). */
function arrowsByTarget(config: IllustrationConfig, items: readonly LayoutItem[]): Map<string, string[]> {
  const arrowsTo = new Map<string, string[]>();
  for (const item of items) {
    const content = config.elements[item.id];
    if (content?.type !== "line" && content?.type !== "arrow") continue;
    for (const target of [content.startBinding, content.endBinding]) {
      if (target !== undefined) arrowsTo.set(target, [...(arrowsTo.get(target) ?? []), item.id]);
    }
  }
  return arrowsTo;
}

/** Freier Text; Excalidraw zeigt ihn nur so hoch wie seinen Inhalt, Kopien behalten über `frameHeight` den Rahmen. */
function freeTextElement(item: LayoutItem, text: TextContent, styles: TextStyles): SceneElement {
  return {
    ...textElement(item.id, boxOf(item), toRadians(item.rotation), text.paragraphs, styles, item.fontScale ?? 1, membershipOf(item)),
    textAlign: text.align,
    verticalAlign: text.vAlign,
    customData: { paragraphs: text.paragraphs, frameHeight: item.h },
  };
}

/** Die Szene-Elemente eines LayoutItems (eine Form samt Beschriftung sind zwei). */
function itemElements(
  item: LayoutItem,
  content: ElementContent,
  styles: TextStyles,
  targets: ReadonlyMap<string, BindTarget>,
  arrows: string[],
): SceneElement[] {
  switch (content.type) {
    case "text":
      return [withArrows(freeTextElement(item, content, styles), arrows)];
    case "rect":
    case "ellipse":
    case "diamond":
      return shapeElements(item, content, styles, arrows);
    case "line":
    case "arrow":
      return [lineElement(item, content, targets)];
    case "image":
      return [withArrows(imageElement(item.id, boxOf(item), toRadians(item.rotation), content.src, membershipOf(item)), arrows)];
    case "icon":
      return [withArrows(iconElement(item, content, iconFileOf(content, content.color)), arrows)];
    default:
      // Unbekannte Art aus einer beschädigten Konfiguration: übergehen wie bisher.
      return [];
  }
}

/** Die Dateien der Szene: Medien-URLs (Hintergrund zuerst), dann je Zeichnung und Farbe eine Icon-Datei. */
function sceneImages(config: IllustrationConfig, layout: Layout): SceneImage[] {
  const urls = new Set<string>();
  const iconFiles = new Map<string, IconFile>();
  const background = layout.background?.image;
  if (background !== undefined && background !== "") urls.add(background);
  for (const item of layout.items) {
    const content = config.elements[item.id];
    if (content?.type === "image" && content.src !== "") urls.add(content.src);
    if (content?.type !== "icon") continue;
    const file = iconFileOf(content, content.color);
    iconFiles.set(file.fileId, file);
  }
  return [...[...urls].map((url) => ({ fileId: url, url })), ...iconFiles.values()];
}

export function sceneFromModel(config: IllustrationConfig, breakpoint: Breakpoint): Scene {
  const layout = config.layouts[breakpoint];
  if (layout === undefined) return { elements: [], images: [] };
  const targets = bindTargets(config, layout.items);
  const arrowsTo = arrowsByTarget(config, layout.items);
  const items = layout.items.flatMap((item) => {
    const content = config.elements[item.id];
    return content === undefined ? [] : itemElements(item, content, config.textStyles, targets, arrowsTo.get(item.id) ?? []);
  });
  return { elements: [...canvasElements(layout), ...items], images: sceneImages(config, layout) };
}
