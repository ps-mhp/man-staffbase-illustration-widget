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

import { emptyConfig } from "../model/config";
import { sampleConfig } from "../model/config.testing";
import { IllustrationConfig } from "../model/types";
import { chooseLayout, minWidthFor, smallestFontPx } from "./choose-layout";

function withMobile(config: IllustrationConfig = sampleConfig()): IllustrationConfig {
  const desktop = config.layouts.desktop;
  if (desktop === undefined) throw new Error("ohne Desktop");
  return { ...config, layouts: { desktop, mobile: { ...desktop, width: 400, height: 900 } } };
}

describe("smallestFontPx / minWidthFor", () => {
  it("nimmt die kleinste Schrift samt fontScale", () => {
    const config = sampleConfig();
    const desktop = config.layouts.desktop!;
    expect(smallestFontPx(config, desktop)).toBe(14);
    expect(minWidthFor(config, desktop)).toBeCloseTo(785.71, 2);
  });

  it("ist ohne Text 0", () => {
    const config = sampleConfig();
    const desktop = { ...config.layouts.desktop!, items: config.layouts.desktop!.items.filter((item) => item.id === "photo") };
    expect(smallestFontPx(config, desktop)).toBeNull();
    expect(minWidthFor(config, desktop)).toBe(0);
  });
});

describe("chooseLayout", () => {
  it("liefert ohne Layout nichts", () => {
    expect(chooseLayout(emptyConfig(), 800)).toBeNull();
  });

  it("nimmt das einzige Layout bei jeder Breite", () => {
    expect(chooseLayout(sampleConfig(), 300)).toMatchObject({ mode: "inline", breakpoint: "desktop" });
    const onlyMobile = { ...sampleConfig(), base: "mobile" as const, layouts: { mobile: sampleConfig().layouts.desktop } };
    expect(chooseLayout(onlyMobile, 1200)).toMatchObject({ breakpoint: "mobile" });
  });

  it("wechselt unter mobileBelow auf Mobil", () => {
    expect(chooseLayout(withMobile(), 599)?.breakpoint).toBe("mobile");
    expect(chooseLayout(withMobile(), 600)?.breakpoint).toBe("desktop");
    expect(chooseLayout({ ...withMobile(), mobileBelow: 800 }, 700)?.breakpoint).toBe("mobile");
  });

  it("nimmt ungemessen (Breite 0) Desktop", () => {
    expect(chooseLayout(withMobile(), 0)?.breakpoint).toBe("desktop");
  });

  it("zeigt den Link nur bei fallback link und zu schmaler Breite", () => {
    const link = { ...sampleConfig(), fallback: "link" as const };
    expect(chooseLayout(link, 700)?.mode).toBe("link");
    expect(chooseLayout(link, 800)?.mode).toBe("inline");
    expect(chooseLayout(link, 0)?.mode).toBe("inline");
    expect(chooseLayout(sampleConfig(), 300)?.mode).toBe("inline");
  });
});
