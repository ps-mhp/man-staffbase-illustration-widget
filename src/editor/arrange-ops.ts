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
 * Die Auswahl zählt in Einheiten: ein Element, oder eine gewählte Gruppe als
 * Ganzes (`arrange-ops-units.ts`). Gesperrte Elemente bewegen sich nie.
 * Beschriftungen in Formen wandern mit ihrer Form, Zeichenfläche und
 * Hintergrundbild bleiben unberührt und ganz unten. Angedockte Verbinder
 * folgen ihren Formen (`arrange-ops-geometry.ts`).
 */

import { Breakpoint, IllustrationConfig } from "../model/types";
import {
  Bounds,
  Geometry,
  applyMoves,
  boundsOf,
  centerOf,
  commonBounds,
  absolutePoints,
  linearGeometry,
  normalized,
  translateAll,
} from "./arrange-ops-geometry";
import {
  ArrangeElement,
  ArrangeOptions,
  Block,
  ConnectorBindings,
  PINNED,
  RANDOM_STAMP,
  SelectedIds,
  Unit,
  blocksOf,
  isLinear,
  mergedBlocks,
  movableOf,
  stamped,
  unitsOf,
} from "./arrange-ops-units";
import { Point, rotatePoint } from "./scene-from-model";

export type { ArrangeElement, ArrangeOptions, BoundRef, ConnectorBindings, SelectedIds, Stamp } from "./arrange-ops-units";
export { RANDOM_STAMP } from "./arrange-ops-units";
export { DUPLICATE_OFFSET, deleteSelection, duplicateSelection } from "./arrange-ops-duplicate";
export type { Duplicated } from "./arrange-ops-duplicate";

/** Die Zeichenfläche: Ziel beim Ausrichten einer einzelnen Einheit. */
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

const SIZABLE: ReadonlySet<string> = new Set(["rectangle", "ellipse", "diamond", "image", "text"]);
const QUARTER = Math.PI / 2;

/**
 * Die Elemente, die die Auswahl bewegt, in Ebenenreihenfolge: gewählte
 * Elemente und alle freien Mitglieder gewählter Gruppen; Beschriftungen als
 * ihre Form; nie Gesperrtes, Gelöschtes, Fläche oder Hintergrundbild.
 */
export function arrangeUnits(elements: readonly ArrangeElement[], selectedIds: SelectedIds, groups?: SelectedIds): string[] {
  return movableOf(elements, unitsOf(elements, selectedIds, groups)).map((element) => element.id);
}

/** Einheiten mit mindestens einem beweglichen Mitglied. */
const movingUnits = <E extends ArrangeElement>(elements: readonly E[], selectedIds: SelectedIds, groups?: SelectedIds): Unit<E>[] =>
  unitsOf(elements, selectedIds, groups).filter((unit) => unit.movable.length > 0);

const unitBounds = <E extends ArrangeElement>(unit: Unit<E>): Bounds => commonBounds(unit.movable.map(boundsOf));

// ---------------------------------------------------------------- Ebenen

function movedBlocks<E>(blocks: Block<E>[], chosen: ReadonlySet<string>, move: LayerMove): Block<E>[] {
  const isChosen = (block: Block<E>): boolean => chosen.has(block.key);
  if (move === "front") return [...blocks.filter((block) => !isChosen(block)), ...blocks.filter(isChosen)];
  if (move === "back") return [...blocks.filter(isChosen), ...blocks.filter((block) => !isChosen(block))];
  const passes = (block: Block<E>): boolean => !isChosen(block) && block.visible;
  const order = [...blocks];
  if (move === "forward") {
    // Von oben nach unten: jede gewählte Einheit springt über die nächste sichtbare nicht gewählte.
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

/**
 * Schlüssel der Ebenen-Blöcke: gewählte Einheiten, sonst die äußerste Gruppe
 * (so springt man über eine fremde Gruppe als Ganzes). Gruppen, in denen
 * Gewähltes liegt (eine bearbeitete Gruppe), zerfallen in ihre Elemente.
 */
function layerKeys<E extends ArrangeElement>(units: readonly Unit<E>[]): (block: Block<E>) => string {
  const unitOf = new Map(units.flatMap((unit) => unit.members.map((member): [string, string] => [member.id, unit.key])));
  const around = new Set(units.flatMap((unit) => unit.members.flatMap((member) => member.groupIds ?? [])));
  return (block) => {
    const own = unitOf.get(block.key);
    if (own !== undefined) return own;
    const outer = block.members[0]?.groupIds?.at(-1);
    return outer !== undefined && !around.has(outer) ? `group:${outer}` : block.key;
  };
}

/** Ebene der Auswahl ändern; Gruppen bleiben zusammen, Fläche und Hintergrundbild ganz unten. */
export function reorderSelection<E extends ArrangeElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  move: LayerMove,
  { stamp = RANDOM_STAMP, groups }: ArrangeOptions = {},
): readonly E[] {
  const units = unitsOf(elements, selectedIds, groups);
  if (units.length === 0) return elements;
  const blocks = blocksOf(elements);
  const pinned = blocks.filter((block) => PINNED.has(block.key));
  const merged = mergedBlocks(
    blocks.filter((block) => !PINNED.has(block.key)),
    layerKeys(units),
  );
  const chosen = new Set(units.map((unit) => unit.key));
  const moved = movedBlocks(merged, chosen, move);
  const ordered = [...pinned, ...moved].flatMap((block) => block.members);
  if (ordered.every((element, index) => element === elements[index])) return elements;
  // Excalidraw vergibt die Ebenen-Indizes beim Einspielen neu (`syncInvalidIndices`).
  const bumped = new Set(moved.filter((block) => chosen.has(block.key)).flatMap((block) => block.members));
  return ordered.map((element) => (bumped.has(element) ? stamped(element, {}, stamp) : element));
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

/** Jedes bewegliche Mitglied einer Einheit um die Verschiebung seiner Einheit. */
const memberShifts = <E extends ArrangeElement>(units: readonly Unit<E>[], shiftOf: (unit: Unit<E>, index: number) => Point): Map<string, Point> =>
  new Map(
    units.flatMap((unit, index) => {
      const shift = shiftOf(unit, index);
      return unit.movable.map((member): [string, Point] => [member.id, shift]);
    }),
  );

/**
 * Ausrichten an der gemeinsamen Box der Auswahl (eine Gruppe mit der Box
 * ihrer Mitglieder); eine einzelne Einheit an der Zeichenfläche `frame`.
 */
export function alignSelection<E extends ArrangeElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  edge: AlignEdge,
  frame: Frame | undefined,
  options: ArrangeOptions = {},
): readonly E[] {
  const units = movingUnits(elements, selectedIds, options.groups);
  if (units.length === 0 || (units.length === 1 && frame === undefined)) return elements;
  const bounds = units.map(unitBounds);
  const target = units.length === 1 ? frameBounds(frame!) : commonBounds(bounds);
  return translateAll(elements, memberShifts(units, (_, index) => alignShift(bounds[index]!, target, edge)), options);
}

interface Span {
  index: number;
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

/** Ab drei Einheiten gleiche Abstände, waagerecht (`x`) oder senkrecht (`y`). */
export function distributeSelection<E extends ArrangeElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  axis: Axis,
  options: ArrangeOptions = {},
): readonly E[] {
  const units = movingUnits(elements, selectedIds, options.groups);
  if (units.length < 3) return elements;
  const spans = units
    .map((unit, index): Span => {
      const bounds = unitBounds(unit);
      const min = axis === "x" ? bounds.minX : bounds.minY;
      const size = (axis === "x" ? bounds.maxX : bounds.maxY) - min;
      return { index, min, size, mid: min + size / 2 };
    })
    .sort((a, b) => a.mid - b.mid);
  const starts = distributedStarts(spans);
  const delta = new Map(spans.map((span, order) => [span.index, starts[order]! - span.min]));
  const shifts = memberShifts(units, (_, index) => {
    const value = delta.get(index)!;
    return axis === "x" ? [value, 0] : [0, value];
  });
  return translateAll(elements, shifts, options);
}

// ---------------------------------------------------------------- Größe, Drehen

/** Einzelne Formen, Bilder und Texte; Gruppen und Linien ändern ihre Größe nicht. */
const sizableOf = <E extends ArrangeElement>(units: readonly Unit<E>[]): E[] =>
  units.filter((unit) => unit.groupId === undefined && SIZABLE.has(unit.members[0]!.type)).flatMap((unit) => unit.movable);

/**
 * Gleiche Breite oder Höhe für einzelne Formen, Bilder und Texte: alle
 * bekommen das Maß des größten gewählten Elements (die Reihenfolge des
 * Anklickens kennt Excalidraw nicht). Die linke obere Ecke bleibt. Gruppen
 * und Linien bleiben, wie sie sind: eine Gruppe zu strecken verzerrte ihre
 * Texte und Linien.
 */
export function matchSizeSelection<E extends ArrangeElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  dimension: Dimension,
  options: ArrangeOptions = {},
): readonly E[] {
  const sizable = sizableOf(movingUnits(elements, selectedIds, options.groups));
  if (sizable.length < 2) return elements;
  const size = Math.max(...sizable.map((element) => element[dimension]));
  const moves = new Map<string, Geometry>(
    sizable
      .filter((element) => Math.round(element[dimension] * 100) !== Math.round(size * 100))
      .map((element) => [element.id, { [dimension]: size }]),
  );
  return applyMoves(elements, moves, options);
}

/**
 * Um 90° im Uhrzeigersinn: ein Element um seine Mitte, eine Gruppe oder
 * mehrere Einheiten gemeinsam um die Mitte ihrer Box. Linien und Pfeile
 * drehen in ihre Punkte.
 */
export function rotateSelection<E extends ArrangeElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  options: ArrangeOptions = {},
): readonly E[] {
  const units = movingUnits(elements, selectedIds, options.groups);
  const movers = units.flatMap((unit) => unit.movable);
  if (movers.length === 0) return elements;
  const all = commonBounds(movers.map(boundsOf));
  const single = units.length === 1 && units[0]!.groupId === undefined;
  const pivot: Point = single ? centerOf(movers[0]!) : [(all.minX + all.maxX) / 2, (all.minY + all.maxY) / 2];
  const moves = new Map<string, Geometry>();
  for (const mover of movers) {
    if (isLinear(mover)) {
      moves.set(mover.id, linearGeometry(absolutePoints(mover).map((point) => rotatePoint(point, pivot, 90))));
      continue;
    }
    const center = centerOf(mover);
    const [cx, cy] = rotatePoint(center, pivot, 90);
    moves.set(mover.id, { x: mover.x + cx - center[0], y: mover.y + cy - center[1], angle: normalized(mover.angle + QUARTER) });
  }
  return applyMoves(elements, moves, options);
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
const PROBE = { nonce: () => 1, now: () => 0 };

/** Was zur Auswahl passt; die Leiste sperrt den Rest. */
export function arrangeAvailability(
  elements: readonly ArrangeElement[],
  selectedIds: SelectedIds,
  frame: Frame | undefined,
  groups?: SelectedIds,
): ArrangeAvailability {
  const units = movingUnits(elements, selectedIds, groups);
  const count = units.length;
  const layer = (move: LayerMove): boolean =>
    count > 0 && reorderSelection(elements, selectedIds, move, { stamp: PROBE, groups }) !== elements;
  return {
    front: layer("front"),
    forward: layer("forward"),
    backward: layer("backward"),
    back: layer("back"),
    align: count >= 2 || (count === 1 && frame !== undefined),
    distribute: count >= 3,
    size: sizableOf(units).length >= 2,
    rotate: count > 0,
    duplicate: count > 0,
    remove: count > 0,
  };
}

const resized = (before: ArrangeElement | undefined, after: ArrangeElement | undefined): boolean =>
  before !== undefined && after !== undefined && (before.width !== after.width || before.height !== after.height);

/**
 * Texte, die nach `after` neu umbrechen müssen: freier Text mit neuer
 * Breite oder Höhe und Beschriftungen von Formen mit neuer Größe. Excalidraw
 * bräche sie erst beim nächsten Laden um; die Leiste lässt sie vom Host
 * gleich neu umbrechen (`refreshTexts`).
 */
export function resizedTexts(before: readonly ArrangeElement[], after: readonly ArrangeElement[]): string[] {
  if (before === after) return [];
  const old = new Map(before.map((element) => [element.id, element]));
  const now = new Map(after.map((element) => [element.id, element]));
  return after
    .filter((element) => element.type === "text" && !element.isDeleted)
    .filter((element) =>
      element.containerId == null
        ? resized(old.get(element.id), element)
        : resized(old.get(element.containerId), now.get(element.containerId)),
    )
    .map((element) => element.id);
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
