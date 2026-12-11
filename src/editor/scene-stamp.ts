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
 * Versionen geänderter Szene-Elemente, wie Excalidraws `newElementWith`:
 * neues Objekt, höhere `version`, neue `versionNonce`, neue Zeit. Ohne neue
 * Nonce übernimmt Excalidraws Store eine Änderung nicht als Undo-Schritt.
 * Rein und ohne Laufzeit-Import aus Excalidraw; Tests geben feste Werte vor.
 */

/** Zufall und Zeit für neue Versionen. */
export interface Stamp {
  nonce: () => number;
  now: () => number;
}

/** 31 Bit wie Excalidraws `randomInteger`, nie 0. */
export const randomInteger = (): number => Math.floor(Math.random() * 2 ** 31) || 1;

export const RANDOM_STAMP: Stamp = {
  nonce: randomInteger,
  now: () => Date.now(),
};

/** `element` mit `updates` als neue Version; das Original bleibt unverändert. */
export function stamped<E extends { readonly version?: number }>(
  element: E,
  updates: Readonly<Record<string, unknown>>,
  stamp: Stamp = RANDOM_STAMP,
): E {
  return { ...element, ...updates, version: (element.version ?? 0) + 1, versionNonce: stamp.nonce(), updated: stamp.now() };
}
