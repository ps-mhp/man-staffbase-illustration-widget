/**
 * @jest-environment node
 */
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

import { emptyConfig, serializeConfig } from "./model/config";
import { sampleConfig } from "./model/config.testing";
import { IllustrationConfig } from "./model/types";
import { exportIllustration } from "./content-export";

const attrs = (config: IllustrationConfig) => ({ illustration: serializeConfig(config) });

describe("exportIllustration", () => {
  it("liefert Alt-Text als Überschrift und Texte in Ebenen-Reihenfolge", () => {
    expect(exportIllustration(attrs(sampleConfig()))).toEqual({
      markdown: "## Aufbau einer Batterie\n\n- Zelle\n- Lithium-Ionen Aufladen schnell",
      images: [{ src: "https://cdn.example/zelle.png", alt: "Zellchemie" }],
    });
  });

  it("nimmt das Hintergrundbild zuerst und überspringt Bilder ohne Quelle", () => {
    const config = sampleConfig();
    config.layouts.desktop!.background = { image: "https://cdn.example/bg.jpg" };
    config.elements.photo = { type: "image", src: "", alt: "leer" };
    expect(exportIllustration(attrs(config))?.images).toEqual([{ src: "https://cdn.example/bg.jpg" }]);
  });

  it("folgt dem Basis-Layout", () => {
    const config = sampleConfig();
    const desktop = config.layouts.desktop!;
    config.base = "mobile";
    config.layouts = { mobile: { ...desktop, items: [...desktop.items].reverse() } };
    expect(exportIllustration(attrs(config))?.markdown).toBe(
      "## Aufbau einer Batterie\n\n- Lithium-Ionen Aufladen schnell\n- Zelle",
    );
  });

  it("liefert für fehlende, kaputte oder leere Daten nichts", () => {
    expect(exportIllustration({})).toBeNull();
    expect(exportIllustration({ illustration: "kein json" })).toBeNull();
    expect(exportIllustration(attrs(emptyConfig()))).toBeNull();
  });

  it("meldet sich unter dem Tag des Widgets an", () => {
    expect(globalThis.__MAN_CONTENT_EXPORT__?.exporters["illustration-widget"]).toBe(exportIllustration);
  });
});
