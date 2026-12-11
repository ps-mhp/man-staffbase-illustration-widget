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

import { round2 } from "../model/round";

export type Vec = [number, number];

/**
 * Pfeilspitze als Dreieck (Punkte für `<polygon points>`): Spitze in `tip`,
 * Grundlinie `size` davor, quer zur Richtung `from` → `tip`, ebenso breit.
 * Eigene Polygone statt `marker`, weil Marker in `foreignObject`-Nachbarschaft
 * und beim Skalieren je Browser verschieden dick werden.
 */
export function arrowHead(tip: Vec, from: Vec, size: number): string {
  const dx = tip[0] - from[0];
  const dy = tip[1] - from[1];
  const length = Math.hypot(dx, dy);
  const [ux, uy] = length === 0 ? [1, 0] : [dx / length, dy / length];
  const baseX = tip[0] - ux * size;
  const baseY = tip[1] - uy * size;
  const offX = (-uy * size) / 2;
  const offY = (ux * size) / 2;
  const points: Vec[] = [tip, [baseX + offX, baseY + offY], [baseX - offX, baseY - offY]];
  return points.map(([x, y]) => `${round2(x) + 0},${round2(y) + 0}`).join(" ");
}

/** Excalidraws Eckenradius rechtwinkliger Pfeile (`generateElbowArrowShape(points, 16)`). */
export const ELBOW_RADIUS = 16;

const formatPoint = ([x, y]: Vec): string => `${round2(x) + 0} ${round2(y) + 0}`;

/** `point` um `distance` in Richtung `toward` verschoben. */
function toward(point: Vec, target: Vec, distance: number): Vec {
  const length = Math.hypot(target[0] - point[0], target[1] - point[1]);
  if (length === 0) return point;
  const ratio = distance / length;
  return [point[0] + (target[0] - point[0]) * ratio, point[1] + (target[1] - point[1]) * ratio];
}

/**
 * Pfad (`<path d>`) eines rechtwinkligen Verbinders, wie Excalidraw ihn
 * zeichnet: gerade Strecken, jede Ecke als Viertelbogen (quadratische
 * Bézierkurve) mit höchstens `radius`, an kurzen Strecken höchstens deren
 * halber Länge.
 */
export function elbowPath(points: readonly Vec[], radius: number = ELBOW_RADIUS): string {
  const [first] = points;
  if (first === undefined) return "";
  const parts = [`M${formatPoint(first)}`];
  let at = first;
  for (let index = 1; index < points.length - 1; index++) {
    const previous = points[index - 1]!;
    const corner = points[index]!;
    const next = points[index + 1]!;
    const size = Math.min(
      radius,
      Math.hypot(corner[0] - previous[0], corner[1] - previous[1]) / 2,
      Math.hypot(next[0] - corner[0], next[1] - corner[1]) / 2,
    );
    const before = toward(corner, previous, size);
    const after = toward(corner, next, size);
    if (formatPoint(before) !== formatPoint(at)) parts.push(`L${formatPoint(before)}`);
    parts.push(`Q${formatPoint(corner)} ${formatPoint(after)}`);
    at = after;
  }
  const last = points.at(-1)!;
  if (points.length > 1) parts.push(`L${formatPoint(last)}`);
  return parts.join(" ");
}
