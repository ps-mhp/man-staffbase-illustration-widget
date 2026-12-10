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
import { createStyleContext, toTextStyle } from "./styles";

const ctx = () => {
  const pkg = readIdml(fixtureIdml());
  return createStyleContext(pkg.styles, pkg.graphic);
};

describe("Farbfelder", () => {
  it("bevorzugt die CI-Tabelle vor CMYK", () => {
    expect(ctx().swatch("Color/MAN-Anthrazit")).toBe("#303C49");
    expect(ctx().swatch("Color/Paper")).toBe("#FFFFFF");
  });

  it("rechnet fremde Farben um und mischt Tönungen", () => {
    expect(ctx().swatch("Color/Custom")).toBe("#00FFFF");
    expect(ctx().swatch("Color/Web")).toBe("#FF8000");
    expect(ctx().swatch("Tint/MAN-Anthrazit 40%25")).toBe("#ACB1B6");
  });

  it("kennt keine Farbe für None oder Unbekanntes", () => {
    expect(ctx().swatch("Swatch/None")).toBeUndefined();
    expect(ctx().swatch("Color/Gibtsnicht")).toBeUndefined();
    expect(ctx().swatch(null)).toBeUndefined();
  });
});

describe("Absatzformate", () => {
  it("erbt über BasedOn, auch mit BasedOn ohne Präfix", () => {
    const c = ctx();
    expect(toTextStyle(c.paragraphStyle("ParagraphStyle/Text"), c)).toEqual({
      fontSize: 9,
      lineHeight: 12,
      fontWeight: 400,
      color: "#000000",
    });
    expect(c.paragraphStyle("ParagraphStyle/Text").Justification).toBe("CenterAlign");
    expect(c.paragraphStyle("ParagraphStyle/Text").Name).toBe("Text");
  });

  it("übernimmt Gewicht, Tönung, Laufweite und Versalien", () => {
    const c = ctx();
    expect(toTextStyle(c.paragraphStyle("ParagraphStyle/Head"), c)).toEqual({
      fontSize: 22,
      lineHeight: 26,
      fontWeight: 700,
      color: "#ACB1B6",
      letterSpacing: 0.015,
    });
    expect(toTextStyle(c.paragraphStyle("ParagraphStyle/Caps"), c).uppercase).toBe(true);
  });

  it("rechnet automatischen Zeilenabstand mit 120 %", () => {
    const c = ctx();
    expect(toTextStyle(c.paragraphStyle("ParagraphStyle/$ID/[No paragraph style]"), c).lineHeight).toBe(14.4);
  });

  it("liefert für unbekannte Formate leere Attribute", () => {
    expect(ctx().paragraphStyle("ParagraphStyle/Gibtsnicht")).toEqual({});
  });
});
