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

import { apply, boundsOf, frameOf, IDENTITY, multiply, parseMatrix } from "./matrix";

describe("Matrizen", () => {
  it("liest ItemTransform und fällt sonst auf die Identität zurück", () => {
    expect(parseMatrix("1 0 0 1 -283.39 -153.02")).toEqual([1, 0, 0, 1, -283.39, -153.02]);
    expect(parseMatrix(null)).toBe(IDENTITY);
    expect(parseMatrix("1 0 0")).toBe(IDENTITY);
    expect(parseMatrix("a b c d e f")).toBe(IDENTITY);
  });

  it("wendet erst das Kind, dann den Elternteil an", () => {
    const translate = parseMatrix("1 0 0 1 10 0");
    const scale = parseMatrix("2 0 0 2 0 0");
    expect(apply(multiply(translate, scale), [1, 1])).toEqual([12, 2]);
    expect(apply(multiply(scale, translate), [1, 1])).toEqual([22, 2]);
  });
});

describe("frameOf", () => {
  const square: [number, number][] = [[-50, -10], [-50, 10], [50, 10], [50, -10]];

  it("liefert Mittelpunkt, Größe und Drehung", () => {
    const frame = frameOf(square, parseMatrix("0.8988 -0.4384 0.4384 0.8988 100 50"));
    expect(frame.cx).toBeCloseTo(100);
    expect(frame.cy).toBeCloseTo(50);
    expect(frame.w).toBeCloseTo(100, 1);
    expect(frame.h).toBeCloseTo(20, 1);
    expect(frame.rotation).toBeCloseTo(-26, 1);
  });

  it("skaliert die Größe mit", () => {
    const frame = frameOf([[0, 0], [100, 50]], parseMatrix("2 0 0 2 0 0"));
    expect(frame).toEqual({ cx: 100, cy: 50, w: 200, h: 100, rotation: 0 });
  });
});

describe("boundsOf", () => {
  it("umschließt alle Punkte", () => {
    expect(boundsOf([[3, 4], [-1, 10], [5, 0]])).toEqual({ x: -1, y: 0, w: 6, h: 10 });
  });
});
