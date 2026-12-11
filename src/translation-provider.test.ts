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

import { parseConfig, serializeConfig } from "./model/config";
import { sampleConfig } from "./model/config.testing";
import { illustrationTranslationProvider as provider } from "./translation-provider";

describe("illustrationTranslationProvider", () => {
  const stored = serializeConfig(sampleConfig());

  it("zielt auf das Attribut illustration", () => {
    expect(provider.ref).toEqual({ tagName: "illustration-widget", attribute: "illustration" });
  });

  it("liefert für fehlende oder kaputte Daten nichts", () => {
    expect(provider.toTranslatable(null)).toBeNull();
    expect(provider.toTranslatable("kein json")).toBeNull();
    expect(provider.fromTranslated("<div></div>", null)).toBeNull();
  });

  it("übersetzt im Rundlauf", () => {
    const html = (provider.toTranslatable(stored) ?? "").replace("Aufbau einer Batterie", "Battery design");
    expect(provider.acceptsTranslated(html)).toBe(true);
    expect(parseConfig(provider.fromTranslated(html, stored))?.altText).toBe("Battery design");
  });

  it("erkennt fremdes HTML", () => {
    expect(provider.acceptsTranslated("<p>Hallo</p>")).toBe(false);
    expect(provider.acceptsTranslated("<p>data-illustration</p>")).toBe(false);
  });
});
