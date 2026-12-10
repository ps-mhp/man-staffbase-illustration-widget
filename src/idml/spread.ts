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

import { VAlign } from "../model/types";
import { apply, Frame, frameOf, Matrix, multiply, parseMatrix, Point } from "./matrix";
import { childElements } from "./xml";

interface RawBase {
  self: string;
  layer: string;
}

export interface RawText extends RawBase {
  kind: "text";
  frame: Frame;
  story: string;
  vAlign: VAlign;
}

export interface RawImage extends RawBase {
  kind: "image";
  frame: Frame;
  fileName: string;
  cropped: boolean;
}

export interface RawShape extends RawBase {
  kind: "shape";
  frame: Frame;
  tag: "Rectangle" | "Oval" | "Polygon";
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}

export interface RawLine extends RawBase {
  kind: "line";
  points: Point[];
  stroke?: string;
  strokeWidth: number;
  startArrow: boolean;
  endArrow: boolean;
}

export type RawItem = RawText | RawImage | RawShape | RawLine;

const PAGE_ITEMS = new Set(["Rectangle", "Oval", "Polygon", "TextFrame", "GraphicLine", "Group"]);
const GRAPHICS = new Set(["PDF", "Image", "EPS", "PICT", "WMF", "ImportedPage", "SVG"]);
const V_ALIGN: Readonly<Record<string, VAlign>> = { CenterAlign: "middle", BottomAlign: "bottom" };

/** Nur die eigenen Ankerpunkte, nicht die eingebetteter Objekte. */
function ownAnchors(element: Element): Point[] {
  const properties = childElements(element, "Properties")[0];
  if (properties === undefined) return [];
  return Array.from(properties.getElementsByTagName("PathPointType")).flatMap((point): Point[] => {
    const anchor = point.getAttribute("Anchor");
    if (anchor === null) return [];
    const [x, y] = anchor.trim().split(/\s+/).map(Number);
    return Number.isFinite(x) && Number.isFinite(y) ? [[x!, y!]] : [];
  });
}

function swatchRef(element: Element, attribute: string): string | undefined {
  const value = element.getAttribute(attribute);
  return value === null || value === "Swatch/None" ? undefined : value;
}

const strokeWeight = (element: Element): number => {
  const value = Number(element.getAttribute("StrokeWeight"));
  return Number.isFinite(value) && value > 0 ? value : 1;
};

const hasLineEnd = (element: Element, attribute: string): boolean => {
  const value = element.getAttribute(attribute);
  return value !== null && value !== "None";
};

function linkFileName(frame: Element): string {
  const uri = frame.getElementsByTagName("Link")[0]?.getAttribute("LinkResourceURI") ?? "";
  const last = uri.split(/[/\\]/).pop() ?? "";
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
}

/** Liegt die platzierte Grafik anders als ihr Rahmen? Dann gilt im MVP nur der Rahmen. */
function isCropped(graphic: Element, matrix: Matrix, frame: Frame): boolean {
  const bounds = childElements(graphic, "Properties")[0]?.getElementsByTagName("GraphicBounds")[0];
  if (bounds === undefined) return false;
  const [left, top, right, bottom] = ["Left", "Top", "Right", "Bottom"].map((key) => Number(bounds.getAttribute(key)));
  const inner = frameOf(
    [[left!, top!], [right!, bottom!]],
    multiply(matrix, parseMatrix(graphic.getAttribute("ItemTransform"))),
  );
  return (
    Math.abs(inner.cx - frame.cx) > 1 ||
    Math.abs(inner.cy - frame.cy) > 1 ||
    Math.abs(inner.w - frame.w) > 1 ||
    Math.abs(inner.h - frame.h) > 1
  );
}

function toRawItem(element: Element, matrix: Matrix, layer: string): RawItem | null {
  const self = element.getAttribute("Self") ?? "";
  const anchors = ownAnchors(element);
  if (anchors.length === 0) return null;

  if (element.tagName === "GraphicLine") {
    const stroke = swatchRef(element, "StrokeColor");
    return {
      kind: "line",
      self,
      layer,
      points: anchors.map((point) => apply(matrix, point)),
      ...(stroke !== undefined ? { stroke } : {}),
      strokeWidth: strokeWeight(element),
      startArrow: hasLineEnd(element, "LeftLineEnd"),
      endArrow: hasLineEnd(element, "RightLineEnd"),
    };
  }

  const frame = frameOf(anchors, matrix);

  if (element.tagName === "TextFrame") {
    const previous = element.getAttribute("PreviousTextFrame");
    if (previous !== null && previous !== "n") return null;
    const preference = childElements(element, "TextFramePreference")[0];
    const vAlign = V_ALIGN[preference?.getAttribute("VerticalJustification") ?? ""] ?? "top";
    return { kind: "text", self, layer, frame, story: element.getAttribute("ParentStory") ?? "", vAlign };
  }

  const graphic = childElements(element).find((child) => GRAPHICS.has(child.tagName));
  if (graphic !== undefined) {
    return { kind: "image", self, layer, frame, fileName: linkFileName(element), cropped: isCropped(graphic, matrix, frame) };
  }

  const fill = swatchRef(element, "FillColor");
  const stroke = swatchRef(element, "StrokeColor");
  return {
    kind: "shape",
    self,
    layer,
    frame,
    tag: element.tagName as RawShape["tag"],
    ...(fill !== undefined ? { fill } : {}),
    ...(stroke !== undefined ? { stroke, strokeWidth: strokeWeight(element) } : {}),
  };
}

function walk(
  parent: Element,
  matrix: Matrix,
  inheritedLayer: string | null,
  isHiddenLayer: (layerId: string) => boolean,
  out: RawItem[],
): void {
  for (const element of childElements(parent)) {
    if (!PAGE_ITEMS.has(element.tagName) || element.getAttribute("Visible") === "false") continue;
    // Kinder einer Gruppe liegen auf dem Layer der Gruppe, egal was sie selbst angeben.
    const layer = inheritedLayer ?? element.getAttribute("ItemLayer") ?? "";
    if (isHiddenLayer(layer)) continue;
    const own = multiply(matrix, parseMatrix(element.getAttribute("ItemTransform")));
    if (element.tagName === "Group") {
      walk(element, own, layer, isHiddenLayer, out);
    } else {
      const item = toRawItem(element, own, layer);
      if (item !== null) out.push(item);
    }
  }
}

export function walkSpread(spread: Element, isHiddenLayer: (layerId: string) => boolean): RawItem[] {
  const out: RawItem[] = [];
  walk(spread, parseMatrix(spread.getAttribute("ItemTransform")), null, isHiddenLayer, out);
  return out;
}
