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

/** IDML-Matrix `a b c d e f`: x' = a·x + c·y + e, y' = b·x + d·y + f */
export type Matrix = readonly [number, number, number, number, number, number];
export type Point = readonly [number, number];

export interface Frame {
  cx: number;
  cy: number;
  w: number;
  h: number;
  /** Grad; negativ = gegen den Uhrzeigersinn (y zeigt nach unten) */
  rotation: number;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

export function parseMatrix(value: string | null | undefined): Matrix {
  if (value === null || value === undefined) return IDENTITY;
  const n = value.trim().split(/\s+/).map(Number);
  if (n.length !== 6 || !n.every(Number.isFinite)) return IDENTITY;
  return [n[0], n[1], n[2], n[3], n[4], n[5]];
}

/** Verkettung: erst `child`, dann `parent`. */
export function multiply(parent: Matrix, child: Matrix): Matrix {
  const [pa, pb, pc, pd, pe, pf] = parent;
  const [ca, cb, cc, cd, ce, cf] = child;
  return [
    pa * ca + pc * cb,
    pb * ca + pd * cb,
    pa * cc + pc * cd,
    pb * cc + pd * cd,
    pa * ce + pc * cf + pe,
    pb * ce + pd * cf + pf,
  ];
}

export function apply(m: Matrix, [x, y]: Point): Point {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

export function boundsOf(points: readonly Point[]): Box {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

/**
 * Rahmen eines Objekts aus seinen lokalen Ankerpunkten: Die lokale Box wird
 * transformiert; Scherung kommt in InDesign-Infografiken nicht vor und wird ignoriert.
 */
export function frameOf(local: readonly Point[], m: Matrix): Frame {
  const box = boundsOf(local);
  const [cx, cy] = apply(m, [box.x + box.w / 2, box.y + box.h / 2]);
  return {
    cx,
    cy,
    w: box.w * Math.hypot(m[0], m[1]),
    h: box.h * Math.hypot(m[2], m[3]),
    rotation: (Math.atan2(m[1], m[0]) * 180) / Math.PI,
  };
}
