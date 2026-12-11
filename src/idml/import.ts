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

import { DEFAULT_MOBILE_BELOW } from "../model/config";
import { round2, round4 } from "../model/round";
import { plainText } from "../model/text";
import { ElementContent, IllustrationConfig, LayoutItem, TextStyle } from "../model/types";
import { Box, boundsOf } from "./matrix";
import { readIdml } from "./package";
import { RawItem, RawShape, walkSpread } from "./spread";
import { readStory } from "./stories";
import { createStyleContext, StyleContext } from "./styles";
import { IdmlError } from "./xml";

export const SKIPPED_LAYER_NAMES: readonly string[] = ["Hilfslinien", "KOMMENTARE"];

export interface ImportOptions {
  /** Absatzformat → Webgröße in px */
  fontSizes?: Readonly<Record<string, number>>;
  /** Dateiname ohne Endung → Medien-URL */
  images?: Readonly<Record<string, string>>;
  /** `Self` des Rechtecks, das als Zeichenfläche gilt */
  canvasId?: string;
}

export interface UnresolvedLink {
  key: string;
  fileName: string;
}

export interface ImportResult {
  config: IllustrationConfig;
  warnings: string[];
  unresolvedLinks: UnresolvedLink[];
  /** mögliche Zeichenflächen des gewählten Druckbogens, größte zuerst */
  canvasCandidates: string[];
}

function boxOf(item: RawItem): Box {
  if (item.kind === "line") return boundsOf(item.points);
  const { cx, cy, w, h } = item.frame;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

function unionOf(boxes: Box[]): Box {
  return boundsOf(boxes.flatMap((box) => [[box.x, box.y], [box.x + box.w, box.y + box.h]] as const));
}

const area = (shape: RawShape | undefined): number => (shape === undefined ? 0 : shape.frame.w * shape.frame.h);

export const keyOf = (fileName: string): string => fileName.replace(/\.[^.]+$/, "");

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

export function importIdml(bytes: Uint8Array, options: ImportOptions = {}): ImportResult {
  const pkg = readIdml(bytes);
  const ctx: StyleContext = createStyleContext(pkg.styles, pkg.graphic);
  const skipped = new Set(
    pkg.layers.filter((layer) => !layer.visible || SKIPPED_LAYER_NAMES.includes(layer.name)).map((layer) => layer.id),
  );
  const layerRank = new Map(pkg.layers.map((layer, index) => [layer.id, index] as const));
  const rank = (item: RawItem) => layerRank.get(item.layer) ?? pkg.layers.length;
  const warnings: string[] = [];

  const spreads = pkg.spreads
    .map((spread) => {
      const items = walkSpread(spread, (layer) => skipped.has(layer));
      const candidates = items
        .filter((item): item is RawShape => item.kind === "shape" && item.tag === "Rectangle" && ctx.swatch(item.fill) !== undefined)
        .sort((a, b) => area(b) - area(a));
      return { items, candidates };
    })
    .filter((spread) => spread.items.length > 0);
  if (spreads.length === 0) throw new IdmlError("Die IDML-Datei enthält keine sichtbaren Objekte.");

  const withCanvas = spreads.filter((spread) => spread.candidates.length > 0);
  const matched =
    options.canvasId !== undefined &&
    spreads.some((spread) => spread.candidates.some((candidate) => candidate.self === options.canvasId));
  if (options.canvasId !== undefined && !matched) {
    warnings.push(`Zeichenfläche „${options.canvasId}“ nicht gefunden; übernommen wird die größte.`);
  }
  if (withCanvas.length > 1 && !matched) {
    warnings.push(`${withCanvas.length} Druckbögen enthalten eine Zeichenfläche; übernommen wird der mit der größten.`);
  }
  const chosen =
    spreads.find((spread) => spread.candidates.some((candidate) => candidate.self === options.canvasId)) ??
    [...spreads].sort((a, b) => area(b.candidates[0]) - area(a.candidates[0]))[0]!;
  const canvas = chosen.candidates.find((candidate) => candidate.self === options.canvasId) ?? chosen.candidates[0];

  let bounds: Box;
  if (canvas !== undefined) {
    bounds = boxOf(canvas);
  } else {
    warnings.push("Keine Zeichenfläche gefunden; verwendet werden die Grenzen aller Objekte.");
    bounds = unionOf(chosen.items.map(boxOf));
  }

  const elements: Record<string, ElementContent> = {};
  const items: LayoutItem[] = [];
  const textStyles: Record<string, TextStyle> = {};
  const unresolved = new Map<string, UnresolvedLink>();
  let outside = 0;
  let cropped = 0;
  let polygons = 0;

  const toContent = (item: RawItem, box: Box): ElementContent | null => {
    switch (item.kind) {
      case "text": {
        const story = pkg.stories.get(item.story);
        if (story === undefined) {
          warnings.push(`Story ${item.story} fehlt; Textrahmen ${item.self} übersprungen.`);
          return null;
        }
        const text = readStory(story, ctx);
        if (plainText(text.paragraphs) === "") return null;
        for (const [name, style] of Object.entries(text.styles)) textStyles[name] ??= style;
        return { type: "text", paragraphs: text.paragraphs, align: text.align, vAlign: item.vAlign };
      }
      case "image": {
        const key = keyOf(item.fileName);
        const src = options.images?.[key] ?? "";
        if (src === "" && !unresolved.has(key)) unresolved.set(key, { key, fileName: item.fileName });
        if (item.cropped) cropped += 1;
        return { type: "image", src, alt: key };
      }
      case "shape": {
        if (item.tag === "Polygon") polygons += 1;
        const fill = ctx.swatch(item.fill);
        const stroke = ctx.swatch(item.stroke);
        return {
          type: item.tag === "Oval" ? "ellipse" : "rect",
          ...(fill !== undefined ? { fill } : {}),
          ...(stroke !== undefined ? { stroke, strokeWidth: item.strokeWidth ?? 1 } : {}),
        };
      }
      case "line": {
        const points = item.points.map(([x, y]): [number, number] => [
          box.w > 0 ? round4((x - box.x) / box.w) : 0,
          box.h > 0 ? round4((y - box.y) / box.h) : 0,
        ]);
        return {
          type: item.startArrow || item.endArrow ? "arrow" : "line",
          points,
          stroke: ctx.swatch(item.stroke) ?? "#000000",
          strokeWidth: item.strokeWidth,
          ...(item.startArrow ? { startArrow: true } : {}),
          ...(item.endArrow ? { endArrow: true } : {}),
        };
      }
    }
  };

  const ordered = chosen.items.filter((item) => item !== canvas).sort((a, b) => rank(a) - rank(b));
  for (const item of ordered) {
    const box = boxOf(item);
    const cx = box.x + box.w / 2 - bounds.x;
    const cy = box.y + box.h / 2 - bounds.y;
    if (cx < 0 || cy < 0 || cx > bounds.w || cy > bounds.h) {
      outside += 1;
      continue;
    }
    const content = toContent(item, box);
    if (content === null) continue;
    elements[item.self] = content;
    items.push({
      id: item.self,
      x: round2(box.x - bounds.x),
      y: round2(box.y - bounds.y),
      w: round2(box.w),
      h: round2(box.h),
      rotation: item.kind === "line" ? 0 : round2(item.frame.rotation),
    });
  }

  for (const [name, size] of Object.entries(options.fontSizes ?? {})) {
    const style = textStyles[name];
    if (style === undefined || !(size > 0)) continue;
    textStyles[name] = { ...style, fontSize: size, lineHeight: round2((style.lineHeight * size) / style.fontSize) };
  }

  if (cropped > 0) {
    warnings.push(`${plural(cropped, "Bild liegt", "Bilder liegen")} beschnitten oder verschoben im Rahmen; übernommen wird nur der Rahmen.`);
  }
  if (polygons > 0) warnings.push(`${plural(polygons, "Polygon wurde", "Polygone wurden")} als Rechteck vereinfacht.`);
  if (outside > 0) warnings.push(`${plural(outside, "Objekt", "Objekte")} außerhalb der Zeichenfläche verworfen.`);

  const background = canvas === undefined ? undefined : ctx.swatch(canvas.fill);
  return {
    config: {
      version: 1,
      base: "desktop",
      elements,
      layouts: {
        desktop: {
          width: round2(bounds.w),
          height: round2(bounds.h),
          ...(background !== undefined ? { background: { color: background } } : {}),
          items,
        },
      },
      textStyles,
      fallback: "scale",
      mobileBelow: DEFAULT_MOBILE_BELOW,
      altText: "",
    },
    warnings,
    unresolvedLinks: [...unresolved.values()],
    canvasCandidates: chosen.candidates.map((candidate) => candidate.self),
  };
}
