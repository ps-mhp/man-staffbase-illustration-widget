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
 * Geometrie des Anordnens: sichtbare Boxen (auch gedreht), Linien als
 * Punkte, und wie Beschriftungen und angedockte Verbinder geänderten
 * Formen folgen. Excalidraw täte das nur beim Ziehen; `restoreElements`
 * repariert nur die Verweise, nicht die Punkte. Rechtwinklige Pfeile, deren
 * Strecken dabei schief würden, führt `applyMoves` neu (`repairedElbow`).
 */

import { round2 } from "../model/round";
import { ArrangeElement, ArrangeOptions, ConnectorBindings, RANDOM_STAMP, isLinear, stamped } from "./arrange-ops-units";
import { repairedElbow } from "./connect-ops";
import { Point, rotatePoint } from "./scene-from-model";

const FULL = Math.PI * 2;
const degrees = (radians: number): number => (radians * 180) / Math.PI;

export interface Bounds {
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
export interface Geometry {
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
export function centerOf(element: ArrangeElement): Point {
  if (!isLinear(element)) return middle(boxOf(element));
  const local = element.points ?? [[0, 0]];
  const xs = local.map((point) => point[0]);
  const ys = local.map((point) => point[1]);
  return [element.x + (Math.min(...xs) + Math.max(...xs)) / 2, element.y + (Math.min(...ys) + Math.max(...ys)) / 2];
}

export function absolutePoints(element: ArrangeElement): Point[] {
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
export function boundsOf(element: ArrangeElement): Bounds {
  if (isLinear(element)) return boundsOfPoints(absolutePoints(element));
  const { x, y, width, height, angle } = element;
  const center = centerOf(element);
  const corners: Point[] = [[x, y], [x + width, y], [x + width, y + height], [x, y + height]];
  return boundsOfPoints(corners.map((corner) => rotatePoint(corner, center, degrees(angle))));
}

export const commonBounds = (all: readonly Bounds[]): Bounds => ({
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
export function linearGeometry(points: readonly Point[]): Geometry {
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

export const normalized = (angle: number): number => {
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

/**
 * Rechtwinklige Pfeile unter den geänderten Elementen, deren Strecken nicht
 * mehr waagerecht oder senkrecht sind (etwa weil nur ein angedocktes Ende
 * gewandert ist): neu geführt zwischen denselben Enden, an den Formen in
 * ihrer neuen Lage. So bleibt der Undo-Schritt der Leiste der einzige.
 */
function rerouted<E extends ArrangeElement>(elements: readonly E[], all: ReadonlyMap<string, Geometry>): Map<string, Geometry> {
  const placed = elements.map((element) => {
    const geometry = all.get(element.id);
    return geometry === undefined ? element : { ...element, ...rounded(geometry) };
  });
  const routes = new Map<string, Geometry>();
  for (const element of placed) {
    if (!all.has(element.id) || element.isDeleted || element.type !== "arrow" || element.elbowed !== true) continue;
    const route = repairedElbow(element, placed);
    if (route !== undefined) routes.set(element.id, route);
  }
  return routes;
}

/** Setzt `moves` samt Folgen und zählt die geänderten Elemente hoch. */
export function applyMoves<E extends ArrangeElement>(
  elements: readonly E[],
  moves: ReadonlyMap<string, Geometry>,
  { stamp = RANDOM_STAMP, bindings }: ArrangeOptions,
): readonly E[] {
  if (moves.size === 0) return elements;
  const all = new Map([...followers(elements, moves, bindings), ...moves]);
  const routes = rerouted(elements, all);
  return elements.map((element) => {
    const geometry = all.get(element.id);
    return geometry === undefined ? element : stamped(element, { ...rounded(geometry), ...routes.get(element.id) }, stamp);
  });
}

const moved = (dx: number, dy: number): boolean => round2(dx) !== 0 || round2(dy) !== 0;

export function translateAll<E extends ArrangeElement>(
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
