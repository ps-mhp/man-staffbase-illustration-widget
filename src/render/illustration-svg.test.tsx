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
import { render, screen } from "@testing-library/react";

import { sampleConfig } from "../model/config.testing";
import { IllustrationConfig, Layout } from "../model/types";
import { IllustrationSvg } from "./illustration-svg";

function desktopOf(config: IllustrationConfig): Layout {
  const layout = config.layouts.desktop;
  if (layout === undefined) throw new Error("sampleConfig ohne Desktop-Layout");
  return layout;
}

function renderSvg(config: IllustrationConfig = sampleConfig(), props: { decorative?: boolean; naturalSize?: boolean } = {}) {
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
});
