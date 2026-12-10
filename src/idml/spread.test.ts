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

import { fixtureIdml } from "./fixture.testing";
import { readIdml } from "./package";
import { RawItem, walkSpread } from "./spread";

const items = (): RawItem[] => {
  const pkg = readIdml(fixtureIdml());
  return walkSpread(pkg.spreads[0]!, (layer) => layer === "L4" || layer === "L5");
};
const find = (self: string) => items().find((item) => item.self === self);

describe("walkSpread", () => {
  it("lässt Unsichtbares, ausgeblendete Layer und Folgerahmen weg", () => {
    expect(items().map((item) => item.self)).toEqual([
      "canvas", "img", "crop", "head", "sep", "out", "grouped", "line", "dot", "poly",
    ]);
  });

  it("vererbt den Layer der Gruppe und verkettet die Matrizen", () => {
    const grouped = find("grouped");
    expect(grouped).toMatchObject({ kind: "text", layer: "L3", story: "st6" });
    expect(grouped?.kind === "text" && grouped.frame).toMatchObject({ cx: 150, cy: 110, w: 100, h: 20 });
  });

  it("liest Drehung und vertikale Ausrichtung", () => {
    const sep = find("sep");
    expect(sep?.kind).toBe("text");
    if (sep?.kind !== "text") return;
    expect(sep.frame.rotation).toBeCloseTo(-26, 1);
    expect(sep.vAlign).toBe("middle");
    expect(find("head")).toMatchObject({ vAlign: "top" });
  });

  it("erkennt Bildrahmen, Dateinamen und Beschnitt", () => {
    expect(find("img")).toMatchObject({ kind: "image", fileName: "eMob Laden.ai", cropped: false });
    expect(find("img")).toMatchObject({ frame: { cx: -300, cy: -100, w: 200, h: 100 } });
    expect(find("crop")).toMatchObject({ kind: "image", fileName: "Legende.png", cropped: true });
  });

  it("liest Formen mit Farbfeld-Referenzen", () => {
    expect(find("canvas")).toMatchObject({ kind: "shape", tag: "Rectangle", fill: "Color/MAN-Anthrazit" });
    expect(find("canvas")).not.toHaveProperty("stroke");
    expect(find("dot")).toMatchObject({ kind: "shape", tag: "Oval", fill: "Color/Custom", frame: { cx: 325, cy: 125, w: 50, h: 50 } });
    expect(find("poly")).toMatchObject({ kind: "shape", tag: "Polygon", stroke: "Color/Black", strokeWidth: 1 });
  });

  it("liest Linien mit Pfeilenden", () => {
    expect(find("line")).toEqual({
      kind: "line",
      self: "line",
      layer: "L3",
      points: [[-300, 100], [-100, 100]],
      stroke: "Color/Black",
      strokeWidth: 2,
      startArrow: false,
      endArrow: true,
    });
  });
});
