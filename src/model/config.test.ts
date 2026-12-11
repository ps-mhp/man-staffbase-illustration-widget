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

import { DEFAULT_MOBILE_BELOW, emptyConfig, parseConfig, serializeConfig } from "./config";
import { iconSampleConfig, sampleConfig } from "./config.testing";

describe("serializeConfig / parseConfig", () => {
  it("überlebt den Rundlauf und kodiert als Payload", () => {
    const stored = serializeConfig(sampleConfig());
    expect(stored.startsWith("b64:")).toBe(true);
    expect(parseConfig(stored)).toEqual(sampleConfig());
  });

  it("liest auch unkodiertes JSON", () => {
    expect(parseConfig(JSON.stringify(sampleConfig()))).toEqual(sampleConfig());
  });

  it.each([null, undefined, "", "   ", "kein json", "b64:%%%", JSON.stringify({ version: 2, elements: {}, layouts: {} })])(
    "liefert null für %p",
    (raw) => {
      expect(parseConfig(raw)).toBeNull();
    },
  );

  it.each([42, true, false, {}])("liefert null für Nicht-Zeichenkette %p (parseAttributes)", (raw) => {
    expect(parseConfig(raw)).toBeNull();
  });

  it("liest Altkonfigurationen ohne Gruppen, Sperre und Icons unverändert, version bleibt 1", () => {
    const old = sampleConfig();
    const parsed = parseConfig(serializeConfig(old));
    expect(parsed).toEqual(old);
    expect(parsed?.version).toBe(1);
    expect(parsed?.layouts.desktop?.items.some((item) => "groupIds" in item || "locked" in item)).toBe(false);
  });

  it("hält Gruppen und Sperre im Rundlauf", () => {
    const base = sampleConfig();
    const config = {
      ...base,
      layouts: {
        desktop: {
          ...base.layouts.desktop!,
          items: base.layouts.desktop!.items.map((item) =>
            item.id === "box" || item.id === "photo" ? { ...item, groupIds: ["g1"], locked: true } : item,
          ),
        },
      },
    };
    expect(parseConfig(serializeConfig(config))).toEqual(config);
  });

  it("hält Icons samt Zeichnung im Rundlauf", () => {
    expect(parseConfig(serializeConfig(iconSampleConfig()))).toEqual(iconSampleConfig());
  });

  it("füllt fehlende Felder mit Vorgaben", () => {
    expect(parseConfig(JSON.stringify({ version: 1, elements: {}, layouts: {} }))).toEqual(emptyConfig());
    expect(emptyConfig().mobileBelow).toBe(DEFAULT_MOBILE_BELOW);
  });

  it("verwirft ungültige Werte für fallback und mobileBelow", () => {
    const raw = JSON.stringify({ ...sampleConfig(), fallback: "zoom", mobileBelow: -5 });
    const config = parseConfig(raw);
    expect(config?.fallback).toBe("scale");
    expect(config?.mobileBelow).toBe(600);
  });

  it("setzt die Basis auf ein vorhandenes Layout", () => {
    const { desktop } = sampleConfig().layouts;
    const raw = JSON.stringify({ ...sampleConfig(), base: "desktop", layouts: { mobile: desktop } });
    expect(parseConfig(raw)?.base).toBe("mobile");
  });
});
