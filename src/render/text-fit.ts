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

/** Kleinster Schrift-Faktor beim Einpassen; was dann noch übersteht, läuft sichtbar über. */
export const MIN_TEXT_FIT = 0.75;

/** Toleranz für gerundete Layoutmaße (`offsetHeight` & Co. sind ganzzahlig). */
const TOLERANCE = 0.5;

/** Binärsuche zwischen Untergrenze und 1: 6 Schritte ≈ 0,004 genau (bei 0,75). */
const SEARCH_STEPS = 6;

/** Maße in Nutzereinheiten der Grafik (unskaliert, wie `offsetWidth`). */
export interface TextMeasure {
  boxWidth: number;
  boxHeight: number;
  /** Breite inklusive Überlauf, z. B. eines Wortes breiter als die Box (`scrollWidth`) */
  contentWidth: number;
  contentHeight: number;
}

export interface TextFit {
  /** Schrift-Faktor in [Untergrenze, 1] */
  factor: number;
  /** Passt auch beim gewählten Faktor nicht; läuft sichtbar über. */
  overflow: boolean;
}

function fits(measure: TextMeasure): boolean {
  return (
    measure.contentWidth <= measure.boxWidth + TOLERANCE && measure.contentHeight <= measure.boxHeight + TOLERANCE
  );
}

/**
 * Untergrenze des Schrift-Faktors: MIN_TEXT_FIT, aber nie so klein, dass die
 * kleinste Schrift des Textes auf dem Bildschirm unter MIN_FONT_PX fiele.
 * `fontPx` ist die Schriftgröße in Nutzereinheiten (Format × fontScale),
 * `screenScale` = gezeichnete Breite / Layoutbreite. Unbekannt → MIN_TEXT_FIT.
 * Ergebnis ≥ 1 heißt: nicht verkleinern.
 */
export function minTextFit(fontPx: number | undefined, screenScale: number | undefined): number {
  if (fontPx === undefined || !(fontPx > 0) || screenScale === undefined || !(screenScale > 0)) return MIN_TEXT_FIT;
  return Math.max(MIN_TEXT_FIT, MIN_FONT_PX / (fontPx * screenScale));
}

/**
 * Größter Schrift-Faktor in [minFactor, 1], bei dem der Text in seine Box
 * passt. `measureAt` setzt den Faktor und misst; `null` heißt „kein Layout“
 * (jsdom, ausgeblendet) – dann bleibt es bei 1 ohne Überlauf.
 */
export function fitTextScale(measureAt: (factor: number) => TextMeasure | null, minFactor = MIN_TEXT_FIT): TextFit {
  const natural = measureAt(1);
  if (natural === null || fits(natural)) return { factor: 1, overflow: false };
  const lowest = Math.max(MIN_TEXT_FIT, minFactor);
  if (lowest >= 1) return { factor: 1, overflow: true };
  const smallest = measureAt(lowest);
  if (smallest === null || !fits(smallest)) return { factor: lowest, overflow: smallest !== null };

  let low = lowest;
  let high = 1;
  for (let step = 0; step < SEARCH_STEPS; step++) {
    const middle = (low + high) / 2;
    const measure = measureAt(middle);
    if (measure !== null && fits(measure)) low = middle;
    else high = middle;
  }
  return { factor: low, overflow: false };
}
