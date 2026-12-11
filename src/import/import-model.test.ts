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

import { fixtureIdml } from "../idml/fixture.testing";
import { importIdml } from "../idml/import";
import { IdmlError } from "../idml/xml";
import { emptyConfig } from "../model/config";
import { sampleConfig } from "../model/config.testing";
import {
  applyImport,
  canvasLabel,
  defaultFontSizes,
  imageFrameWidths,
  importErrorMessage,
  isUnsupportedLink,
  matchImages,
  matchUpload,
  readFileBytes,
  replacesLayouts,
  sortImportFiles,
  toFontSizes,
  withImageType,
} from "./import-model";

const fixture = importIdml(fixtureIdml());

describe("Webgrößen", () => {
  const style = { lineHeight: 12, fontWeight: 400 as const, color: "#000000" };

  it("nimmt die MAN-Vorgaben und sonst die Druckgröße", () => {
    expect(
      defaultFontSizes({
        Infografik_Text: { ...style, fontSize: 9 },
        Infografik_Head: { ...style, fontSize: 22 },
        Fußnote: { ...style, fontSize: 7 },
      }),
    ).toEqual({ Infografik_Text: 14, Infografik_Head: 28, Fußnote: 7 });
  });

  it("übernimmt die Druckgrößen der Beispiel-IDML", () => {
    expect(defaultFontSizes(fixture.config.textStyles)).toEqual({ Head: 22, Text: 9 });
  });

  it("liest Komma und Punkt und verwirft alles andere", () => {
    expect(toFontSizes({ Head: "28", Text: "14,5", Leer: "", Null: "0", Wort: "groß" })).toEqual({
      Head: 28,
      Text: 14.5,
    });
  });
});

describe("Bildzuordnung", () => {
  it("erkennt Illustrator-Dateien", () => {
    expect(fixture.unresolvedLinks.map((link) => isUnsupportedLink(link.fileName))).toEqual([true, false]);
  });

  it("ordnet Dateien gleichen Namens zu, auch mit anderer Endung und Schreibweise", () => {
    expect(matchUpload(fixture.unresolvedLinks, "eMob Laden.svg")).toEqual({
      key: "eMob Laden",
      fileName: "eMob Laden.ai",
    });
    expect(matchUpload(fixture.unresolvedLinks, "legende.PNG")?.key).toBe("Legende");
    expect(matchUpload(fixture.unresolvedLinks, "Anderes.png")).toBeUndefined();
  });
});

describe("Dateien vom Rechner", () => {
  const named = (name: string) => ({ name });

  it("trennt die erste IDML, Bilder, umwandelbare Vektordateien und Übriges", () => {
    const files = ["a.idml", "x.png", "y.JPG", "z.ai", "b.IDML", "q.pdf", "v.eps", "s.svg", "w.webp", "g.gif", "j.jpeg", "seite.html", ".DS_Store"].map(named);
    expect(sortImportFiles(files)).toEqual({
      idml: named("a.idml"),
      images: ["x.png", "y.JPG", "s.svg", "w.webp", "g.gif", "j.jpeg"].map(named),
      vectors: ["z.ai", "q.pdf"].map(named),
      ignored: ["b.IDML", "v.eps", "seite.html", ".DS_Store"].map(named),
    });
  });

  it("findet ohne IDML keine", () => {
    expect(sortImportFiles([named("x.png")]).idml).toBeUndefined();
  });

  it("ordnet Bilder den Verknüpfungen zu und trennt die unpassenden ab", () => {
    const result = matchImages(fixture.unresolvedLinks, ["eMob Laden.png", "Anderes.png", "legende.svg"].map(named));
    expect(result.matched).toEqual([
      { link: { key: "eMob Laden", fileName: "eMob Laden.ai" }, file: named("eMob Laden.png"), candidates: [named("eMob Laden.png")] },
      { link: { key: "Legende", fileName: "Legende.png" }, file: named("legende.svg"), candidates: [named("legende.svg")] },
    ]);
    expect(result.unmatched).toEqual([named("Anderes.png")]);
  });

  it("nimmt je Verknüpfung den genauen Dateinamen, dann SVG, dann Pixelbild, dann PDF/AI", () => {
    const links = [{ key: "Motiv", fileName: "Motiv.ai" }, { key: "Foto", fileName: "Foto.tif" }];
    const pick = (names: string[]) => matchImages(links, names.map(named)).matched.map((match) => match.file.name);
    expect(pick(["Motiv.png", "Motiv.svg", "motiv.AI", "Motiv.pdf"])).toEqual(["motiv.AI"]);
    expect(pick(["Motiv.png", "Motiv.pdf", "Motiv.svg"])).toEqual(["Motiv.svg"]);
    expect(pick(["Motiv.pdf", "Motiv.webp"])).toEqual(["Motiv.webp"]);
    expect(pick(["Motiv.pdf"])).toEqual(["Motiv.pdf"]);
    expect(pick(["Foto.pdf", "Foto.jpg"])).toEqual(["Foto.jpg"]);
  });

  it("hält alle passenden Dateien in Rangfolge als Ersatz bereit", () => {
    const links = [{ key: "Motiv", fileName: "Motiv.ai" }];
    const result = matchImages(links, ["Motiv.png", "motiv.AI", "Motiv.svg", "Motiv.jpg"].map(named));
    expect(result.matched[0].candidates.map((file) => file.name)).toEqual(["motiv.AI", "Motiv.svg", "Motiv.jpg", "Motiv.png"]);
    expect(result.matched[0].file).toBe(result.matched[0].candidates[0]);
  });

  it("nimmt bei gleichem Rang das letzte passende Bild", () => {
    const result = matchImages(fixture.unresolvedLinks, ["Legende.svg", "legende.SVG"].map(named));
    expect(result.matched.map((match) => match.file.name)).toEqual(["legende.SVG"]);
  });

  it("hält die Seiten-PDF neben der IDML nicht für ein Bild", () => {
    const result = matchImages(fixture.unresolvedLinks, ["grafik.pdf", "Legende.png"].map(named));
    expect(result.matched.map((match) => match.file.name)).toEqual(["Legende.png"]);
    expect(result.unmatched).toEqual([named("grafik.pdf")]);
  });

  it("kennt die Rahmenbreite jedes verknüpften Bildes", () => {
    expect(imageFrameWidths(fixture.config)).toEqual({ "eMob Laden": 200, Legende: 100 });
    const byId = imageFrameWidths(fixture.config, "id");
    expect(Object.values(byId).sort()).toEqual([100, 200]);
    expect(Object.keys(byId).every((id) => fixture.config.elements[id]?.type === "image")).toBe(true);
  });

  it("ergänzt einen fehlenden Bildtyp, damit die Mediathek ein Bild anlegt", () => {
    expect(withImageType(new File(["x"], "a.svg")).type).toBe("image/svg+xml");
    expect(withImageType(new File(["x"], "b.JPG")).type).toBe("image/jpeg");
    const typed = new File(["x"], "c.png", { type: "image/png" });
    expect(withImageType(typed)).toBe(typed);
  });
});

describe("Zeichenfläche", () => {
  it("nennt die größte zuerst", () => {
    expect([0, 1, 2].map(canvasLabel)).toEqual(["Fläche 1 (größte)", "Fläche 2", "Fläche 3"]);
  });
});

describe("Übernehmen", () => {
  it("fragt nur nach, wenn schon ein Layout besteht", () => {
    expect(replacesLayouts(emptyConfig())).toBe(false);
    expect(replacesLayouts(sampleConfig())).toBe(true);
  });

  it("ersetzt die Grafik, behält aber Alternativtext, Fallback und Mobil-Schwelle", () => {
    const current = { ...sampleConfig(), fallback: "link" as const, mobileBelow: 480 };
    expect(applyImport(current, fixture.config)).toEqual({
      ...fixture.config,
      altText: "Aufbau einer Batterie",
      fallback: "link",
      mobileBelow: 480,
    });
  });

  it("nimmt bei leerem Alternativtext den des Imports", () => {
    expect(applyImport(emptyConfig(), { ...fixture.config, altText: "aus IDML" }).altText).toBe("aus IDML");
  });
});

describe("Fehler und Datei", () => {
  it("zeigt IDML-Fehler wörtlich und sonst einen allgemeinen Satz", () => {
    expect(importErrorMessage(new IdmlError("designmap.xml fehlt – ist das eine IDML-Datei?"))).toBe(
      "designmap.xml fehlt – ist das eine IDML-Datei?",
    );
    expect(importErrorMessage(new Error("intern"))).toBe(
      "Die Datei ließ sich nicht lesen. Ist es eine IDML-Datei aus InDesign?",
    );
  });

  it("liest eine Datei als Bytes", async () => {
    const bytes = await readFileBytes(new Blob([new Uint8Array([1, 2, 3])]));
    expect(Array.from(bytes)).toEqual([1, 2, 3]);
  });
});
