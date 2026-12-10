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
