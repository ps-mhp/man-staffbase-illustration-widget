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

import React from "react";
import { act, render, screen } from "@testing-library/react";

import { SAMPLE_ICON, iconSampleConfig, sampleConfig } from "../model/config.testing";
import { IllustrationConfig, Layout } from "../model/types";
import { IllustrationSvg } from "./illustration-svg";

function desktopOf(config: IllustrationConfig): Layout {
  const layout = config.layouts.desktop;
  if (layout === undefined) throw new Error("sampleConfig ohne Desktop-Layout");
  return layout;
}

function renderSvg(
  config: IllustrationConfig = sampleConfig(),
  props: { decorative?: boolean; naturalSize?: boolean; lang?: string } = {},
) {
  return render(<IllustrationSvg config={config} layout={desktopOf(config)} {...props} />).container;
}

describe("IllustrationSvg", () => {
  it("setzt viewBox und Alt-Text", () => {
    renderSvg();
    const svg = screen.getByRole("img", { name: "Aufbau einer Batterie" });
    expect(svg).toHaveAttribute("viewBox", "0 0 1000 500");
  });

  it("zeichnet die Elemente in der Ebenen-Reihenfolge des Layouts", () => {
    const ids = Array.from(renderSvg().querySelectorAll("[data-id]")).map((node) => node.getAttribute("data-id"));
    expect(ids).toEqual(["photo", "box", "arrow", "title"]);
  });

  it("ignoriert Gruppen und Sperre: dieselbe Zeichnung wie ohne", () => {
    const plain = renderSvg().innerHTML;
    const base = sampleConfig();
    const grouped: IllustrationConfig = {
      ...base,
      layouts: {
        desktop: {
          ...desktopOf(base),
          items: desktopOf(base).items.map((item) => ({ ...item, groupIds: ["g"], locked: true })),
        },
      },
    };
    expect(renderSvg(grouped).innerHTML).toBe(plain);
  });

  it("zeichnet Icons aus der gespeicherten Zeichnung, gedreht und in ihrer Farbe", () => {
    const container = renderSvg(iconSampleConfig());
    const group = container.querySelector('[data-id="star"]')!;
    expect(group).toHaveAttribute("transform", "rotate(30 624 224)");
    const icon = group.querySelector("svg")!;
    expect(icon).toHaveAttribute("viewBox", "0 0 16 16");
    expect(icon).toHaveAttribute("x", "600");
    expect(icon).toHaveAttribute("y", "200");
    expect(icon).toHaveAttribute("width", "48");
    expect(icon).toHaveAttribute("height", "48");
    expect(icon).toHaveAttribute("fill", "#4B96D2");
    expect(icon).toHaveAttribute("preserveAspectRatio", "xMidYMid meet");
    // Dekorativ: den Namen trägt der Alt-Text der ganzen Grafik.
    expect(icon).toHaveAttribute("aria-hidden", "true");
    const paths = Array.from(icon.querySelectorAll("path"));
    expect(paths.map((path) => path.getAttribute("d"))).toEqual(SAMPLE_ICON.paths.map((path) => path.d));
    expect(paths.map((path) => path.getAttribute("fill-rule"))).toEqual([null, "evenodd"]);
  });

  it("übergeht beschädigte Icons, ohne abzubrechen", () => {
    const config = iconSampleConfig();
    const broken: IllustrationConfig = {
      ...config,
      elements: { ...config.elements, star: { ...SAMPLE_ICON, paths: "M0 0" as never } },
    };
    const container = renderSvg(broken);
    expect(container.querySelector('[data-id="star"] svg')).toBeNull();
    expect(container.querySelector('[data-id="box"]')).not.toBeNull();
  });

  it("zeichnet nur gültige Farben (#RGB, #RRGGBB, transparent); andere fallen weg oder auf die Vorgabe", () => {
    const base = iconSampleConfig();
    const hostile = "url(https://evil.example/pixel)";
    const config: IllustrationConfig = {
      ...base,
      elements: {
        ...base.elements,
        box: { type: "rect", fill: hostile, stroke: "#E40045;stroke:red", strokeWidth: 2 },
        arrow: { type: "arrow", points: [[0, 0.5], [1, 0.5]], stroke: hostile, strokeWidth: 2, endArrow: true },
        star: { ...SAMPLE_ICON, color: hostile },
      },
      layouts: { desktop: { ...desktopOf(base), background: { color: hostile } } },
    };
    const container = renderSvg(config);
    expect(container.querySelector('[data-id="box"] rect')).toHaveAttribute("fill", "none");
    expect(container.querySelector('[data-id="box"] rect')).toHaveAttribute("stroke", "none");
    expect(container.querySelector('[data-id="arrow"] path')).toHaveAttribute("stroke", "#000000");
    expect(container.querySelector('[data-id="arrow"] polygon')).toHaveAttribute("fill", "#000000");
    expect(container.querySelector('[data-id="star"] svg')).not.toHaveAttribute("fill");
    expect(container.querySelector("rect.illustration__bg")).toBeNull();
    expect(container.innerHTML).not.toContain("evil.example");
  });

  it("dreht um den Mittelpunkt der Box", () => {
    const container = renderSvg();
    expect(container.querySelector('[data-id="title"]')).toHaveAttribute("transform", "rotate(-26 200 50)");
    expect(container.querySelector('[data-id="box"]')).not.toHaveAttribute("transform");
  });

  it("zeichnet den Hintergrund", () => {
    expect(renderSvg().querySelector("rect.illustration__bg")).toHaveAttribute("fill", "#303C49");
  });

  it("zeichnet Pfeile als Pfad mit Spitze als Polygon", () => {
    const arrow = renderSvg().querySelector('[data-id="arrow"]');
    expect(arrow?.querySelector("path")).toHaveAttribute("d", "M300 150 L400 150");
    expect(arrow?.querySelector("polygon")).toHaveAttribute("points", "400,150 392,154 392,146");
  });

  it("zeichnet rechtwinklige Verbinder als Polylinie mit runden Ecken wie Excalidraw", () => {
    const config = sampleConfig();
    config.elements.arrow = {
      type: "arrow",
      points: [[0, 0], [0.5, 0], [0.5, 1], [1, 1]],
      stroke: "#303C49",
      strokeWidth: 2,
      endArrow: true,
      routing: "elbow",
    };
    const arrow = renderSvg(config).querySelector('[data-id="arrow"]');
    // Box 300,140 100×20: Ecken bei (350,140) und (350,160); 20 px senkrecht → Radius 10.
    expect(arrow?.querySelector("path")).toHaveAttribute("d", "M300 140 L340 140 Q350 140 350 150 Q350 160 360 160 L400 160");
    // Die Spitze folgt der letzten Strecke.
    expect(arrow?.querySelector("polygon")).toHaveAttribute("points", "400,160 392,164 392,156");
  });

  it("zeichnet gerade Verbinder mit mehreren Punkten weiter mit Ecken", () => {
    const config = sampleConfig();
    config.elements.arrow = { type: "line", points: [[0, 0], [0.5, 1], [1, 0]], stroke: "#303C49", strokeWidth: 2 };
    const arrow = renderSvg(config).querySelector('[data-id="arrow"]');
    expect(arrow?.querySelector("path")).toHaveAttribute("d", "M300 140 L350 160 L400 140");
  });

  it("zeichnet Bilder nur mit Quelle", () => {
    expect(renderSvg().querySelector('[data-id="photo"] image')).toHaveAttribute("href", "https://cdn.example/zelle.png");
    const config = sampleConfig();
    config.elements.photo = { type: "image", src: "", alt: "" };
    expect(renderSvg(config).querySelector('[data-id="photo"] image')).toBeNull();
  });

  it("setzt Texte als echte Absätze mit Stil aus den Daten", () => {
    renderSvg();
    // Absatzstil sitzt am <p>; jsdom vererbt font-size/-weight nicht an den <span>.
    expect(screen.getByText("Lithium-Ionen").closest("p")).toHaveStyle({ fontSize: "22px", fontWeight: "700" });
    expect(screen.getByText("schnell")).toHaveStyle({ color: "#FFFFFF", fontWeight: "700" });
  });

  it("vergrößert Text mit fontScale", () => {
    const config = sampleConfig();
    const desktop = desktopOf(config);
    desktop.items = desktop.items.map((item) => (item.id === "title" ? { ...item, fontScale: 2 } : item));
    renderSvg(config);
    expect(screen.getByText("Lithium-Ionen").closest("p")).toHaveStyle({ fontSize: "44px" });
  });

  it("zentriert die Beschriftung einer Form", () => {
    renderSvg();
    const label = screen.getByText("Zelle").closest(".illustration__text");
    expect(label).toHaveClass("illustration__text--middle");
    expect(label).toHaveStyle({ textAlign: "center" });
  });

  it("ist als Vorschau für Screenreader ausgeblendet", () => {
    const svg = renderSvg(sampleConfig(), { decorative: true }).querySelector("svg");
    expect(svg).not.toHaveAttribute("role");
    expect(svg).toHaveAttribute("aria-hidden", "true");
  });

  it.each(["", "   "])("ist ohne Alt-Text für Screenreader ausgeblendet (%p)", (altText) => {
    const svg = renderSvg({ ...sampleConfig(), altText }).querySelector("svg");
    expect(svg).not.toHaveAttribute("role");
    expect(svg).not.toHaveAttribute("aria-label");
    expect(svg).toHaveAttribute("aria-hidden", "true");
  });

  it("hat in natürlicher Größe feste Maße", () => {
    const svg = renderSvg(sampleConfig(), { naturalSize: true }).querySelector("svg");
    expect(svg).toHaveStyle({ width: "1000px", height: "500px" });
  });

  it("schneidet Text nicht an seinem Rahmen ab", () => {
    for (const box of Array.from(renderSvg().querySelectorAll("foreignObject"))) {
      expect(box).toHaveAttribute("overflow", "visible");
    }
  });

  it("setzt die Inhaltssprache an jeden Textcontainer (Silbentrennung)", () => {
    const boxes = Array.from(renderSvg(sampleConfig(), { lang: "fr-FR" }).querySelectorAll(".illustration__text"));
    expect(boxes).toHaveLength(2);
    for (const box of boxes) expect(box).toHaveAttribute("lang", "fr-FR");
  });

  it("erbt ohne Inhaltssprache die Sprache der Seite", () => {
    for (const box of Array.from(renderSvg().querySelectorAll(".illustration__text"))) {
      expect(box).not.toHaveAttribute("lang");
    }
  });

  it("fasst die Absätze in einen Inhaltsblock, den die Ausrichtung verschiebt", () => {
    renderSvg();
    const content = screen.getByText("Lithium-Ionen").closest("p")?.parentElement;
    expect(content).toHaveClass("illustration__content");
    expect(content?.parentElement).toHaveClass("illustration__text--top");
  });
});

/**
 * Gefälschtes Layout: Box = Elternteil von `.illustration__content`, Inhalt ist
 * 1,5 × Summe der Zeilenhöhen hoch. Ohne `layout` ist alles 0 wie in jsdom.
 */
describe("IllustrationSvg – Einpassen", () => {
  let layout = false;
  let lines = 1.5;
  let svgWidth = 0;
  let cssZoom = 1;
  let resolveFonts: () => void = () => undefined;
  const listeners = new Map<string, () => void>();
  const restore: Array<() => void> = [];

  function fake<T extends object>(proto: T, key: string, get: (this: HTMLElement) => number) {
    const original = Object.getOwnPropertyDescriptor(proto, key);
    Object.defineProperty(proto, key, {
      configurable: true,
      get(this: HTMLElement) {
        return layout ? get.call(this) : 0;
      },
    });
    restore.push(() => original && Object.defineProperty(proto, key, original));
  }

  function contentHeight(element: HTMLElement): number {
    return Array.from(element.children).reduce((sum, p) => sum + parseFloat((p as HTMLElement).style.lineHeight) * lines, 0);
  }

  beforeEach(() => {
    layout = false;
    lines = 1.5;
    svgWidth = 0;
    cssZoom = 1;
    listeners.clear();
    const fonts = {
      ready: new Promise<void>((resolve) => (resolveFonts = resolve)),
      addEventListener: jest.fn((type: string, listener: () => void) => listeners.set(type, listener)),
      removeEventListener: jest.fn((type: string) => listeners.delete(type)),
    };
    Object.defineProperty(document, "fonts", { configurable: true, value: fonts });
    fake(Element.prototype, "clientWidth", function () {
      return this.querySelector(":scope > .illustration__content") ? 300 : 0;
    });
    fake(Element.prototype, "clientHeight", function () {
      return this.querySelector(":scope > .illustration__content") ? 60 : 0;
    });
    fake(Element.prototype, "scrollWidth", function () {
      return this.classList.contains("illustration__content") ? 300 : 0;
    });
    const rect = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function (this: Element) {
      // Wie Chrome: getBoundingClientRect enthält CSS-`zoom`, clientWidth nicht.
      return this instanceof SVGSVGElement ? ({ width: svgWidth * cssZoom } as DOMRect) : rect.call(this);
    };
    restore.push(() => (Element.prototype.getBoundingClientRect = rect));
    const clientWidth = Object.getOwnPropertyDescriptor(Element.prototype, "clientWidth");
    Object.defineProperty(SVGSVGElement.prototype, "clientWidth", { configurable: true, get: () => svgWidth });
    restore.push(() => {
      delete (SVGSVGElement.prototype as { clientWidth?: number }).clientWidth;
      if (clientWidth) Object.defineProperty(Element.prototype, "clientWidth", clientWidth);
    });
    fake(HTMLElement.prototype, "offsetHeight", function () {
      return this.classList.contains("illustration__content") ? contentHeight(this) : 0;
    });
  });

  afterEach(() => {
    restore.splice(0).forEach((undo) => undo());
    delete (document as { fonts?: unknown }).fonts;
  });

  const titleBox = () => screen.getByText("Lithium-Ionen").closest("foreignObject");
  const headSize = () => parseFloat(screen.getByText("Lithium-Ionen").closest("p")?.style.fontSize ?? "");

  it("passt ohne Layout nichts an", () => {
    renderSvg();
    expect(headSize()).toBe(22);
  });

  it("verkleinert zu hohen Text, sobald die Schriften geladen sind", async () => {
    renderSvg();
    layout = true;
    await act(async () => resolveFonts());
    // (26 + 18) × 1,5 = 66 > 60 → Faktor ≈ 0,91.
    expect(headSize()).toBeLessThan(22);
    expect(headSize()).toBeGreaterThan(22 * 0.9);
    expect(titleBox()).toHaveAttribute("data-fit", String(Math.round((headSize() / 22) * 100) / 100));
    expect(titleBox()).not.toHaveAttribute("data-overflow");
  });

  it("markiert Text, der auch verkleinert nicht passt, und kennzeichnet passende nicht", async () => {
    lines = 5;
    renderSvg();
    layout = true;
    await act(async () => resolveFonts());
    expect(headSize()).toBe(22 * 0.75);
    expect(titleBox()).toHaveAttribute("data-overflow", "true");
    const label = screen.getByText("Zelle").closest("foreignObject");
    // 18 × 5 = 90 > 60 → auch die Beschriftung läuft über
    expect(label).toHaveAttribute("data-overflow", "true");
  });

  it("verkleinert nie unter 11 px auf dem Bildschirm", async () => {
    // Fläche 1000 breit, gezeichnet 500: 14 px × 0,5 = 7 px – schon zu klein.
    svgWidth = 500;
    renderSvg();
    layout = true;
    await act(async () => resolveFonts());
    expect(headSize()).toBe(22);
    expect(titleBox()).toHaveAttribute("data-overflow", "true");
    expect(titleBox()).not.toHaveAttribute("data-fit");
  });

  it("hebt die Untergrenze an, damit die kleinste Schrift 11 px bleibt", async () => {
    // gezeichnet 1000 → Skala 1; kleinste Schrift 14 px → Untergrenze 11/14 ≈ 0,786
    svgWidth = 1000;
    lines = 5;
    renderSvg();
    layout = true;
    await act(async () => resolveFonts());
    expect(headSize()).toBeCloseTo(22 * (11 / 14), 1);
  });

  it("rechnet mit der Breite ohne den zoom der Editor-Vorschau", async () => {
    // Vorschau verkleinert das Gerät per `zoom: 0.5`; auf der Seite ist die Grafik 1000 px breit.
    svgWidth = 1000;
    cssZoom = 0.5;
    lines = 5;
    renderSvg();
    layout = true;
    await act(async () => resolveFonts());
    expect(headSize()).toBeCloseTo(22 * (11 / 14), 1);
  });

  it("meldet nach dem Abbau keinen Zwischenstand mehr", async () => {
    const onFitChange = jest.fn();
    const config = sampleConfig();
    const view = render(<IllustrationSvg config={config} layout={desktopOf(config)} onFitChange={onFitChange} />);
    layout = true;
    await act(async () => resolveFonts());
    expect(onFitChange).toHaveBeenLastCalledWith({ shrunk: 1, overflowing: 0 });
    onFitChange.mockClear();
    view.unmount();
    await act(async () => undefined);
    expect(onFitChange).not.toHaveBeenCalled();
  });

  it("meldet verkleinerte und überlaufende Texte", async () => {
    const onFitChange = jest.fn();
    render(<IllustrationSvg config={sampleConfig()} layout={desktopOf(sampleConfig())} onFitChange={onFitChange} />);
    layout = true;
    await act(async () => resolveFonts());
    expect(onFitChange).toHaveBeenLastCalledWith({ shrunk: 1, overflowing: 0 });
  });

  it("passt nach jedem nachgeladenen Schriftschnitt neu ein", () => {
    const { unmount } = render(<IllustrationSvg config={sampleConfig()} layout={desktopOf(sampleConfig())} />);
    layout = true;
    act(() => listeners.get("loadingdone")?.());
    expect(headSize()).toBeLessThan(22);
    unmount();
    expect(listeners.has("loadingdone")).toBe(false);
  });

  it("passt neu ein, wenn die Grafik wieder sichtbar wird", () => {
    let observe: ((entries: { contentRect: { width: number } }[]) => void) | undefined;
    const original = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
      constructor(callback: typeof observe) {
        observe = callback;
      }
      observe(): void {}
      disconnect(): void {}
    } as unknown as typeof ResizeObserver;
    try {
      renderSvg();
      act(() => observe?.([{ contentRect: { width: 0 } }]));
      layout = true;
      act(() => observe?.([{ contentRect: { width: 800 } }]));
      expect(headSize()).toBeLessThan(22);
    } finally {
      globalThis.ResizeObserver = original;
    }
  });
});
