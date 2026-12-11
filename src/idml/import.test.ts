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

import { readFileSync } from "fs";

import { FIXTURE_SPREAD_PATH, fixtureFiles, fixtureIdml, geometry, spreadXml, zipIdml } from "./fixture.testing";
import { importIdml } from "./import";
import { IdmlError } from "./xml";

describe("importIdml mit der synthetischen IDML", () => {
  const result = importIdml(fixtureIdml());
  const { config } = result;
  const layout = config.layouts.desktop!;

  it("legt ein Desktop-Layout als Basis mit der Zeichenfläche an", () => {
    expect(config.base).toBe("desktop");
    expect(config.layouts.mobile).toBeUndefined();
    expect(layout.width).toBe(1000);
    expect(layout.height).toBe(500);
    expect(layout.background).toEqual({ color: "#303C49" });
    expect(result.canvasCandidates).toEqual(["canvas"]);
  });

  it("ordnet nach Layer, dann nach Dokument-Reihenfolge", () => {
    expect(layout.items.map((item) => item.id)).toEqual(["dot", "poly", "img", "crop", "head", "sep", "grouped", "line"]);
  });

  it("rechnet Positionen relativ zur Zeichenfläche", () => {
    const item = (id: string) => layout.items.find((candidate) => candidate.id === id);
    expect(item("head")).toEqual({ id: "head", x: 50, y: 20, w: 300, h: 40, rotation: 0 });
    expect(item("img")).toEqual({ id: "img", x: 100, y: 100, w: 200, h: 100, rotation: 0 });
    expect(item("grouped")).toEqual({ id: "grouped", x: 600, y: 350, w: 100, h: 20, rotation: 0 });
    expect(item("dot")).toEqual({ id: "dot", x: 800, y: 350, w: 50, h: 50, rotation: 0 });
    expect(item("sep")).toMatchObject({ x: 450, y: 240, w: 100, h: 20 });
    expect(item("sep")!.rotation).toBeCloseTo(-26, 1);
    expect(item("line")).toEqual({ id: "line", x: 200, y: 350, w: 200, h: 0, rotation: 0 });
  });

  it("bildet Texte, Bilder, Formen und Linien ab", () => {
    expect(config.elements.head).toEqual({
      type: "text",
      paragraphs: [
        { style: "Head", runs: [{ text: "Lithium-Ionen" }] },
        { style: "Head", runs: [{ text: "Batterien" }] },
      ],
      align: "left",
      vAlign: "top",
    });
    expect(config.elements.sep).toMatchObject({ type: "text", align: "center", vAlign: "middle" });
    expect(config.elements.img).toEqual({ type: "image", src: "", alt: "eMob Laden" });
    expect(config.elements.dot).toEqual({ type: "ellipse", fill: "#00FFFF" });
    expect(config.elements.poly).toEqual({ type: "rect", fill: "#E40045", stroke: "#000000", strokeWidth: 1 });
    expect(config.elements.line).toEqual({
      type: "arrow",
      points: [[0, 0], [1, 0]],
      stroke: "#000000",
      strokeWidth: 2,
      endArrow: true,
    });
  });

  it("lässt Notiz, Hilfslinien, Unsichtbares, Folgerahmen und Außerhalb weg", () => {
    for (const id of ["canvas", "out", "invisible", "cont", "notetext", "guide"]) {
      expect(config.elements[id]).toBeUndefined();
    }
  });

  it("übernimmt nur die benutzten Absatzformate in Druckgröße", () => {
    expect(config.textStyles).toEqual({
      Head: { fontSize: 22, lineHeight: 26, fontWeight: 700, color: "#ACB1B6", letterSpacing: 0.015 },
      Text: { fontSize: 9, lineHeight: 12, fontWeight: 400, color: "#000000" },
    });
  });

  it("meldet offene Verknüpfungen und Warnungen", () => {
    expect(result.unresolvedLinks).toEqual([
      { key: "eMob Laden", fileName: "eMob Laden.ai" },
      { key: "Legende", fileName: "Legende.png" },
    ]);
    expect(result.warnings).toEqual(
      expect.arrayContaining([
        expect.stringContaining("1 Bild"),
        expect.stringContaining("1 Polygon"),
        expect.stringContaining("1 Objekt"),
      ]),
    );
  });
});

describe("importIdml mit Optionen", () => {
  it("ordnet Bilder zu und setzt Webgrößen", () => {
    const { config, unresolvedLinks } = importIdml(fixtureIdml(), {
      images: { Legende: "https://cdn.example/legende.png" },
      fontSizes: { Text: 14 },
    });
    expect(config.elements.crop).toEqual({ type: "image", src: "https://cdn.example/legende.png", alt: "Legende" });
    expect(unresolvedLinks.map((link) => link.key)).toEqual(["eMob Laden"]);
    expect(config.textStyles.Text).toMatchObject({ fontSize: 14, lineHeight: 18.67 });
    expect(config.textStyles.Head?.fontSize).toBe(22);
  });

  it("nimmt ohne Zeichenfläche die Grenzen aller Objekte", () => {
    const files = {
      ...fixtureFiles(),
      [FIXTURE_SPREAD_PATH]: spreadXml(
        `<TextFrame Self="only" ParentStory="st1" PreviousTextFrame="n" ItemLayer="L3" ItemTransform="1 0 0 1 10 20">${geometry([[0, 0], [0, 40], [300, 40], [300, 0]])}</TextFrame>`,
      ),
    };
    const result = importIdml(zipIdml(files));
    expect(result.config.layouts.desktop).toMatchObject({ width: 300, height: 40 });
    expect(result.config.layouts.desktop?.items).toEqual([{ id: "only", x: 0, y: 0, w: 300, h: 40, rotation: 0 }]);
    expect(result.warnings).toEqual(expect.arrayContaining([expect.stringContaining("Keine Zeichenfläche")]));
  });

  it("meldet eine IDML ohne sichtbare Objekte", () => {
    const files = { ...fixtureFiles(), [FIXTURE_SPREAD_PATH]: spreadXml("") };
    expect(() => importIdml(zipIdml(files))).toThrow(IdmlError);
  });
});

describe("importIdml mit zwei Druckbögen", () => {
  const files = fixtureFiles();
  files["Spreads/Spread_s2.xml"] = spreadXml(
    `<Rectangle Self="canvas2" ItemLayer="L1" FillColor="Color/MAN-Rot" StrokeColor="Swatch/None" ItemTransform="1 0 0 1 0 0">${geometry([[0, 0], [0, 100], [200, 100], [200, 0]])}</Rectangle>`,
  ).replace('Self="s1"', 'Self="s2"');
  files["designmap.xml"] = files["designmap.xml"]!.replace(
    `<idPkg:Spread src="${FIXTURE_SPREAD_PATH}"/>`,
    `<idPkg:Spread src="${FIXTURE_SPREAD_PATH}"/>\n<idPkg:Spread src="Spreads/Spread_s2.xml"/>`,
  );
  const bytes = zipIdml(files);

  it("warnt ohne Wahl vor mehreren Druckbögen und nimmt den größten", () => {
    const result = importIdml(bytes);
    expect(result.config.layouts.desktop).toMatchObject({ width: 1000, height: 500 });
    expect(result.warnings).toContain("2 Druckbögen enthalten eine Zeichenfläche; übernommen wird der mit der größten.");
  });

  it("schweigt, wenn die gewählte Fläche gefunden wird", () => {
    const result = importIdml(bytes, { canvasId: "canvas2" });
    expect(result.config.layouts.desktop).toMatchObject({ width: 200, height: 100 });
    expect(result.canvasCandidates).toEqual(["canvas2"]);
    expect(result.warnings.filter((warning) => warning.includes("Druckbögen") || warning.includes("nicht gefunden"))).toEqual([]);
  });

  it("meldet eine unbekannte Fläche", () => {
    const result = importIdml(bytes, { canvasId: "nope" });
    expect(result.config.layouts.desktop).toMatchObject({ width: 1000, height: 500 });
    expect(result.warnings).toContain("Zeichenfläche „nope“ nicht gefunden; übernommen wird die größte.");
  });
});

/**
 * Prüft den echten Testfall, der nicht im Repo liegt (interne MAN-Inhalte):
 * ILLUSTRATION_IDML=~/Downloads/LI-Ionen-Batterien.idml npm test -- src/widgets/illustration-widget/src/idml/import.test.ts
 */
const realFile = process.env.ILLUSTRATION_IDML;
(realFile ? describe : describe.skip)("Testfall LI-Ionen-Batterien.idml", () => {
  it("liefert 15 Texte, 3 Bilder, die Fläche 1219 × 524 und zweimal −26°", () => {
    const { config, unresolvedLinks } = importIdml(new Uint8Array(readFileSync(realFile!)));
    const layout = config.layouts.desktop!;
    const typeOf = (id: string) => config.elements[id]?.type;
    const texts = layout.items.filter((item) => typeOf(item.id) === "text");
    const images = layout.items.filter((item) => typeOf(item.id) === "image");

    expect(texts).toHaveLength(15);
    expect(images).toHaveLength(3);
    expect(layout.width).toBeCloseTo(1218.9, 0);
    expect(layout.height).toBeCloseTo(523.94, 0);
    expect(texts.filter((item) => Math.abs(item.rotation + 26) < 0.5)).toHaveLength(2);
    expect(layout.items.indexOf(images[images.length - 1]!)).toBeLessThan(layout.items.indexOf(texts[0]!));
    expect(unresolvedLinks.map((link) => link.key)).toContain("eMob_Zellchemie_Laden");
  });
});
