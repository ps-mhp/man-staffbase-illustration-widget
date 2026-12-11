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

import { emptyConfig } from "../model/config";
import { SAMPLE_ICON, iconSampleConfig, sampleConfig } from "../model/config.testing";
import {
  ColorableElement,
  addIcon,
  addImage,
  colorUpdates,
  elementLabel,
  isEmptyConfig,
  missingImageIds,
  newElementId,
  setBackground,
  setCanvasSize,
  setImageSrc,
  setStyleSize,
  withBlankCanvas,
} from "./editor-ops";

describe("Editor-Operationen", () => {
  it("startet mit einer leeren weißen Desktop-Fläche", () => {
    expect(isEmptyConfig(emptyConfig())).toBe(true);
    const blank = withBlankCanvas(emptyConfig());
    expect(isEmptyConfig(blank)).toBe(false);
    expect(blank.base).toBe("desktop");
    expect(blank.layouts).toEqual({ desktop: { width: 1000, height: 600, background: { color: "#FFFFFF" }, items: [] } });
  });

  it("erzeugt eindeutige, lesbare IDs", () => {
    expect(newElementId(0, () => 0.5)).toBe("el-0-apsw");
    expect(newElementId(1, () => 0.5)).not.toBe(newElementId(2, () => 0.5));
  });

  it("setzt neue Bilder mittig und höchstens halb so groß wie die Fläche", () => {
    const next = addImage(sampleConfig(), "desktop", { url: "https://cdn.example/neu.png", width: 2000, height: 1000, alt: "Neu" }, "neu");
    expect(next.elements.neu).toEqual({ type: "image", src: "https://cdn.example/neu.png", alt: "Neu" });
    expect(next.layouts.desktop!.items.at(-1)).toEqual({ id: "neu", x: 250, y: 125, w: 500, h: 250, rotation: 0 });
    const small = addImage(sampleConfig(), "desktop", { url: "u" }, "klein");
    expect(small.elements.klein).toEqual({ type: "image", src: "u", alt: "" });
    expect(small.layouts.desktop!.items.at(-1)).toMatchObject({ w: 333.33, h: 250 });
    for (const size of [{ width: 0, height: 0 }, { width: 800, height: 0 }]) {
      const zero = addImage(sampleConfig(), "desktop", { url: "u", ...size }, "null");
      expect(zero.layouts.desktop!.items.at(-1)).toMatchObject({ w: 333.33, h: 250 });
    }
  });

  it("findet Bilder ohne Datei und ordnet ihnen eine zu", () => {
    const config = { ...sampleConfig(), elements: { ...sampleConfig().elements, leer: { type: "image" as const, src: "", alt: "Legende" } } };
    expect(missingImageIds(config)).toEqual(["leer"]);
    expect(missingImageIds(setImageSrc(config, "leer", "https://cdn.example/l.png"))).toEqual([]);
    expect(elementLabel(config, "leer")).toBe("Bild „Legende“");
  });

  it("benennt Elemente für Listen", () => {
    const config = sampleConfig();
    expect(elementLabel(config, "title")).toBe("Text „Lithium-Ionen Aufladen schnell“");
    expect(elementLabel(config, "box")).toBe("Form „Zelle“");
    expect(elementLabel(config, "arrow")).toBe("Pfeil");
    expect(elementLabel(config, "fehlt")).toBe("fehlt");
    expect(elementLabel(iconSampleConfig(), "star")).toBe("Icon");
  });

  it("setzt neue Icons 48 px breit um die gewünschte Mitte, ganz in die Fläche", () => {
    const config = addIcon(sampleConfig(), "desktop", SAMPLE_ICON, "neu", { x: 500, y: 250 });
    expect(config.elements.neu).toEqual(SAMPLE_ICON);
    expect(config.layouts.desktop!.items.at(-1)).toEqual({ id: "neu", x: 476, y: 226, w: 48, h: 48, rotation: 0 });
    const wide = addIcon(sampleConfig(), "desktop", { ...SAMPLE_ICON, viewBox: "0 0 32 16" }, "breit", { x: 990, y: -40 });
    expect(wide.layouts.desktop!.items.at(-1)).toEqual({ id: "breit", x: 952, y: 0, w: 48, h: 24, rotation: 0 });
  });

  it("setzt neue Icons ohne Mitte in die Mitte des Layouts", () => {
    const config = addIcon(sampleConfig(), "desktop", SAMPLE_ICON, "neu");
    expect(config.layouts.desktop!.items.at(-1)).toMatchObject({ x: 476, y: 226 });
    expect(addIcon(sampleConfig(), "mobile", SAMPLE_ICON, "neu")).toEqual(sampleConfig());
  });

  it("ändert Flächengröße und Hintergrund", () => {
    const sized = setCanvasSize(sampleConfig(), "desktop", { width: 800 });
    expect(sized.layouts.desktop).toMatchObject({ width: 800, height: 500 });
    const withImage = setBackground(sized, "desktop", { image: "https://cdn.example/bg.png" });
    expect(withImage.layouts.desktop!.background).toEqual({ color: "#303C49", image: "https://cdn.example/bg.png" });
    expect(setBackground(withImage, "desktop", { color: null, image: null }).layouts.desktop!.background).toBeUndefined();
  });

  it("ändert die Schriftgröße eines Formats samt Zeilenhöhe", () => {
    expect(setStyleSize(sampleConfig(), "Text", 21).textStyles.Text).toEqual({
      fontSize: 21,
      lineHeight: 27,
      fontWeight: 400,
      color: "#000000",
    });
  });

  it("färbt nur ausgewählte, freie Elemente – Füllung nur bei Flächen", () => {
    const elements: ColorableElement[] = [
      { id: "r", type: "rectangle", locked: false, isDeleted: false, boundElements: [{ id: "r__label", type: "text" }] },
      { id: "r__label", type: "text", locked: false, isDeleted: false, containerId: "r" },
      { id: "a", type: "arrow", locked: false, isDeleted: false },
      { id: "i", type: "image", locked: false, isDeleted: false },
      { id: "l", type: "rectangle", locked: true, isDeleted: false },
      { id: "n", type: "ellipse", locked: false, isDeleted: false },
      { id: "s", type: "image", locked: false, isDeleted: false, customData: { illustrationIcon: { icon: "shape/stern", viewBox: "0 0 16 16", paths: [{ d: "M0 0" }] } } },
    ];
    const selected = { r: true, a: true, i: true, l: true, s: true } as const;
    expect(colorUpdates(elements, selected, "stroke", "#E40045")).toEqual([
      { id: "r", updates: { strokeColor: "#E40045" } },
      { id: "r__label", updates: { strokeColor: "#E40045" } },
      { id: "a", updates: { strokeColor: "#E40045" } },
      { id: "s", updates: { strokeColor: "#E40045" } },
    ]);
    expect(colorUpdates(elements, selected, "background", "#FFCD00")).toEqual([
      { id: "r", updates: { backgroundColor: "#FFCD00" } },
    ]);
  });
});
