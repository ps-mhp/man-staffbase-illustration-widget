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

import { RANDOM_STAMP, randomInteger, stamped } from "./scene-stamp";

describe("scene-stamp", () => {
  afterEach(() => jest.restoreAllMocks());

  it("vergibt nie die Nonce 0, auch wenn der Zufall 0 liefert", () => {
    jest.spyOn(Math, "random").mockReturnValue(0);
    expect(randomInteger()).toBe(1);
    expect(RANDOM_STAMP.nonce()).toBe(1);
  });

  it("bleibt unter 2³¹ wie Excalidraws randomInteger", () => {
    jest.spyOn(Math, "random").mockReturnValue(0.999999999);
    expect(randomInteger()).toBeLessThan(2 ** 31);
  });

  it("zählt die Version hoch und setzt Nonce und Zeit, ohne das Original zu ändern", () => {
    const element = { id: "a", version: 4, versionNonce: 9, updated: 1, x: 10 };
    const next = stamped(element, { x: 20 }, { nonce: () => 42, now: () => 1000 });
    expect(next).toEqual({ id: "a", version: 5, versionNonce: 42, updated: 1000, x: 20 });
    expect(element).toEqual({ id: "a", version: 4, versionNonce: 9, updated: 1, x: 10 });
  });

  it("beginnt ohne Version bei 1", () => {
    const fresh: { id: string; version?: number } = { id: "a" };
    expect(stamped(fresh, {}, { nonce: () => 3, now: () => 5 })).toEqual({ id: "a", version: 1, versionNonce: 3, updated: 5 });
  });
});
