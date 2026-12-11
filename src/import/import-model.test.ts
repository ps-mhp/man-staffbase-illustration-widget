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
  importErrorMessage,
  isUnsupportedLink,
  matchUpload,
  readFileBytes,
  replacesLayouts,
  toFontSizes,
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
