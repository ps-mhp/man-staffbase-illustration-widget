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

import { ICONS } from "@shared/icons/catalog";
import { iconSvg } from "@shared/icons/icon-drawings";

import { drawingFromSvg, iconContentFor } from "./icon-drawing";

const count = (text: string, part: string): number => text.split(part).length - 1;

describe("iconContentFor", () => {
  it("kopiert Zeichnung und viewBox aus der Bibliothek ins Modell", () => {
    expect(iconContentFor("shape/kasten", "#303C49")).toEqual({
      type: "icon",
      icon: "shape/kasten",
      color: "#303C49",
      viewBox: "0 0 16 16",
      paths: [{ d: "M0 0H16V16H0Z" }],
    });
  });

  it("kennt keine unbekannten IDs", () => {
    expect(iconContentFor("craft/gibtsnicht", "#000000")).toBeNull();
  });

  it("liest jedes Icon der Bibliothek vollständig", () => {
    for (const icon of ICONS) {
      const svg = iconSvg(icon.id, "#000")!;
      const content = iconContentFor(icon.id, "#000");
      expect(content).not.toBeNull();
      expect(content!.paths).toHaveLength(count(svg, "<path"));
      expect(content!.paths.filter((path) => path.evenOdd)).toHaveLength(count(svg, 'fill-rule="evenodd"'));
    }
  });

  it("rechnet eine Skalierung der Gruppe in die viewBox ein", () => {
    expect(iconContentFor("brand/mercedes-benz", "#000")?.viewBox).toBe("0 0 1000 1000");
  });
});

describe("drawingFromSvg", () => {
  it("lehnt Zeichnungen mit unbekannten Teilen ab", () => {
    expect(drawingFromSvg('<svg viewBox="0 0 16 16"><circle r="8"/></svg>')).toBeNull();
    expect(drawingFromSvg('<svg viewBox="0 0 16 16"><g transform="rotate(4)"><path d="M0 0"/></g></svg>')).toBeNull();
    expect(drawingFromSvg('<svg><path d="M0 0"/></svg>')).toBeNull();
    expect(drawingFromSvg('<svg viewBox="0 0 16 16"><path d="M0 0" onclick="x"/></svg>')).toBeNull();
    expect(drawingFromSvg('<svg viewBox="0 0 16 16"><path fill-rule="evenodd" d="M0 0"/><path d="M1 1"/></svg>')).toEqual({
      viewBox: "0 0 16 16",
      paths: [{ d: "M0 0", evenOdd: true }, { d: "M1 1" }],
    });
  });
});
