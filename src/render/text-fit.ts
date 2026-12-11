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

/** Kleinster Schrift-Faktor beim Einpassen; was dann noch übersteht, läuft sichtbar über. */
export const MIN_TEXT_FIT = 0.75;

/** Toleranz für gerundete Layoutmaße (`offsetHeight` & Co. sind ganzzahlig). */
const TOLERANCE = 0.5;

/** Binärsuche zwischen MIN_TEXT_FIT und 1: 6 Schritte ≈ 0,004 genau. */
const SEARCH_STEPS = 6;

/** Maße in Nutzereinheiten der Grafik (unskaliert, wie `offsetWidth`). */
export interface TextMeasure {
  boxWidth: number;
  boxHeight: number;
  /** Breite inklusive Überlauf, z. B. eines Wortes breiter als die Box (`scrollWidth`) */
  contentWidth: number;
  contentHeight: number;
}

function fits(measure: TextMeasure): boolean {
  return (
    measure.contentWidth <= measure.boxWidth + TOLERANCE && measure.contentHeight <= measure.boxHeight + TOLERANCE
  );
}

/**
 * Größter Schrift-Faktor in [MIN_TEXT_FIT, 1], bei dem der Text in seine Box
 * passt. `measureAt` setzt den Faktor und misst; `null` heißt „kein Layout“
 * (jsdom, ausgeblendet) – dann bleibt es bei 1.
 */
export function fitTextScale(measureAt: (factor: number) => TextMeasure | null): number {
  const natural = measureAt(1);
  if (natural === null || fits(natural)) return 1;
  const smallest = measureAt(MIN_TEXT_FIT);
  if (smallest === null || !fits(smallest)) return MIN_TEXT_FIT;

  let low = MIN_TEXT_FIT;
  let high = 1;
  for (let step = 0; step < SEARCH_STEPS; step++) {
    const middle = (low + high) / 2;
    const measure = measureAt(middle);
    if (measure !== null && fits(measure)) low = middle;
    else high = middle;
  }
  return low;
}
