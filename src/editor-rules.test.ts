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

import { sampleConfig } from "./model/config.testing";
import { IllustrationConfig } from "./model/types";
import { illustrationChangesStatus } from "./editor-rules";

const saved = sampleConfig();

function edit(change: (config: IllustrationConfig) => void): IllustrationConfig {
  const draft = sampleConfig();
  change(draft);
  return draft;
}

describe("illustrationChangesStatus", () => {
  it("meldet nichts ohne Änderung, auch bei anderer Reihenfolge der Schlüssel", () => {
    expect(illustrationChangesStatus(sampleConfig(), saved)).toBeUndefined();
    const reordered = edit((config) => {
      const { radius, fill, ...rest } = config.elements.box as { radius: number; fill: string };
      config.elements.box = { ...rest, radius, fill } as IllustrationConfig["elements"][string];
    });
    expect(illustrationChangesStatus(reordered, saved)).toBeUndefined();
  });

  it("zählt ein verschobenes Element", () => {
    const draft = edit((config) => {
      config.layouts.desktop!.items[1]!.x = 420;
    });
    expect(illustrationChangesStatus(draft, saved)).toBe("1 Element geändert");
  });

  it("zählt geänderte und gelöschte Elemente", () => {
    const draft = edit((config) => {
      delete config.elements.arrow;
      config.layouts.desktop!.items = config.layouts.desktop!.items.filter((item) => item.id !== "arrow");
      config.elements.title = { ...config.elements.title, align: "center" } as IllustrationConfig["elements"][string];
    });
    expect(illustrationChangesStatus(draft, saved)).toBe("2 Elemente geändert");
  });

  it("zählt ein Element, das nur im Mobil-Layout liegt", () => {
    const draft = edit((config) => {
      config.layouts.mobile = { width: 390, height: 600, items: [{ id: "box", x: 0, y: 0, w: 100, h: 50, rotation: 0 }] };
    });
    expect(illustrationChangesStatus(draft, saved)).toBe("1 Element geändert");
  });

  it("nennt sonstige Änderungen Einstellungen", () => {
    expect(illustrationChangesStatus(edit((config) => void (config.altText = "Neu")), saved)).toBe(
      "Einstellungen geändert",
    );
    expect(
      illustrationChangesStatus(edit((config) => void (config.layouts.desktop!.width = 1200)), saved),
    ).toBe("Einstellungen geändert");
  });

  it("hängt Bilder ohne Datei an", () => {
    const one = edit((config) => {
      config.elements.photo = { type: "image", src: "", alt: "Zellchemie" };
    });
    expect(illustrationChangesStatus(one, saved)).toBe("1 Element geändert · 1 Bild ohne Datei");
    const two = edit((config) => {
      config.elements.photo = { type: "image", src: "", alt: "Zellchemie" };
      config.elements.neu = { type: "image", src: "", alt: "" };
      config.layouts.desktop!.items.push({ id: "neu", x: 0, y: 0, w: 10, h: 10, rotation: 0 });
    });
    expect(illustrationChangesStatus(two, saved)).toBe("2 Elemente geändert · 2 Bilder ohne Datei");
  });
});
