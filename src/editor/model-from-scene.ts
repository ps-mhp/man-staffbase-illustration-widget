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
 * Excalidraw-Szene → Modell für genau ein Layout. Rein: liest nur die Felder
 * aus `SceneInput`; der Host übergibt Excalidraws Elemente per Cast.
 */

import { removeInLayout } from "../model/layout-ops";
import { round2, round4 } from "../model/round";
import {
  Breakpoint,
  ElementContent,
  HAlign,
  IllustrationConfig,
  ImageContent,
  LayoutItem,
  LineContent,
  Paragraph,
  ShapeContent,
  TextContent,
  TextStyle,
  VAlign,
} from "../model/types";
import { ADAPTIVE_RADIUS, DEFAULT_RADIUS, Point, isReservedId, rotatePoint } from "./scene-from-model";
import { readIconDrawing } from "./scene-icon";
import { ensureTextStyle, fontScaleOf, paragraphsFromScene, readBaseline, readFrameHeight, styleOf } from "./scene-text";

/** Die Felder eines Excalidraw-Elements, die der Adapter liest. */
export interface SceneInput {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
  isDeleted?: boolean;
  /** Excalidraws Gruppen, innerste zuerst. */
  groupIds?: readonly string[];
  locked?: boolean;
  strokeColor: string;
  backgroundColor: string;
  strokeWidth: number;
  strokeStyle: string;
  roundness: { type: number; value?: number } | null;
  originalText?: string;
  fontSize?: number;
  textAlign?: string;
  verticalAlign?: string;
  containerId?: string | null;
  customData?: unknown;
  points?: readonly (readonly [number, number])[];
  startArrowhead?: string | null;
  endArrowhead?: string | null;
  startBinding?: { elementId: string } | null;
  endBinding?: { elementId: string } | null;
  /** Nur Pfeile: rechtwinklig geführt. */
  elbowed?: boolean;
  fileId?: string | null;
}

/** Radiant → Grad in (-180, 180], auf zwei Stellen. */
export function degreesOf(radians: number): number {
  const degrees = (((radians * 180) / Math.PI) % 360 + 360) % 360;
  return round2(degrees > 180 ? degrees - 360 : degrees);
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (typeof value !== "object" || value === null) return value;
  const record = value as Record<string, unknown>;
  return Object.fromEntries(Object.keys(record).sort().map((key) => [key, sortKeys(record[key])]));
}

/** JSON mit sortierten Schlüsseln; `undefined` fällt wie in `serializeConfig` weg. */
export const stable = (value: unknown): string => JSON.stringify(sortKeys(value));
export const sameValue = (a: unknown, b: unknown): boolean => stable(a) === stable(b);
export const sameConfig = (a: IllustrationConfig, b: IllustrationConfig): boolean => sameValue(a, b);

/** Sammelt alle Bild- und Hintergrund-URLs der Konfiguration in `into`. */
export function collectSources(config: IllustrationConfig, into: Set<string>): void {
  for (const content of Object.values(config.elements)) {
    if (content.type === "image" && content.src !== "") into.add(content.src);
  }
  for (const layout of Object.values(config.layouts)) {
    if (layout?.background?.image !== undefined) into.add(layout.background.image);
  }
}

const knownSources = (config: IllustrationConfig, knownSrcs: ReadonlySet<string> = new Set()): Set<string> => {
  const sources = new Set<string>(knownSrcs);
  collectSources(config, sources);
  return sources;
};

const isOwnElement = (element: SceneInput): boolean =>
  element.isDeleted !== true && !isReservedId(element.id) && !(element.type === "text" && element.containerId);

/**
 * Bilder ohne Modell-Eintrag und ohne bekannte Medien-URL – etwa aus der
 * Zwischenablage. Icons (Kennung in `customData`) sind nie fremd.
 * @param knownSrcs in dieser Sitzung gesehene Medien-URLs (zusätzlich zu denen aus `config`); der Host sammelt alle.
 */
export function foreignImageIds(
  config: IllustrationConfig,
  elements: readonly SceneInput[],
  knownSrcs?: ReadonlySet<string>,
): string[] {
  const sources = knownSources(config, knownSrcs);
  return elements
    .filter((element) => element.type === "image" && isOwnElement(element))
    .filter((element) => config.elements[element.id]?.type !== "image")
    .filter((element) => readIconDrawing(element.customData) === undefined)
    .filter((element) => element.fileId == null || !sources.has(element.fileId))
    .map((element) => element.id);
}

const colorOrNone = (color: string): string | undefined => (color === "transparent" ? undefined : color);

const H_ALIGNS: readonly HAlign[] = ["left", "center", "right"];
const V_ALIGNS: readonly VAlign[] = ["top", "middle", "bottom"];
const hAlignOf = (value: string | undefined): HAlign => H_ALIGNS.find((align) => align === value) ?? "left";
const vAlignOf = (value: string | undefined): VAlign => V_ALIGNS.find((align) => align === value) ?? "top";

/** Gruppen und Sperre fürs LayoutItem; ohne Wert weggelassen, damit alte Konfigurationen gleich bleiben. */
const membershipOf = (element: SceneInput): Partial<LayoutItem> => ({
  ...(element.groupIds !== undefined && element.groupIds.length > 0 ? { groupIds: [...element.groupIds] } : {}),
  ...(element.locked === true ? { locked: true } : {}),
});

function itemOf(element: SceneInput, extra: Partial<LayoutItem> = {}): LayoutItem {
  return {
    id: element.id,
    x: round2(element.x),
    y: round2(element.y),
    w: round2(element.width),
    h: round2(element.height),
    rotation: degreesOf(element.angle),
    ...extra,
    ...membershipOf(element),
  };
}

const withScale = (scale: number | undefined): Partial<LayoutItem> => (scale === undefined ? {} : { fontScale: scale });

interface Converted {
  content: ElementContent;
  item: LayoutItem;
}

/** Text des Elements in Absätze; legt bei Bedarf ein Textformat an (`styles` wird ersetzt). */
function readParagraphs(
  element: SceneInput,
  previous: readonly Paragraph[] | undefined,
  styles: { current: Record<string, TextStyle> },
): Paragraph[] | undefined {
  const text = element.originalText ?? "";
  if (text.trim() === "") return undefined;
  const baseline = previous ?? readBaseline(element.customData) ?? [];
  let styleName = baseline[0]?.style;
  if (styleName === undefined) {
    const ensured = ensureTextStyle(styles.current, element.fontSize ?? 16);
    styles.current = ensured.textStyles;
    styleName = ensured.style;
  }
  return paragraphsFromScene(text, element.strokeColor, baseline, styleName, styles.current);
}

/**
 * Die Box eines freien Textes: Excalidraw kürzt ihn beim Laden und Bearbeiten
 * auf die Höhe seines Inhalts und hält dabei die obere Kante, auch gedreht.
 * Ein höherer Rahmen (`frame`: aus dem Modell, etwa aus InDesign mit `vAlign`,
 * oder bei einer Kopie aus `customData`) bleibt mit derselben oberen Kante;
 * ohne Drehung bleiben x und y, wie sie sind.
 */
function textFrame(element: SceneInput, frame: number | undefined): Partial<LayoutItem> {
  const height = round2(element.height);
  if (frame === undefined || height > frame) return { h: height };
  const reach = (frame - element.height) / 2;
  const [cx, cy] = rotatePoint(
    [element.x + element.width / 2, element.y + element.height / 2 + reach],
    [element.x + element.width / 2, element.y + element.height / 2],
    (element.angle * 180) / Math.PI,
  );
  return { x: round2(cx - element.width / 2), y: round2(cy - frame / 2), h: frame };
}

function textFrom(
  element: SceneInput,
  previous: ElementContent | undefined,
  previousItem: LayoutItem | undefined,
  styles: { current: Record<string, TextStyle> },
): Converted | undefined {
  const prev = previous?.type === "text" ? previous : undefined;
  const paragraphs = readParagraphs(element, prev?.paragraphs, styles);
  if (paragraphs === undefined) return undefined;
  const content: TextContent = {
    type: "text",
    paragraphs,
    align: hAlignOf(element.textAlign),
    vAlign: prev?.vAlign ?? vAlignOf(element.verticalAlign),
  };
  const scale = fontScaleOf(element.fontSize ?? 16, styleOf(styles.current, paragraphs[0]?.style));
  const frame = previousItem?.h ?? readFrameHeight(element.customData);
  return { content, item: itemOf(element, { ...textFrame(element, frame), ...withScale(scale) }) };
}

/** `DEFAULT_PROPORTIONAL_RADIUS` in Excalidraw. */
const PROPORTIONAL_RADIUS = 0.25;
/** `ROUNDNESS.LEGACY` und `ROUNDNESS.PROPORTIONAL_RADIUS`: ein Viertel der kürzeren Seite. */
const PROPORTIONAL_TYPES: readonly number[] = [1, 2];

/** Der Radius, den Excalidraw zeichnet: `getCornerRadius(min(width, height), element)`. */
function cornerRadius(element: SceneInput): number {
  const side = Math.min(element.width, element.height);
  const roundness = element.roundness;
  if (roundness === null) return 0;
  if (PROPORTIONAL_TYPES.includes(roundness.type)) return side * PROPORTIONAL_RADIUS;
  if (roundness.type !== ADAPTIVE_RADIUS) return 0;
  const fixed = roundness.value ?? DEFAULT_RADIUS;
  return side <= fixed / PROPORTIONAL_RADIUS ? side * PROPORTIONAL_RADIUS : fixed;
}

const SHAPE_TYPES: Readonly<Record<string, ShapeContent["type"]>> = {
  rectangle: "rect",
  ellipse: "ellipse",
  diamond: "diamond",
};

function shapeFrom(
  element: SceneInput,
  previous: ElementContent | undefined,
  label: SceneInput | undefined,
  styles: { current: Record<string, TextStyle> },
): Converted {
  const type = SHAPE_TYPES[element.type]!;
  const fill = colorOrNone(element.backgroundColor);
  const stroke = colorOrNone(element.strokeColor);
  const prevLabel =
    previous?.type === "rect" || previous?.type === "ellipse" || previous?.type === "diamond" ? previous.label : undefined;
  const paragraphs = label === undefined ? undefined : readParagraphs(label, prevLabel, styles);
  const content: ShapeContent = {
    type,
    ...(fill !== undefined ? { fill } : {}),
    ...(stroke !== undefined ? { stroke, strokeWidth: element.strokeWidth } : {}),
    ...(type === "rect" && element.roundness !== null
      ? { radius: round2(cornerRadius(element)) }
      : {}),
    ...(paragraphs !== undefined ? { label: paragraphs } : {}),
  };
  const scale =
    label === undefined || paragraphs === undefined
      ? undefined
      : fontScaleOf(label.fontSize ?? 16, styleOf(styles.current, paragraphs[0]?.style));
  return { content, item: itemOf(element, withScale(scale)) };
}

/**
 * @param isLine `restoreElements(…, { repairBindings: true })` löscht Bindungen an `line`-Elementen;
 *   deren Modell-Bindung bleibt deshalb, solange das Ziel in der Szene steht.
 */
function bindingFrom(
  binding: { elementId: string } | null | undefined,
  previous: string | undefined,
  targets: ReadonlySet<string>,
  inScene: ReadonlySet<string>,
  isLine: boolean,
): string | undefined {
  if (binding != null && targets.has(binding.elementId)) return binding.elementId;
  if (previous === undefined) return undefined;
  // Gelöschte Ziele räumt danach `removeInLayout` ab (samt Bindungen daran); hier bleibt die alte Bindung stehen.
  if (isLine && targets.has(previous)) return previous;
  return !inScene.has(previous) ? previous : undefined;
}

function lineFrom(
  element: SceneInput,
  previous: ElementContent | undefined,
  targets: ReadonlySet<string>,
  inScene: ReadonlySet<string>,
): Converted {
  const local = element.points ?? [[0, 0]];
  const xs = local.map((point) => point[0]);
  const ys = local.map((point) => point[1]);
  const center: Point = [
    element.x + (Math.min(...xs) + Math.max(...xs)) / 2,
    element.y + (Math.min(...ys) + Math.max(...ys)) / 2,
  ];
  const degrees = (element.angle * 180) / Math.PI;
  const absolute = local.map(([px, py]) => rotatePoint([element.x + px, element.y + py], center, degrees));
  const minX = Math.min(...absolute.map((point) => point[0]));
  const minY = Math.min(...absolute.map((point) => point[1]));
  const w = round2(Math.max(...absolute.map((point) => point[0])) - minX);
  const h = round2(Math.max(...absolute.map((point) => point[1])) - minY);
  const relative = (value: number, min: number, size: number): number => (size === 0 ? 0 : round4((value - min) / size));
  const prev = previous?.type === "line" || previous?.type === "arrow" ? previous : undefined;
  const isLine = element.type === "line";
  const startBinding = bindingFrom(element.startBinding, prev?.startBinding, targets, inScene, isLine);
  const endBinding = bindingFrom(element.endBinding, prev?.endBinding, targets, inScene, isLine);
  const content: LineContent = {
    type: element.type === "arrow" ? "arrow" : "line",
    points: absolute.map(([x, y]): [number, number] => [relative(x, minX, w), relative(y, minY, h)]),
    stroke: element.strokeColor,
    strokeWidth: element.strokeWidth,
    ...(element.strokeStyle !== "solid" ? { dashed: true } : {}),
    ...(element.startArrowhead != null ? { startArrow: true } : {}),
    ...(element.endArrowhead != null ? { endArrow: true } : {}),
    ...(startBinding !== undefined ? { startBinding } : {}),
    ...(endBinding !== undefined ? { endBinding } : {}),
    // Gerade bleibt ohne Wert, damit alte Konfigurationen gleich bleiben.
    ...(element.type === "arrow" && element.elbowed === true ? { routing: "elbow" as const } : {}),
  };
  return { content, item: { id: element.id, x: round2(minX), y: round2(minY), w, h, rotation: 0, ...membershipOf(element) } };
}

function imageFrom(
  element: SceneInput,
  previous: ElementContent | undefined,
  config: IllustrationConfig,
  sources: ReadonlySet<string>,
): Converted | undefined {
  const item = itemOf(element);
  if (previous?.type === "image") return { content: { ...previous, src: element.fileId ?? previous.src }, item };
  const src = element.fileId;
  if (src == null) return undefined;
  const known = Object.values(config.elements).find(
    (content): content is ImageContent => content.type === "image" && content.src === src,
  );
  if (known !== undefined) return { content: { type: "image", src, alt: known.alt }, item };
  // Etwa Rückgängig nach dem Löschen der letzten Kopie oder ein Bild mit der Hintergrund-URL.
  return sources.has(src) ? { content: { type: "image", src, alt: "" }, item } : undefined;
}

/** Ein Icon: Kennung aus `customData`, Farbe aus der Linienfarbe; auch für Kopien ohne Modell-Eintrag. */
function iconFrom(element: SceneInput): Converted | undefined {
  const drawing = readIconDrawing(element.customData);
  if (drawing === undefined) return undefined;
  return { content: { type: "icon", ...drawing, color: element.strokeColor }, item: itemOf(element) };
}

/**
 * @param knownSrcs in dieser Sitzung gesehene Medien-URLs (zusätzlich zu denen aus `config`); der Host sammelt alle,
 *   damit etwa Rückgängig nach dem Löschen der letzten Kopie eines Bildes dieses wieder aufnimmt.
 */
export function modelFromScene(
  config: IllustrationConfig,
  breakpoint: Breakpoint,
  elements: readonly SceneInput[],
  knownSrcs?: ReadonlySet<string>,
): IllustrationConfig {
  const layout = config.layouts[breakpoint];
  if (layout === undefined) return config;
  const own = elements.filter(isOwnElement);
  const inScene = new Set(elements.filter((element) => element.isDeleted !== true).map((element) => element.id));
  const targets = new Set(own.filter((element) => element.type !== "line" && element.type !== "arrow").map((element) => element.id));
  const labels = new Map<string, SceneInput>();
  for (const element of elements) {
    if (element.isDeleted !== true && element.type === "text" && element.containerId) labels.set(element.containerId, element);
  }
  const previousItems = new Map(layout.items.map((item) => [item.id, item]));
  const sources = knownSources(config, knownSrcs);
  const styles = { current: config.textStyles };
  const contents: IllustrationConfig["elements"] = { ...config.elements };
  const items: LayoutItem[] = [];

  for (const element of own) {
    const previous = config.elements[element.id];
    let converted: Converted | undefined;
    if (element.type === "text") converted = textFrom(element, previous, previousItems.get(element.id), styles);
    else if (SHAPE_TYPES[element.type] !== undefined) converted = shapeFrom(element, previous, labels.get(element.id), styles);
    else if (element.type === "line" || element.type === "arrow") converted = lineFrom(element, previous, targets, inScene);
    else if (element.type === "image") converted = iconFrom(element) ?? imageFrom(element, previous, config, sources);
    if (converted === undefined) continue;
    contents[element.id] = converted.content;
    items.push(converted.item);
  }

  const kept = new Set(items.map((item) => item.id));
  const { hidden, ...rest } = layout;
  // Wieder sichtbare IDs (etwa nach Rückgängig) verlassen `hidden`; fehlte `hidden`, bleibt es weg.
  const nextLayout = hidden === undefined ? { ...rest, items } : { ...rest, items, hidden: hidden.filter((id) => !kept.has(id)) };
  let next: IllustrationConfig = {
    ...config,
    elements: contents,
    textStyles: styles.current,
    layouts: { ...config.layouts, [breakpoint]: nextLayout },
  };
  for (const item of layout.items) {
    if (!kept.has(item.id)) next = removeInLayout(next, breakpoint, item.id);
  }
  return next;
}
