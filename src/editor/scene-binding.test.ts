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

import {
  BindTarget,
  distanceTo,
  fixedPointBindingOf,
  fixedPointOf,
  focusOf,
  gapOf,
  outlinePointToward,
  pointBindingOf,
} from "./scene-binding";

const target = (overrides: Partial<BindTarget> = {}): BindTarget => ({
  type: "rectangle",
  x: 0,
  y: 0,
  width: 100,
  height: 50,
  angle: 0,
  ...overrides,
});

describe("focusOf (wie Excalidraws determineFocusDistance)", () => {
  it("ist 0, wenn der Pfeil auf die Mitte zielt", () => {
    expect(focusOf(target(), [-100, 25], [-5, 25])).toBe(0);
    expect(focusOf(target({ type: "ellipse" }), [50, 200], [50, 55])).toBe(0);
    expect(focusOf(target({ type: "diamond" }), [-100, 25], [-5, 25])).toBe(0);
  });

  it("ist 1, wenn der Pfeil die Ecke streift, und trägt die Seite als Vorzeichen", () => {
    expect(focusOf(target(), [-100, 0], [-5, 0])).toBe(1);
    expect(focusOf(target(), [-100, 50], [-5, 50])).toBe(-1);
  });

  it("liegt dazwischen, wenn der Pfeil neben die Mitte zielt", () => {
    const focus = focusOf(target(), [-100, 10], [-5, 10]);
    expect(focus).toBeGreaterThan(0);
    expect(focus).toBeLessThan(1);
  });

  it("ist 0 ohne Richtung", () => {
    expect(focusOf(target(), [-5, 10], [-5, 10])).toBe(0);
  });
});

describe("distanceTo und gapOf", () => {
  it("misst den Abstand zum Umriss je Form", () => {
    expect(distanceTo(target(), [-5, 25])).toBeCloseTo(5);
    expect(distanceTo(target(), [10, 25])).toBeCloseTo(10);
    expect(distanceTo(target({ type: "ellipse" }), [-5, 25])).toBeCloseTo(5, 3);
    expect(distanceTo(target({ type: "diamond", height: 100 }), [-5, 50])).toBeCloseTo(5);
  });

  it("dreht den Punkt in die Form zurück", () => {
    expect(distanceTo(target({ angle: Math.PI / 2 }), [50, -30])).toBeCloseTo(5);
  });

  it("hält wie Excalidraw mindestens 1 px und nimmt zu große Abstände als 14 px", () => {
    expect(gapOf(target(), [0, 25])).toBe(1);
    expect(gapOf(target(), [-5, 25])).toBe(5);
    expect(gapOf(target(), [-100, 25])).toBe(14);
  });
});

describe("fixedPointOf (rechtwinklige Pfeile)", () => {
  it("liest den Punkt relativ zur ungedrehten Box, 0,5 wie Excalidraw als 0,5001", () => {
    expect(fixedPointOf(target(), [105, 25])).toEqual([1.05, 0.5001]);
    expect(fixedPointOf(target({ angle: Math.PI / 2 }), [50, -30])).toEqual([-0.05, 0.5001]);
  });

  it("übersteht eine Box ohne Ausdehnung", () => {
    expect(fixedPointOf(target({ width: 0 }), [0, 10])).toEqual([0.5001, 0.2]);
  });
});

describe("Bindungen", () => {
  it("baut eine Punktbindung mit Fokus und Abstand", () => {
    expect(pointBindingOf("box", target(), [-5, 25], [-100, 25])).toEqual({ elementId: "box", focus: 0, gap: 5 });
  });

  it("baut eine feste Bindung für rechtwinklige Pfeile wie Excalidraw (Fokus und Abstand 0)", () => {
    expect(fixedPointBindingOf("box", target(), [105, 25])).toEqual({
      elementId: "box",
      focus: 0,
      gap: 0,
      fixedPoint: [1.05, 0.5001],
    });
  });
});

describe("outlinePointToward", () => {
  it("findet den Punkt auf dem Umriss in Richtung des Ziels, um den Abstand davor", () => {
    expect(outlinePointToward(target(), [300, 25], 5)).toEqual([105, 25]);
    expect(outlinePointToward(target({ type: "ellipse" }), [50, 300], 5)).toEqual([50, 55]);
    expect(outlinePointToward(target({ type: "diamond", height: 100 }), [300, 50], 5)).toEqual([105, 50]);
  });

  it("beachtet die Drehung", () => {
    const [x, y] = outlinePointToward(target({ angle: Math.PI / 2 }), [50, -300], 5);
    expect(x).toBeCloseTo(50);
    expect(y).toBeCloseTo(-30);
  });

  it("geht ohne Richtung nach rechts", () => {
    expect(outlinePointToward(target(), [50, 25], 5)).toEqual([105, 25]);
  });
});
