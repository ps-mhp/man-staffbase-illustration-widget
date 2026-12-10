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

import { sampleConfig } from "./config.testing";
import { paragraphsOf } from "./text";

describe("paragraphsOf", () => {
  const { elements } = sampleConfig();

  it("liefert die Absätze eines Textes", () => {
    expect(paragraphsOf(elements.title)).toHaveLength(2);
  });

  it("liefert die Beschriftung einer Form", () => {
    expect(paragraphsOf(elements.box)).toEqual([{ style: "Text", runs: [{ text: "Zelle" }] }]);
  });

  it("liefert für Linien, Bilder und Unbekanntes nichts", () => {
    expect(paragraphsOf(elements.arrow)).toEqual([]);
    expect(paragraphsOf(elements.photo)).toEqual([]);
    expect(paragraphsOf(undefined)).toEqual([]);
    expect(paragraphsOf({ type: "ellipse" })).toEqual([]);
  });
});
