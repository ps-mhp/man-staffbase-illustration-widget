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

import { emptyConfig } from "./model/config";
import { iconSampleConfig, sampleConfig } from "./model/config.testing";
import { illustrationFromTranslated, illustrationToTranslatable, isTranslatedIllustrationHtml } from "./translation-payload";

describe("illustrationToTranslatable", () => {
  const html = illustrationToTranslatable(sampleConfig()) ?? "";

  it("verpackt Alt-Text, Absätze, Beschriftungen und Bild-Alts", () => {
    expect(html.startsWith('<div data-illustration="1">')).toBe(true);
    expect(html).toContain('<p data-field="alt">Aufbau einer Batterie</p>');
    expect(html).toContain('<p data-id="title" data-p="0"><span>Lithium-Ionen</span></p>');
    expect(html).toContain('<p data-id="title" data-p="1"><span>Aufladen </span><span>schnell</span></p>');
    expect(html).toContain('<p data-id="box" data-p="0"><span>Zelle</span></p>');
    expect(html).toContain('<p data-id="photo" data-field="alt">Zellchemie</p>');
  });

  it("maskiert HTML und setzt Zeilenumbrüche als <br>", () => {
    const config = sampleConfig();
    config.elements.title = { type: "text", align: "left", vAlign: "top", paragraphs: [{ style: "Text", runs: [{ text: "<b>&\nzwei" }] }] };
    expect(illustrationToTranslatable(config)).toContain("<span>&lt;b&gt;&amp;<br>zwei</span>");
  });

  it("lässt Icons aus: sie tragen keinen Text", () => {
    expect(illustrationToTranslatable(iconSampleConfig())).toBe(illustrationToTranslatable(sampleConfig()));
    const translated = illustrationFromTranslated(illustrationToTranslatable(iconSampleConfig()) ?? "", iconSampleConfig());
    expect(translated.elements.star).toEqual(iconSampleConfig().elements.star);
  });

  it("liefert ohne Text nichts", () => {
    expect(illustrationToTranslatable(emptyConfig())).toBeNull();
  });
});

describe("illustrationFromTranslated", () => {
  const translate = (html: string): string =>
    html
      .replace("Aufbau einer Batterie", "Battery design")
      .replace("Lithium-Ionen", "Lithium-ion")
      .replace("Aufladen ", "Charge ")
      .replace(">schnell<", ">fast<")
      .replace("Zellchemie", "Cell chemistry");

  it("schreibt die Texte zurück und lässt Formatierung und Layout stehen", () => {
    const translated = illustrationFromTranslated(translate(illustrationToTranslatable(sampleConfig()) ?? ""), sampleConfig());
    expect(translated.altText).toBe("Battery design");
    expect(translated.elements.title).toMatchObject({
      paragraphs: [
        { style: "Head", runs: [{ text: "Lithium-ion" }] },
        { style: "Text", runs: [{ text: "Charge " }, { text: "fast", color: "#FFFFFF", bold: true }] },
      ],
    });
    expect(translated.elements.photo).toMatchObject({ alt: "Cell chemistry" });
    expect(translated.layouts).toEqual(sampleConfig().layouts);
  });

  it("fasst einen Absatz mit anderer Zahl an Spans zu einem Run zusammen", () => {
    const html = '<div data-illustration="1"><p data-id="title" data-p="1"><span>Schnell aufladen</span></p></div>';
    const translated = illustrationFromTranslated(html, sampleConfig());
    expect(translated.elements.title).toMatchObject({
      paragraphs: [{ runs: [{ text: "Lithium-Ionen" }] }, { style: "Text", runs: [{ text: "Schnell aufladen" }] }],
    });
  });

  it("macht aus <br> wieder einen Zeilenumbruch", () => {
    const html = '<div data-illustration="1"><p data-id="box" data-p="0"><span>Zel<br>le</span></p></div>';
    expect(illustrationFromTranslated(html, sampleConfig()).elements.box).toMatchObject({
      label: [{ runs: [{ text: "Zel\nle" }] }],
    });
  });

  it("lässt Fehlendes unverändert", () => {
    expect(illustrationFromTranslated('<div data-illustration="1"></div>', sampleConfig())).toEqual(sampleConfig());
  });
});

describe("isTranslatedIllustrationHtml", () => {
  it("erkennt das eigene Paket", () => {
    expect(isTranslatedIllustrationHtml(illustrationToTranslatable(sampleConfig()) ?? "")).toBe(true);
  });

  it("lehnt HTML ab, das das Kennwort nur als Text oder mit anderem Wert trägt", () => {
    expect(isTranslatedIllustrationHtml("<p>data-illustration</p>")).toBe(false);
    expect(isTranslatedIllustrationHtml('<div data-illustration="0"><p>x</p></div>')).toBe(false);
    expect(isTranslatedIllustrationHtml("<p>Hallo</p>")).toBe(false);
  });
});
