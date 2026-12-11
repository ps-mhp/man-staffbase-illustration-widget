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
import { render } from "@testing-library/react";

import { CI_COLORS } from "../model/colors";
import { BLOCKS, BlockKind } from "./block-ops";
import { BlockPreview } from "./block-preview";

function preview(kind: BlockKind): SVGSVGElement {
  const { container } = render(<BlockPreview kind={kind} />);
  return container.querySelector("svg[data-block-preview]")!;
}

describe("BlockPreview", () => {
  it.each(BLOCKS.map((block) => block.kind))("zeichnet %s als kleine, dekorative Kachel", (kind) => {
    const svg = preview(kind);
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("data-block-preview", kind);
    expect(svg).toHaveAttribute("width", "56");
    expect(svg).toHaveAttribute("height", "36");
    expect(svg.getAttribute("viewBox")).toMatch(/^-?[\d.]+ -?[\d.]+ [\d.]+ [\d.]+$/);
    expect(svg.querySelectorAll("[data-part]").length).toBeGreaterThan(1);
  });

  it("zeichnet die Schrittkette aus ihren Teilen: Kreise, Pfeile und Textbalken", () => {
    const svg = preview("schrittkette");
    expect(svg.querySelectorAll('ellipse[data-part="ellipse"]')).toHaveLength(3);
    expect(svg.querySelectorAll('polyline[data-part="arrow"]')).toHaveLength(2);
    expect(svg.querySelectorAll('[data-part="text"] rect').length).toBeGreaterThanOrEqual(6);
    expect(svg.querySelector("ellipse")).toHaveAttribute("fill", CI_COLORS["MAN-Rot"]);
  });

  it("zeichnet das Icon der Icon-Kachel aus seinen Pfaden", () => {
    const icon = preview("icon-kachel").querySelector('svg[data-part="icon"]')!;
    expect(icon).toHaveAttribute("fill", CI_COLORS["MAN-Rot"]);
    expect(icon.querySelectorAll("path").length).toBeGreaterThan(0);
  });
});
