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

import { fitTextScale, MIN_TEXT_FIT, TextMeasure } from "./text-fit";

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
    expect(fitTextScale(measure)).toBe(1);
    expect(measure).toHaveBeenCalledTimes(1);
  });

  it("verkleinert, bis der Text in die Höhe passt", () => {
    // 3 Zeilen à 20 = 60 > 40; ab ≈ 0,8 werden es 2 Zeilen à 16.
    const measure = flowText(250, 20);
    const factor = fitTextScale(measure);
    expect(factor).toBeLessThan(1);
    expect(factor).toBeGreaterThanOrEqual(MIN_TEXT_FIT);
    expect(measure(factor).contentHeight).toBeLessThanOrEqual(40);
    // Nicht unnötig klein: knapp darüber passt es nicht mehr.
    expect(measure(factor + 0.01).contentHeight).toBeGreaterThan(40);
  });

  it("geht nicht unter MIN_TEXT_FIT; der Rest läuft über", () => {
    expect(MIN_TEXT_FIT).toBe(0.75);
    expect(fitTextScale(flowText(1000, 20))).toBe(MIN_TEXT_FIT);
  });

  it("zählt ein Wort breiter als die Box als Überlauf", () => {
    const word = (factor: number): TextMeasure => ({ ...BOX, contentWidth: 120 * factor, contentHeight: 20 * factor });
    const factor = fitTextScale(word);
    expect(120 * factor).toBeLessThanOrEqual(100.5);
    expect(factor).toBeGreaterThan(0.8);
  });

  it("misst ohne Layout (jsdom, ausgeblendet) nicht weiter", () => {
    const measure = jest.fn(() => null);
    expect(fitTextScale(measure)).toBe(1);
    expect(measure).toHaveBeenCalledTimes(1);
  });

  it("verzeiht Rundung um einen halben Pixel", () => {
    expect(fitTextScale(() => ({ ...BOX, contentWidth: 100.4, contentHeight: 40.4 }))).toBe(1);
  });
});
