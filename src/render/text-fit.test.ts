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

import { MIN_FONT_PX } from "./choose-layout";
import { fitTextScale, minTextFit, MIN_TEXT_FIT, TextMeasure } from "./text-fit";

const BOX = { boxWidth: 100, boxHeight: 40 };

/** Fließtext mit Umbruch: Zeilen wachsen mit der Schrift, die Zeilenhöhe auch. */
function flowText(textWidth: number, lineHeight: number) {
  return (factor: number): TextMeasure => {
    const lines = Math.ceil((textWidth * factor) / BOX.boxWidth);
    return { ...BOX, contentWidth: BOX.boxWidth, contentHeight: lines * lineHeight * factor };
  };
}

describe("fitTextScale", () => {
  it("bleibt bei 1, wenn der Text passt", () => {
    const measure = jest.fn(flowText(150, 20));
    expect(fitTextScale(measure)).toEqual({ factor: 1, overflow: false });
    expect(measure).toHaveBeenCalledTimes(1);
  });

  it("verkleinert, bis der Text in die Höhe passt", () => {
    // 3 Zeilen à 20 = 60 > 40; ab ≈ 0,8 werden es 2 Zeilen à 16.
    const measure = flowText(250, 20);
    const { factor, overflow } = fitTextScale(measure);
    expect(overflow).toBe(false);
    expect(factor).toBeLessThan(1);
    expect(factor).toBeGreaterThanOrEqual(MIN_TEXT_FIT);
    expect(measure(factor).contentHeight).toBeLessThanOrEqual(40);
    // Nicht unnötig klein: knapp darüber passt es nicht mehr.
    expect(measure(factor + 0.01).contentHeight).toBeGreaterThan(40);
  });

  it("geht nicht unter MIN_TEXT_FIT; der Rest läuft über", () => {
    expect(MIN_TEXT_FIT).toBe(0.75);
    expect(fitTextScale(flowText(1000, 20))).toEqual({ factor: MIN_TEXT_FIT, overflow: true });
  });

  it("geht nicht unter eine höhere Untergrenze", () => {
    const measure = flowText(250, 20);
    const { factor } = fitTextScale(measure, 0.9);
    expect(factor).toBeGreaterThanOrEqual(0.9);
    expect(fitTextScale(flowText(1000, 20), 0.9)).toEqual({ factor: 0.9, overflow: true });
  });

  it("verkleinert gar nicht, wenn die Untergrenze 1 erreicht, und meldet Überlauf", () => {
    const measure = jest.fn(flowText(1000, 20));
    expect(fitTextScale(measure, 1.2)).toEqual({ factor: 1, overflow: true });
    expect(measure).toHaveBeenCalledTimes(1);
  });

  it("zählt ein Wort breiter als die Box als Überlauf", () => {
    const word = (factor: number): TextMeasure => ({ ...BOX, contentWidth: 120 * factor, contentHeight: 20 * factor });
    const { factor } = fitTextScale(word);
    expect(120 * factor).toBeLessThanOrEqual(100.5);
    expect(factor).toBeGreaterThan(0.8);
  });

  it("misst ohne Layout (jsdom, ausgeblendet) nicht weiter", () => {
    const measure = jest.fn(() => null);
    expect(fitTextScale(measure)).toEqual({ factor: 1, overflow: false });
    expect(measure).toHaveBeenCalledTimes(1);
  });

  it("verzeiht Rundung um einen halben Pixel", () => {
    expect(fitTextScale(() => ({ ...BOX, contentWidth: 100.4, contentHeight: 40.4 })).factor).toBe(1);
  });
});

describe("minTextFit", () => {
  it("bleibt bei MIN_TEXT_FIT, solange die Schrift auf dem Bildschirm groß genug bleibt", () => {
    // 22 px × 1 × 0,75 = 16,5 px ≥ 11 px
    expect(minTextFit(22, 1)).toBe(MIN_TEXT_FIT);
  });

  it("hält die kleinste Schrift auf dem Bildschirm bei MIN_FONT_PX", () => {
    // 14 px Daten × 0,9 Bildschirm = 12,6 px; 11 / 12,6 ≈ 0,873
    expect(MIN_FONT_PX).toBe(11);
    expect(minTextFit(14, 0.9)).toBeCloseTo(11 / 12.6, 5);
  });

  it("liefert ≥ 1, wenn die Schrift schon ohne Verkleinern an der Grenze ist", () => {
    expect(minTextFit(14, 0.5)).toBeGreaterThanOrEqual(1);
  });

  it.each([0, NaN, undefined])("nimmt bei unbekannter Bildschirmskala (%p) MIN_TEXT_FIT", (scale) => {
    expect(minTextFit(14, scale)).toBe(MIN_TEXT_FIT);
  });

  it("nimmt ohne Schriftgröße MIN_TEXT_FIT", () => {
    expect(minTextFit(undefined, 1)).toBe(MIN_TEXT_FIT);
  });
});
