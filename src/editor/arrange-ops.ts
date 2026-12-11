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
 * Anordnen auf der Szene: Ebenen, Ausrichten, Verteilen, gleiche Größe,
 * Drehen, Duplizieren, Löschen. Rein und ohne Laufzeit-Import aus
 * Excalidraw; jede Funktion gibt die ganze Szene (samt gelöschter Elemente)
 * neu zurück, die Leiste spielt sie mit einem Undo-Schritt ein. Ändert sich
 * nichts, kommt dieselbe Szene zurück.
 *
 * Die Auswahl zählt elementweise. Beschriftungen in Formen wandern mit ihrer
 * Form, Zeichenfläche und Hintergrundbild bleiben unberührt und ganz unten.
 * Angedockte Verbinder (`startBinding`/`endBinding`, bei Linien nur im
 * Modell) folgen ihren Formen; Excalidraw täte das nur beim Ziehen, und
 * `restoreElements` repariert nur die Verweise, nicht die Punkte.
 */

import { round2 } from "../model/round";
import { Breakpoint, IllustrationConfig } from "../model/types";
import { BG_IMAGE_ID, CANVAS_ID, Point, labelIdOf, rotatePoint } from "./scene-from-model";

export interface BoundRef {
  readonly id: string;
  readonly type: string;
}

/** Die Felder eines Excalidraw-Elements, die das Anordnen liest; alle übrigen bleiben erhalten. */
export interface ArrangeElement {
  readonly id: string;
  readonly type: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  /** Radiant, im Uhrzeigersinn um die Mitte. */
  readonly angle: number;
  readonly isDeleted: boolean;
  readonly locked: boolean;
  readonly version: number;
  readonly versionNonce: number;
  readonly containerId?: string | null;
  readonly boundElements?: readonly BoundRef[] | null;
  readonly groupIds?: readonly string[];
  readonly points?: readonly (readonly [number, number])[];
  readonly startBinding?: { readonly elementId: string } | null;
  readonly endBinding?: { readonly elementId: string } | null;
}

export type SelectedIds = Readonly<Record<string, boolean>>;

/** Versionsnummern geänderter Elemente, wie `newElementWith` in Excalidraw. */
export interface Stamp {
  nonce: () => number;
  now: () => number;
}

/** 31 Bit wie Excalidraws `randomInteger`, nie 0. */
export const RANDOM_STAMP: Stamp = {
  nonce: () => Math.floor(Math.random() * 2 ** 31) || 1,
  now: () => Date.now(),
};

/** Bindungen von Linien, die nur das Modell kennt (`restoreElements` löscht sie in der Szene). */
export type ConnectorBindings = ReadonlyMap<string, { start?: string; end?: string }>;

export interface ArrangeOptions {
  stamp?: Stamp;
  bindings?: ConnectorBindings;
}

/** Die Zeichenfläche: Ziel beim Ausrichten eines einzelnen Elements. */
export interface Frame {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type LayerMove = "front" | "forward" | "backward" | "back";
export type AlignEdge = "left" | "hcenter" | "right" | "top" | "vcenter" | "bottom";
export type Axis = "x" | "y";
export type Dimension = "width" | "height";

/** Versatz einer Kopie, wie Excalidraws Strg+D. */
export const DUPLICATE_OFFSET = 10;

const PINNED: ReadonlySet<string> = new Set([CANVAS_ID, BG_IMAGE_ID]);
const SIZABLE: ReadonlySet<string> = new Set(["rectangle", "ellipse", "diamond", "image", "text"]);
const QUARTER = Math.PI / 2;
const FULL = Math.PI * 2;

const isLinear = (element: ArrangeElement): boolean => element.type === "line" || element.type === "arrow";
const degrees = (radians: number): number => (radians * 180) / Math.PI;

function stamped<E extends ArrangeElement>(element: E, updates: Readonly<Record<string, unknown>>, stamp: Stamp): E {
  return { ...element, ...updates, version: element.version + 1, versionNonce: stamp.nonce(), updated: stamp.now() };
}

const byIdOf = <E extends ArrangeElement>(elements: readonly E[]): Map<string, E> =>
  new Map(elements.map((element) => [element.id, element]));

/** Gebundene Texte je Form. */
function labelsByContainer<E extends ArrangeElement>(elements: readonly E[]): Map<string, E[]> {
  const ids = new Set(elements.map((element) => element.id));
  const labels = new Map<string, E[]>();
  for (const element of elements) {
    const container = element.type === "text" ? element.containerId : null;
    if (container == null || !ids.has(container)) continue;
    labels.set(container, [...(labels.get(container) ?? []), element]);
  }
  return labels;
}

/**
 * Was die Auswahl bewegt, in Ebenenreihenfolge: gewählte Elemente,
 * Beschriftungen als ihre Form; nie Gesperrtes, Gelöschtes, Fläche oder
 * Hintergrundbild.
 */
export function arrangeUnits(elements: readonly ArrangeElement[], selectedIds: SelectedIds): string[] {
  const byId = byIdOf(elements);
  const chosen = new Set<string>();
  for (const element of elements) {
    if (selectedIds[element.id] !== true || element.isDeleted) continue;
    const container = element.type === "text" && element.containerId != null ? byId.get(element.containerId) : undefined;
    const unit = container !== undefined && !container.isDeleted ? container : element;
    if (!unit.locked && !PINNED.has(unit.id)) chosen.add(unit.id);
  }
  return elements.filter((element) => chosen.has(element.id)).map((element) => element.id);
}

const unitElements = <E extends ArrangeElement>(elements: readonly E[], selectedIds: SelectedIds): E[] => {
  const units = new Set(arrangeUnits(elements, selectedIds));
  return elements.filter((element) => units.has(element.id));
};

// ---------------------------------------------------------------- Ebenen

interface Block<E> {
  head: E;
  members: E[];
}

/** Elemente mit ihren Beschriftungen direkt dahinter, in Ebenenreihenfolge. */
function blocksOf<E extends ArrangeElement>(elements: readonly E[]): Block<E>[] {
  const labels = labelsByContainer(elements);
  const attached = new Set([...labels.values()].flat().map((label) => label.id));
  return elements
    .filter((element) => !attached.has(element.id))
    .map((head) => ({ head, members: [head, ...(labels.get(head.id) ?? [])] }));
}

function movedBlocks<E extends ArrangeElement>(blocks: Block<E>[], chosen: ReadonlySet<string>, move: LayerMove): Block<E>[] {
  const isChosen = (block: Block<E>): boolean => chosen.has(block.head.id);
  if (move === "front") return [...blocks.filter((block) => !isChosen(block)), ...blocks.filter(isChosen)];
  if (move === "back") return [...blocks.filter(isChosen), ...blocks.filter((block) => !isChosen(block))];
  const passes = (block: Block<E>): boolean => !isChosen(block) && !block.head.isDeleted;
  const order = [...blocks];
  if (move === "forward") {
    // Von oben nach unten: jedes gewählte Element springt über das nächste sichtbare nicht gewählte.
    for (let index = order.length - 1; index >= 0; index--) {
      if (!isChosen(order[index]!)) continue;
      const target = order.findIndex((block, at) => at > index && passes(block));
      if (target !== -1) order.splice(target, 0, ...order.splice(index, 1));
    }
    return order;
  }
  for (let index = 0; index < order.length; index++) {
    if (!isChosen(order[index]!)) continue;
    const target = order.findLastIndex((block, at) => at < index && passes(block));
    if (target !== -1) order.splice(target, 0, ...order.splice(index, 1));
  }
  return order;
}

/** Ebene der Auswahl ändern; Fläche und Hintergrundbild bleiben ganz unten. */
export function reorderSelection<E extends ArrangeElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  move: LayerMove,
  { stamp = RANDOM_STAMP }: ArrangeOptions = {},
): readonly E[] {
  const chosen = new Set(arrangeUnits(elements, selectedIds));
  if (chosen.size === 0) return elements;
  const blocks = blocksOf(elements);
  const pinned = blocks.filter((block) => PINNED.has(block.head.id));
  const movable = blocks.filter((block) => !PINNED.has(block.head.id));
  const ordered = [...pinned, ...movedBlocks(movable, chosen, move)].flatMap((block) => block.members);
  if (ordered.every((element, index) => element === elements[index])) return elements;
  // Excalidraw vergibt die Ebenen-Indizes beim Einspielen neu (`syncInvalidIndices`).
  return ordered.map((element) =>
    chosen.has(element.id) || (element.containerId != null && chosen.has(element.containerId))
      ? stamped(element, {}, stamp)
      : element,
  );
}

// ---------------------------------------------------------------- Geometrie

interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
}

/** Was eine Änderung an einem Element setzt; Linien bekommen neue Punkte statt eines Winkels. */
interface Geometry {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  angle?: number;
  points?: Point[];
}

const boxOf = (element: ArrangeElement): Box => ({
  x: element.x,
  y: element.y,
  width: element.width,
  height: element.height,
  angle: element.angle,
});

const middle = (box: Box): Point => [box.x + box.width / 2, box.y + box.height / 2];

/** Excalidraw dreht Linien um die Mitte ihrer Punkte. */
function centerOf(element: ArrangeElement): Point {
  if (!isLinear(element)) return middle(boxOf(element));
  const local = element.points ?? [[0, 0]];
  const xs = local.map((point) => point[0]);
  const ys = local.map((point) => point[1]);
  return [element.x + (Math.min(...xs) + Math.max(...xs)) / 2, element.y + (Math.min(...ys) + Math.max(...ys)) / 2];
}

function absolutePoints(element: ArrangeElement): Point[] {
  const center = centerOf(element);
  return (element.points ?? [[0, 0]]).map(([px, py]) =>
    rotatePoint([element.x + px, element.y + py], center, degrees(element.angle)),
  );
}

function boundsOfPoints(points: readonly Point[]): Bounds {
  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  return { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) };
}

/** Die sichtbare Box, auch gedreht. */
function boundsOf(element: ArrangeElement): Bounds {
  if (isLinear(element)) return boundsOfPoints(absolutePoints(element));
  const { x, y, width, height, angle } = element;
  const center = centerOf(element);
  const corners: Point[] = [[x, y], [x + width, y], [x + width, y + height], [x, y + height]];
  return boundsOfPoints(corners.map((corner) => rotatePoint(corner, center, degrees(angle))));
}

const commonBounds = (all: readonly Bounds[]): Bounds => ({
  minX: Math.min(...all.map((bounds) => bounds.minX)),
  minY: Math.min(...all.map((bounds) => bounds.minY)),
  maxX: Math.max(...all.map((bounds) => bounds.maxX)),
  maxY: Math.max(...all.map((bounds) => bounds.maxY)),
});

/** Ein Punkt, der an `before` hängt, dorthin, wo er an `after` hängt (Lage, Größe, Drehung). */
function carried(point: Point, before: Box, after: Box): Point {
  const [lx, ly] = rotatePoint(point, middle(before), -degrees(before.angle));
  const u = before.width === 0 ? 0.5 : (lx - before.x) / before.width;
  const v = before.height === 0 ? 0.5 : (ly - before.y) / before.height;
  return rotatePoint([after.x + u * after.width, after.y + v * after.height], middle(after), degrees(after.angle));
}

/** Absolute Punkte als Linie ohne Winkel, wie `modelFromScene` sie liest. */
function linearGeometry(points: readonly Point[]): Geometry {
  const [x0, y0] = points[0] ?? [0, 0];
  const local = points.map(([x, y]): Point => [round2(x - x0), round2(y - y0)]);
  const bounds = boundsOfPoints(local);
  return {
    x: round2(x0),
    y: round2(y0),
    width: round2(bounds.maxX - bounds.minX),
    height: round2(bounds.maxY - bounds.minY),
    angle: 0,
    points: local,
  };
}

const normalized = (angle: number): number => {
  const turned = ((angle % FULL) + FULL) % FULL;
  return Math.abs(turned - FULL) < 1e-9 || Math.abs(turned) < 1e-9 ? 0 : turned;
};

function rounded(geometry: Geometry): Geometry {
  const result: Geometry = { ...geometry };
  for (const key of ["x", "y", "width", "height"] as const) {
    const value = geometry[key];
    if (value !== undefined) result[key] = round2(value);
  }
  return result;
}

interface Carry {
  before: Box;
  after: Box;
}

/** Verschiebung, wenn nur die Lage sich ändert; sonst `undefined`. */
function shiftOf({ before, after }: Carry): Point | undefined {
  if (before.width !== after.width || before.height !== after.height || before.angle !== after.angle) return undefined;
  return [after.x - before.x, after.y - before.y];
}

/** Ein Verbinder folgt seinen Formen: als Ganzes, wenn beide gleich weit wandern, sonst mit seinen Enden. */
function followedConnector(element: ArrangeElement, start: Carry | undefined, end: Carry | undefined): Geometry {
  const points = absolutePoints(element);
  const startShift = start !== undefined ? shiftOf(start) : undefined;
  const endShift = end !== undefined ? shiftOf(end) : undefined;
  if (startShift !== undefined && endShift !== undefined && startShift.every((value, axis) => value === endShift[axis])) {
    return linearGeometry(points.map(([x, y]): Point => [x + startShift[0], y + startShift[1]]));
  }
  const last = points.length - 1;
  return linearGeometry(
    points.map((point, index) => {
      if (index === 0 && start !== undefined) return carried(point, start.before, start.after);
      if (index === last && end !== undefined) return carried(point, end.before, end.after);
      return point;
    }),
  );
}

/** Beschriftungen und angedockte Verbinder, die den geänderten Formen folgen. */
function followers<E extends ArrangeElement>(
  elements: readonly E[],
  moves: ReadonlyMap<string, Geometry>,
  bindings: ConnectorBindings | undefined,
): Map<string, Geometry> {
  const carries = new Map<string, Carry>();
  for (const element of elements) {
    const move = moves.get(element.id);
    if (move === undefined || isLinear(element)) continue;
    carries.set(element.id, { before: boxOf(element), after: { ...boxOf(element), ...move } });
  }
  const follow = new Map<string, Geometry>();
  for (const element of elements) {
    if (element.isDeleted || moves.has(element.id)) continue;
    const label = element.type === "text" && element.containerId != null ? carries.get(element.containerId) : undefined;
    if (label !== undefined) {
      const [cx, cy] = carried(centerOf(element), label.before, label.after);
      follow.set(element.id, { x: cx - element.width / 2, y: cy - element.height / 2, angle: label.after.angle });
      continue;
    }
    if (!isLinear(element)) continue;
    const model = bindings?.get(element.id);
    const startId = element.startBinding?.elementId ?? model?.start;
    const endId = element.endBinding?.elementId ?? model?.end;
    const start = startId !== undefined ? carries.get(startId) : undefined;
    const end = endId !== undefined ? carries.get(endId) : undefined;
    if (start !== undefined || end !== undefined) follow.set(element.id, followedConnector(element, start, end));
  }
  return follow;
}

/** Setzt `moves` samt Folgen und zählt die geänderten Elemente hoch. */
function applyMoves<E extends ArrangeElement>(
  elements: readonly E[],
  moves: ReadonlyMap<string, Geometry>,
  { stamp = RANDOM_STAMP, bindings }: ArrangeOptions,
): readonly E[] {
  if (moves.size === 0) return elements;
  const all = new Map([...followers(elements, moves, bindings), ...moves]);
  return elements.map((element) => {
    const geometry = all.get(element.id);
    return geometry === undefined ? element : stamped(element, { ...rounded(geometry) }, stamp);
  });
}

const moved = (dx: number, dy: number): boolean => round2(dx) !== 0 || round2(dy) !== 0;

function translateAll<E extends ArrangeElement>(
  elements: readonly E[],
  shifts: ReadonlyMap<string, Point>,
  options: ArrangeOptions,
): readonly E[] {
  const moves = new Map<string, Geometry>();
  for (const element of elements) {
    const shift = shifts.get(element.id);
    if (shift !== undefined && moved(...shift)) moves.set(element.id, { x: element.x + shift[0], y: element.y + shift[1] });
  }
  return applyMoves(elements, moves, options);
}

// ---------------------------------------------------------------- Ausrichten, Verteilen

function alignShift(bounds: Bounds, target: Bounds, edge: AlignEdge): Point {
  switch (edge) {
    case "left":
      return [target.minX - bounds.minX, 0];
    case "right":
      return [target.maxX - bounds.maxX, 0];
    case "hcenter":
      return [(target.minX + target.maxX - bounds.minX - bounds.maxX) / 2, 0];
    case "top":
      return [0, target.minY - bounds.minY];
    case "bottom":
      return [0, target.maxY - bounds.maxY];
    case "vcenter":
      return [0, (target.minY + target.maxY - bounds.minY - bounds.maxY) / 2];
  }
}

const frameBounds = (frame: Frame): Bounds => ({
  minX: frame.x,
  minY: frame.y,
  maxX: frame.x + frame.width,
  maxY: frame.y + frame.height,
});

/** Ausrichten an der gemeinsamen Box der Auswahl; ein einzelnes Element an der Zeichenfläche `frame`. */
export function alignSelection<E extends ArrangeElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  edge: AlignEdge,
  frame: Frame | undefined,
  options: ArrangeOptions = {},
): readonly E[] {
  const units = unitElements(elements, selectedIds);
  if (units.length === 0 || (units.length === 1 && frame === undefined)) return elements;
  const target = units.length === 1 ? frameBounds(frame!) : commonBounds(units.map(boundsOf));
  const shifts = new Map(units.map((unit) => [unit.id, alignShift(boundsOf(unit), target, edge)]));
  return translateAll(elements, shifts, options);
}

interface Span {
  id: string;
  min: number;
  size: number;
  mid: number;
}

/** Neue Anfänge der Spannen: gleiche Lücken, oder bei Überlappung gleiche Abstände der Mitten. */
function distributedStarts(spans: readonly Span[]): number[] {
  const start = Math.min(...spans.map((span) => span.min));
  const end = Math.max(...spans.map((span) => span.min + span.size));
  const total = spans.reduce((sum, span) => sum + span.size, 0);
  const gap = (end - start - total) / (spans.length - 1);
  if (gap < 0) {
    const first = spans[0]!.mid;
    const step = (spans[spans.length - 1]!.mid - first) / (spans.length - 1);
    return spans.map((span, index) => first + step * index - span.size / 2);
  }
  let position = start;
  return spans.map((span) => {
    const at = position;
    position += span.size + gap;
    return at;
  });
}

/** Ab drei Elementen gleiche Abstände, waagerecht (`x`) oder senkrecht (`y`). */
export function distributeSelection<E extends ArrangeElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  axis: Axis,
  options: ArrangeOptions = {},
): readonly E[] {
  const units = unitElements(elements, selectedIds);
  if (units.length < 3) return elements;
  const spans = units
    .map((unit): Span => {
      const bounds = boundsOf(unit);
      const min = axis === "x" ? bounds.minX : bounds.minY;
      const size = (axis === "x" ? bounds.maxX : bounds.maxY) - min;
      return { id: unit.id, min, size, mid: min + size / 2 };
    })
    .sort((a, b) => a.mid - b.mid);
  const starts = distributedStarts(spans);
  const shifts = new Map(
    spans.map((span, index): [string, Point] => {
      const delta = starts[index]! - span.min;
      return [span.id, axis === "x" ? [delta, 0] : [0, delta]];
    }),
  );
  return translateAll(elements, shifts, options);
}

// ---------------------------------------------------------------- Größe, Drehen

/**
 * Gleiche Breite oder Höhe für Formen, Bilder und Texte: alle bekommen das
 * Maß des größten gewählten Elements (die Reihenfolge des Anklickens kennt
 * Excalidraw nicht). Die linke obere Ecke bleibt; Linien bleiben, wie sie sind.
 */
export function matchSizeSelection<E extends ArrangeElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  dimension: Dimension,
  options: ArrangeOptions = {},
): readonly E[] {
  const units = unitElements(elements, selectedIds).filter((unit) => SIZABLE.has(unit.type));
  if (units.length < 2) return elements;
  const size = Math.max(...units.map((unit) => unit[dimension]));
  const moves = new Map<string, Geometry>(
    units.filter((unit) => round2(unit[dimension]) !== round2(size)).map((unit) => [unit.id, { [dimension]: size }]),
  );
  return applyMoves(elements, moves, options);
}

/**
 * Um 90° im Uhrzeigersinn: ein Element um seine Mitte, mehrere gemeinsam um
 * die Mitte der Auswahl. Linien und Pfeile drehen in ihre Punkte.
 */
export function rotateSelection<E extends ArrangeElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  options: ArrangeOptions = {},
): readonly E[] {
  const units = unitElements(elements, selectedIds);
  if (units.length === 0) return elements;
  const all = commonBounds(units.map(boundsOf));
  const pivot: Point = units.length === 1 ? centerOf(units[0]!) : [(all.minX + all.maxX) / 2, (all.minY + all.maxY) / 2];
  const moves = new Map<string, Geometry>();
  for (const unit of units) {
    if (isLinear(unit)) {
      moves.set(unit.id, linearGeometry(absolutePoints(unit).map((point) => rotatePoint(point, pivot, 90))));
      continue;
    }
    const center = centerOf(unit);
    const [cx, cy] = rotatePoint(center, pivot, 90);
    moves.set(unit.id, { x: unit.x + cx - center[0], y: unit.y + cy - center[1], angle: normalized(unit.angle + QUARTER) });
  }
  return applyMoves(elements, moves, options);
}

// ---------------------------------------------------------------- Duplizieren, Löschen

export interface Duplicated<E> {
  elements: readonly E[];
  /** Die Kopien, für Excalidraws `selectedElementIds`. */
  selectedIds: Record<string, true>;
}

/** Neue IDs für die Kopien: Einheiten, ihre Beschriftungen und Gruppen. */
function copyIds<E extends ArrangeElement>(
  units: readonly string[],
  labels: ReadonlyMap<string, E[]>,
  newId: () => string,
): Map<string, string> {
  const ids = new Map<string, string>();
  for (const unit of units) {
    const copy = newId();
    ids.set(unit, copy);
    for (const label of labels.get(unit) ?? []) ids.set(label.id, labelIdOf(copy));
  }
  return ids;
}

/** Verweis auf ein mitkopiertes Element, sonst keiner. */
function rebound<B extends { readonly elementId: string }>(value: B | null | undefined, ids: ReadonlyMap<string, string>): B | null {
  const target = value != null ? ids.get(value.elementId) : undefined;
  return value != null && target !== undefined ? { ...value, elementId: target } : null;
}

function reboundElements(bound: readonly BoundRef[], ids: ReadonlyMap<string, string>): BoundRef[] | null {
  const kept = bound.flatMap((ref) => {
    const target = ids.get(ref.id);
    return target === undefined ? [] : [{ ...ref, id: target }];
  });
  return kept.length > 0 ? kept : null;
}

/** Kopiert Elemente per Spread mit den IDs aus `ids`; Gruppen bekommen je Aufruf einheitlich neue IDs. */
function copier<E extends ArrangeElement>(
  ids: ReadonlyMap<string, string>,
  newId: () => string,
  stamp: Stamp,
): (element: E) => E {
  const groups = new Map<string, string>();
  const groupOf = (group: string): string => {
    const known = groups.get(group) ?? newId();
    groups.set(group, known);
    return known;
  };
  return (element) => ({
    ...element,
    id: ids.get(element.id),
    x: round2(element.x + DUPLICATE_OFFSET),
    y: round2(element.y + DUPLICATE_OFFSET),
    version: 1,
    versionNonce: stamp.nonce(),
    updated: stamp.now(),
    ...(element.groupIds !== undefined ? { groupIds: element.groupIds.map(groupOf) } : {}),
    ...(element.containerId != null ? { containerId: ids.get(element.containerId) ?? null } : {}),
    ...(element.boundElements != null ? { boundElements: reboundElements(element.boundElements, ids) } : {}),
    ...("startBinding" in element ? { startBinding: rebound(element.startBinding, ids) } : {}),
    ...("endBinding" in element ? { endBinding: rebound(element.endBinding, ids) } : {}),
  });
}

/**
 * Dupliziert die Auswahl wie Strg+D: um `DUPLICATE_OFFSET` versetzt, mit
 * neuen IDs, jede Kopie direkt über ihrem Original. Alle Felder kommen per
 * Spread mit; Gruppen bekommen neue IDs, Bindungen zeigen auf mitkopierte
 * Elemente oder auf nichts. `null`, wenn nichts zu kopieren ist.
 */
export function duplicateSelection<E extends ArrangeElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  newId: () => string,
  { stamp = RANDOM_STAMP }: ArrangeOptions = {},
): Duplicated<E> | null {
  const units = arrangeUnits(elements, selectedIds);
  if (units.length === 0) return null;
  const labels = labelsByContainer(elements.filter((element) => !element.isDeleted));
  const ids = copyIds(units, labels, newId);
  const copyOf = copier<E>(ids, newId, stamp);
  const chosen = new Set(units);
  const next = blocksOf(elements).flatMap((block) =>
    chosen.has(block.head.id)
      ? [...block.members, ...block.members.filter((member) => !member.isDeleted).map(copyOf)]
      : block.members,
  );
  return { elements: next, selectedIds: Object.fromEntries(units.map((unit): [string, true] => [ids.get(unit)!, true])) };
}

/** Löscht die Auswahl samt Beschriftungen und löst Bindungen daran, wie Excalidraws Entf. */
export function deleteSelection<E extends ArrangeElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  { stamp = RANDOM_STAMP }: ArrangeOptions = {},
): readonly E[] {
  const units = arrangeUnits(elements, selectedIds);
  if (units.length === 0) return elements;
  const removed = new Set(units);
  for (const label of units.flatMap((unit) => labelsByContainer(elements).get(unit) ?? [])) removed.add(label.id);
  return elements.map((element) => {
    if (removed.has(element.id)) return element.isDeleted ? element : stamped(element, { isDeleted: true }, stamp);
    if (element.isDeleted) return element;
    const updates: Record<string, unknown> = {};
    if (element.startBinding != null && removed.has(element.startBinding.elementId)) updates.startBinding = null;
    if (element.endBinding != null && removed.has(element.endBinding.elementId)) updates.endBinding = null;
    if (element.boundElements?.some((bound) => removed.has(bound.id))) {
      const kept = element.boundElements.filter((bound) => !removed.has(bound.id));
      updates.boundElements = kept.length > 0 ? kept : null;
    }
    return Object.keys(updates).length > 0 ? stamped(element, updates, stamp) : element;
  });
}

// ---------------------------------------------------------------- Leiste

export interface ArrangeAvailability {
  front: boolean;
  forward: boolean;
  backward: boolean;
  back: boolean;
  align: boolean;
  distribute: boolean;
  size: boolean;
  rotate: boolean;
  duplicate: boolean;
  remove: boolean;
}

/** Ohne Zufall: für Proben, deren Ergebnis niemand einspielt. */
const PROBE: ArrangeOptions = { stamp: { nonce: () => 1, now: () => 0 } };

/** Was zur Auswahl passt; die Leiste sperrt den Rest. */
export function arrangeAvailability(
  elements: readonly ArrangeElement[],
  selectedIds: SelectedIds,
  frame: Frame | undefined,
): ArrangeAvailability {
  const units = unitElements(elements, selectedIds);
  const count = units.length;
  const layer = (move: LayerMove): boolean => count > 0 && reorderSelection(elements, selectedIds, move, PROBE) !== elements;
  return {
    front: layer("front"),
    forward: layer("forward"),
    backward: layer("backward"),
    back: layer("back"),
    align: count >= 2 || (count === 1 && frame !== undefined),
    distribute: count >= 3,
    size: units.filter((unit) => SIZABLE.has(unit.type)).length >= 2,
    rotate: count > 0,
    duplicate: count > 0,
    remove: count > 0,
  };
}

/** Bindungen der Linien und Pfeile im Layout, wie das Modell sie speichert. */
export function lineBindings(config: IllustrationConfig, breakpoint: Breakpoint): ConnectorBindings {
  const bindings = new Map<string, { start?: string; end?: string }>();
  for (const item of config.layouts[breakpoint]?.items ?? []) {
    const content = config.elements[item.id];
    if (content?.type !== "line" && content?.type !== "arrow") continue;
    if (content.startBinding === undefined && content.endBinding === undefined) continue;
    bindings.set(item.id, {
      ...(content.startBinding !== undefined ? { start: content.startBinding } : {}),
      ...(content.endBinding !== undefined ? { end: content.endBinding } : {}),
    });
  }
  return bindings;
}

/** Die Zeichenfläche des Layouts (das gesperrte Rahmen-Element liegt genau darauf). */
export function canvasFrame(config: IllustrationConfig, breakpoint: Breakpoint): Frame | undefined {
  const layout = config.layouts[breakpoint];
  return layout === undefined ? undefined : { x: 0, y: 0, width: layout.width, height: layout.height };
}
