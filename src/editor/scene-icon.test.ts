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

import { IconContent } from "../model/types";
import {
  ICON_CUSTOM_DATA_KEY,
  iconCustomData,
  iconFileFixes,
  iconFileOf,
  iconSvgMarkup,
  readIconDrawing,
} from "./scene-icon";

const STAR: IconContent = {
  type: "icon",
  icon: "shape/stern",
  color: "#303C49",
  viewBox: "0 0 16 8",
  paths: [{ d: "M0 0H16V8H0Z" }, { d: "M1 1H2V2Z", evenOdd: true }],
};

const decoded = (dataUrl: string): string => atob(dataUrl.slice(dataUrl.indexOf(",") + 1));

describe("iconSvgMarkup", () => {
  it("zeichnet die gespeicherten Pfade in der Farbe, mit Maßen nach der viewBox", () => {
    expect(iconSvgMarkup(STAR, "#303C49")).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 8" width="256" height="128" fill="#303C49">' +
        '<path d="M0 0H16V8H0Z"/><path d="M1 1H2V2Z" fill-rule="evenodd"/></svg>',
    );
  });

  it("kodiert auch Zeichen außerhalb von Latin-1", () => {
    const file = iconFileOf({ viewBox: "0 0 1 1", paths: [{ d: "M0 0 ✓" }] }, "#000");
    const utf8 = Array.from(decoded(file.url), (char) => `%${char.charCodeAt(0).toString(16).padStart(2, "0")}`).join("");
    expect(decodeURIComponent(utf8)).toContain("M0 0 ✓");
  });

  it("maskiert Werte, die aus eingefügten Elementen stammen können", () => {
    const markup = iconSvgMarkup({ viewBox: '0 0 1 1"', paths: [{ d: 'M0 0"/><script>x</script>' }] }, '"red&');
    expect(markup).not.toContain("<script>");
    expect(markup).toContain('fill="&quot;red&amp;"');
    expect(markup).toContain('d="M0 0&quot;/&gt;&lt;script&gt;x&lt;/script&gt;"');
  });
});

describe("iconFileOf", () => {
  it("legt die Zeichnung als SVG-dataURL mit fester ID je Zeichnung und Farbe ab", () => {
    const file = iconFileOf(STAR, STAR.color);
    expect(file.mimeType).toBe("image/svg+xml");
    expect(file.url.startsWith("data:image/svg+xml;base64,")).toBe(true);
    expect(decoded(file.url)).toBe(iconSvgMarkup(STAR, STAR.color));
    expect(file.fileId).toMatch(/^icon-[0-9a-z]+$/);
    expect(iconFileOf(STAR, STAR.color).fileId).toBe(file.fileId);
    expect(iconFileOf(STAR, "#E40045").fileId).not.toBe(file.fileId);
    expect(iconFileOf({ ...STAR, paths: [{ d: "M0 0" }] }, STAR.color).fileId).not.toBe(file.fileId);
  });
});

describe("readIconDrawing", () => {
  it("liest die Kennung aus customData zurück", () => {
    expect(readIconDrawing(iconCustomData(STAR))).toEqual({ icon: STAR.icon, viewBox: STAR.viewBox, paths: STAR.paths });
  });

  it.each([
    undefined,
    null,
    "icon",
    {},
    { paragraphs: [] },
    { [ICON_CUSTOM_DATA_KEY]: { icon: "shape/stern", viewBox: "0 0 16 16" } },
    { [ICON_CUSTOM_DATA_KEY]: { icon: "shape/stern", viewBox: "0 0 16 16", paths: "M0 0" } },
    { [ICON_CUSTOM_DATA_KEY]: { icon: "shape/stern", viewBox: "0 0 16 16", paths: [{ d: 1 }] } },
    { [ICON_CUSTOM_DATA_KEY]: { icon: 3, viewBox: "0 0 16 16", paths: [{ d: "M0 0" }] } },
    { [ICON_CUSTOM_DATA_KEY]: { icon: "shape/stern", viewBox: "0 0 16 16", paths: [] } },
  ])("erkennt %p nicht als Icon", (customData) => {
    expect(readIconDrawing(customData)).toBeUndefined();
  });

  it("übernimmt nur die bekannten Felder", () => {
    const drawing = readIconDrawing({
      [ICON_CUSTOM_DATA_KEY]: { icon: "a", viewBox: "0 0 1 1", paths: [{ d: "M0 0", evenOdd: false, onclick: "x" }], extra: 1 },
    });
    expect(drawing).toEqual({ icon: "a", viewBox: "0 0 1 1", paths: [{ d: "M0 0" }] });
  });
});

describe("iconFileFixes", () => {
  const element = (overrides: Record<string, unknown> = {}) => ({
    id: "star",
    type: "image",
    isDeleted: false,
    strokeColor: STAR.color,
    fileId: iconFileOf(STAR, STAR.color).fileId,
    customData: iconCustomData(STAR),
    ...overrides,
  });

  it("lässt Icons in Ruhe, deren Datei zur Linienfarbe passt", () => {
    expect(iconFileFixes([element()])).toEqual([]);
  });

  it("gibt einem umgefärbten Icon die Datei seiner neuen Farbe", () => {
    const fixes = iconFileFixes([element({ strokeColor: "#E40045" }), element({ id: "weg", strokeColor: "#E40045", isDeleted: true })]);
    expect(fixes).toEqual([{ id: "star", file: iconFileOf(STAR, "#E40045") }]);
  });

  it("übergeht Bilder ohne Icon-Kennung", () => {
    expect(iconFileFixes([element({ customData: undefined, strokeColor: "#E40045" })])).toEqual([]);
  });
});
