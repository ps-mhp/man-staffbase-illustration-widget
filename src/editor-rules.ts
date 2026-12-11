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

/**
 * Was der Kopf des Fensters über offene Änderungen sagt. Liegt im
 * Seitenbündel (`illustration-dialog.tsx` reicht es an den Rahmen weiter)
 * und importiert deshalb nichts aus `editor/` oder `import/`.
 */

import { Breakpoint, IllustrationConfig } from "./model/types";

const BREAKPOINTS: readonly Breakpoint[] = ["desktop", "mobile"];

/** Werte mit sortierten Schlüsseln: gleiche Inhalte in anderer Reihenfolge gelten als gleich. */
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return Object.fromEntries(Object.keys(record).sort().map((key) => [key, canonical(record[key])]));
  }
  return value;
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));

const itemOf = (config: IllustrationConfig, breakpoint: Breakpoint, id: string) =>
  config.layouts[breakpoint]?.items.find((item) => item.id === id);

function changedElements(draft: IllustrationConfig, saved: IllustrationConfig): number {
  const ids = new Set([...Object.keys(draft.elements), ...Object.keys(saved.elements)]);
  return [...ids].filter(
    (id) =>
      !same(draft.elements[id], saved.elements[id]) ||
      BREAKPOINTS.some((breakpoint) => !same(itemOf(draft, breakpoint, id), itemOf(saved, breakpoint, id))),
  ).length;
}

function missingImages(config: IllustrationConfig): number {
  return Object.values(config.elements).filter((element) => element.type === "image" && element.src === "").length;
}

export function illustrationChangesStatus(draft: IllustrationConfig, saved: IllustrationConfig): string | undefined {
  if (same(draft, saved)) return undefined;
  const changed = changedElements(draft, saved);
  const head =
    changed === 0 ? "Einstellungen geändert" : changed === 1 ? "1 Element geändert" : `${changed} Elemente geändert`;
  const missing = missingImages(draft);
  if (missing === 0) return head;
  return `${head} · ${missing === 1 ? "1 Bild ohne Datei" : `${missing} Bilder ohne Datei`}`;
}
