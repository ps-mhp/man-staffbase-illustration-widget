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
 * Geometrie angedockter Verbinder, rein und ohne Laufzeit-Import aus
 * Excalidraw. Das Modell speichert an einem Verbinder nur, an welcher Form
 * er hängt (`startBinding`/`endBinding`); Excalidraw braucht dazu, wie er
 * auf die Form zielt. Diese Werte entstehen hier aus den Punkten, so wie
 * Excalidraw 0.18.1 sie beim Andocken rechnet:
 * - gerade Pfeile: `focus` (`determineFocusDistance`) und `gap`
 *   (`calculateFocusAndGap`, `normalizePointBinding`). Mit `focus: 0,
 *   gap: 0` zöge Excalidraw das Ende beim Verschieben der Form in deren Mitte.
 * - rechtwinklige Pfeile: `fixedPoint` (`calculateFixedPointForElbowArrowBinding`),
 *   der Punkt relativ zur ungedrehten Box der Form.
 */

import { round2, round4 } from "../model/round";

export type Point = [number, number];

/** Die Felder eines Excalidraw-Elements, an das ein Verbinder andockt. */
export interface BindTarget {
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Radiant, im Uhrzeigersinn um die Mitte. */
  angle: number;
}

/** Excalidraws `PointBinding`. */
export interface PointBinding {
  elementId: string;
  focus: number;
  gap: number;
}

/** Excalidraws `FixedPointBinding` für rechtwinklige Pfeile. */
export interface FixedPointBinding extends PointBinding {
  fixedPoint: Point;
}

/** `FIXED_BINDING_DISTANCE`: so weit liegt das Ende eines rechtwinkligen Pfeils vor der Form. */
export const FIXED_BINDING_DISTANCE = 5;
/** `BINDING_HIGHLIGHT_THICKNESS + BINDING_HIGHLIGHT_OFFSET`: Abstand, wenn der gemessene zu groß ist. */
const FALLBACK_GAP = 14;
/** `PRECISION` in Excalidraws Geometrie. */
const PRECISION = 10e-5;

const centerOf = (target: BindTarget): Point => [target.x + target.width / 2, target.y + target.height / 2];

function rotate([x, y]: Point, [cx, cy]: Point, angle: number): Point {
  if (angle === 0) return [x, y];
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [(x - cx) * cos - (y - cy) * sin + cx, (x - cx) * sin + (y - cy) * cos + cy];
}

const minus = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
const cross = (a: Point, b: Point): number => a[0] * b[1] - b[0] * a[1];
const distance = (a: Point, b: Point): number => Math.hypot(b[0] - a[0], b[1] - a[1]);
const distanceSq = (a: Point, b: Point): number => (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2;
const isDiamond = (target: BindTarget): boolean => target.type === "diamond";

function normalize([x, y]: Point): Point {
  const length = Math.hypot(x, y);
  return length === 0 ? [0, 0] : [x / length, y / length];
}

/** Ohne negative Null, auf vier Stellen. */
const tidy = (value: number): number => round4(value) + 0;

type Segment = [Point, Point];

function distanceToSegment(point: Point, [[x1, y1], [x2, y2]]: Segment): number {
  const c = x2 - x1;
  const d = y2 - y1;
  const lengthSq = c * c + d * d;
  const param = lengthSq === 0 ? -1 : ((point[0] - x1) * c + (point[1] - y1) * d) / lengthSq;
  const nearest: Point = param < 0 ? [x1, y1] : param > 1 ? [x2, y2] : [x1 + param * c, y1 + param * d];
  return distance(point, nearest);
}

/** Excalidraws `lineSegmentIntersectionPoints`: Schnittpunkt zweier Strecken oder `undefined`. */
function intersection(a: Segment, b: Segment): Point | undefined {
  const a1 = a[1][1] - a[0][1];
  const b1 = a[0][0] - a[1][0];
  const a2 = b[1][1] - b[0][1];
  const b2 = b[0][0] - b[1][0];
  const determinant = a1 * b2 - a2 * b1;
  if (determinant === 0) return undefined;
  const c1 = a1 * a[0][0] + b1 * a[0][1];
  const c2 = a2 * b[0][0] + b2 * b[0][1];
  const point: Point = [(c1 * b2 - c2 * b1) / determinant, (a1 * c2 - a2 * c1) / determinant];
  return distanceToSegment(point, a) < PRECISION && distanceToSegment(point, b) < PRECISION ? point : undefined;
}

/** Hilfsachsen und Schnittlinien von `determineFocusDistance`. */
function focusLines(target: BindTarget): { axes: [Segment, Segment]; interceptees: [Segment, Segment] } {
  const { x, y, width: w, height: h } = target;
  if (isDiamond(target)) {
    return {
      axes: [
        [[x + w / 2, y], [x + w / 2, y + h]],
        [[x, y + h / 2], [x + w, y + h / 2]],
      ],
      interceptees: [
        [[x + w / 2, y - h], [x + w / 2, y + h * 2]],
        [[x - w, y + h / 2], [x + w * 2, y + h / 2]],
      ],
    };
  }
  return {
    axes: [
      [[x, y], [x + w, y + h]],
      [[x + w, y], [x, y + h]],
    ],
    interceptees: [
      [[x - w, y - h], [x + w * 2, y + h * 2]],
      [[x + w * 2, y - h], [x - w, y + h * 2]],
    ],
  };
}

/**
 * Wie weit ein Verbinder von `adjacent` über das Ende `edge` an der Mitte
 * der Form vorbeizielt: 0 durch die Mitte, ±1 an eine Ecke, Vorzeichen je
 * Seite. Treu nach Excalidraws `determineFocusDistance` (auch dort, wo es
 * ungedrehte und gedrehte Punkte mischt), damit Excalidraw das Ende beim
 * Verschieben der Form an derselben Stelle hält.
 */
export function focusOf(target: BindTarget, adjacent: Point, edge: Point): number {
  if (adjacent[0] === edge[0] && adjacent[1] === edge[1]) return 0;
  const center = centerOf(target);
  const rotatedA = rotate(adjacent, center, -target.angle);
  const rotatedB = rotate(edge, center, -target.angle);
  const sign = -Math.sign(cross(minus(rotatedB, adjacent), minus(rotatedB, center)));
  const [dx, dy] = normalize(minus(rotatedB, rotatedA));
  const reach = Math.max(target.width * 2, target.height * 2);
  const interceptor: Segment = [rotatedB, [rotatedB[0] + dx * reach, rotatedB[1] + dy * reach]];
  const { axes, interceptees } = focusLines(target);
  const diagonal = Math.sqrt(target.width ** 2 + target.height ** 2) / 2;
  const ratios = interceptees
    .map((line) => intersection(interceptor, line))
    .filter((point): point is Point => point !== undefined)
    .sort((a, b) => distanceSq(a, edge) - distanceSq(b, edge))
    .map((point, index) => {
      const axis = axes[index]!;
      return (sign * distance(center, point)) / (isDiamond(target) ? distance(axis[0], axis[1]) / 2 : diagonal);
    })
    .sort((a, b) => Math.abs(a) - Math.abs(b));
  return tidy(ratios[0] ?? 0);
}

/** Excalidraws `ellipseDistanceFromPoint` (drei Näherungsschritte). */
function ellipseDistance(point: Point, center: Point, a: number, b: number): number {
  const tx0 = point[0] - center[0];
  const ty0 = point[1] - center[1];
  const px = Math.abs(tx0);
  const py = Math.abs(ty0);
  let tx = 0.707;
  let ty = 0.707;
  for (let step = 0; step < 3; step++) {
    const ex = ((a * a - b * b) * tx ** 3) / a;
    const ey = ((b * b - a * a) * ty ** 3) / b;
    const r = Math.hypot(b * ty - ey, a * tx - ex);
    const q = Math.hypot(py - ey, px - ex);
    tx = Math.min(1, Math.max(0, (((px - ex) * r) / q + ex) / a));
    ty = Math.min(1, Math.max(0, (((py - ey) * r) / q + ey) / b));
    const length = Math.hypot(ty, tx);
    tx /= length;
    ty /= length;
  }
  return distance([tx0, ty0], [a * tx * Math.sign(tx0), b * ty * Math.sign(ty0)]);
}

/**
 * Abstand von `point` zum Umriss der Form (auch von innen), wie Excalidraws
 * `distanceToBindableElement`. Runde Ecken eines Rechtecks zählen als
 * eckig; der Unterschied bleibt unter wenigen Pixeln.
 */
export function distanceTo(target: BindTarget, point: Point): number {
  const center = centerOf(target);
  const local = rotate(point, center, -target.angle);
  const { x, y, width: w, height: h } = target;
  if (target.type === "ellipse") return ellipseDistance(local, center, w / 2, h / 2);
  const corners: Point[] = isDiamond(target)
    ? [[x + w / 2, y], [x + w, y + h / 2], [x + w / 2, y + h], [x, y + h / 2]]
    : [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  return Math.min(...corners.map((corner, index) => distanceToSegment(local, [corner, corners[(index + 1) % 4]!])));
}

/** `maxBindingGap` bei 100 % Zoom. */
function maxGap(target: BindTarget): number {
  const ratio = isDiamond(target) ? 1 / Math.sqrt(2) : 1;
  return Math.max(16, Math.min(0.25 * ratio * Math.min(target.width, target.height), 32), FALLBACK_GAP);
}

/** Abstand des Endes zur Form wie beim Andocken in Excalidraw: mindestens 1, zu große als 14. */
export function gapOf(target: BindTarget, edge: Point): number {
  const gap = Math.max(1, distanceTo(target, edge));
  return tidy(gap > maxGap(target) ? FALLBACK_GAP : gap);
}

/** Excalidraws `normalizeFixedPoint`: genau mittig wird 0,5001. */
const normalizeRatio = (ratio: number): number => (Math.abs(ratio - 0.5) < 1e-4 ? 0.5001 : ratio);

const ratioOf = (value: number, start: number, size: number): number => (size === 0 ? 0.5 : round4((value - start) / size));

/** Der Punkt relativ zur ungedrehten Box der Form, wie Excalidraws `fixedPoint`. */
export function fixedPointOf(target: BindTarget, point: Point): Point {
  const [x, y] = rotate(point, centerOf(target), -target.angle);
  return [
    normalizeRatio(ratioOf(x, target.x, target.width)) + 0,
    normalizeRatio(ratioOf(y, target.y, target.height)) + 0,
  ];
}

/** Bindung eines geraden Verbinders; `adjacent` ist der Nachbarpunkt des Endes `edge`. */
export function pointBindingOf(elementId: string, target: BindTarget, edge: Point, adjacent: Point): PointBinding {
  return { elementId, focus: focusOf(target, adjacent, edge), gap: gapOf(target, edge) };
}

/** Bindung eines rechtwinkligen Pfeils; Fokus und Abstand sind dort wie in Excalidraw 0. */
export function fixedPointBindingOf(elementId: string, target: BindTarget, edge: Point): FixedPointBinding {
  return { elementId, focus: 0, gap: 0, fixedPoint: fixedPointOf(target, edge) };
}

/** Abstand von der Mitte bis zum Umriss in Richtung `[dx, dy]` (Einheitsvektor, ungedreht). */
function reachToOutline(target: BindTarget, [dx, dy]: Point): number {
  const hw = target.width / 2;
  const hh = target.height / 2;
  if (target.type === "ellipse") return 1 / Math.sqrt((dx / hw) ** 2 + (dy / hh) ** 2);
  if (isDiamond(target)) return 1 / (Math.abs(dx) / hw + Math.abs(dy) / hh);
  return Math.min(dx === 0 ? Infinity : hw / Math.abs(dx), dy === 0 ? Infinity : hh / Math.abs(dy));
}

/**
 * Der Punkt `gap` vor dem Umriss der Form auf dem Strahl von ihrer Mitte
 * nach `toward`; ohne Richtung rechts von der Mitte.
 */
export function outlinePointToward(target: BindTarget, toward: Point, gap: number): Point {
  const center = centerOf(target);
  const local = normalize(minus(rotate(toward, center, -target.angle), center));
  const direction: Point = local[0] === 0 && local[1] === 0 ? [1, 0] : local;
  const reach = reachToOutline(target, direction) + gap;
  const point = rotate([center[0] + direction[0] * reach, center[1] + direction[1] * reach], center, target.angle);
  return [round2(point[0]) + 0, round2(point[1]) + 0];
}
