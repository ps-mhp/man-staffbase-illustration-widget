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

import { IconContent, IllustrationConfig } from "./types";

/** Kleine, vollständige Grafik: je ein Element jeder Art, nur Desktop. */
export function sampleConfig(): IllustrationConfig {
  return {
    version: 1,
    base: "desktop",
    elements: {
      title: {
        type: "text",
        paragraphs: [
          { style: "Head", runs: [{ text: "Lithium-Ionen" }] },
          { style: "Text", runs: [{ text: "Aufladen " }, { text: "schnell", color: "#FFFFFF", bold: true }] },
        ],
        align: "left",
        vAlign: "top",
      },
      box: {
        type: "rect",
        fill: "#E40045",
        stroke: "#000000",
        strokeWidth: 2,
        radius: 4,
        label: [{ style: "Text", runs: [{ text: "Zelle" }] }],
      },
      arrow: { type: "arrow", points: [[0, 0.5], [1, 0.5]], stroke: "#303C49", strokeWidth: 2, endArrow: true },
      photo: { type: "image", src: "https://cdn.example/zelle.png", alt: "Zellchemie" },
    },
    layouts: {
      desktop: {
        width: 1000,
        height: 500,
        background: { color: "#303C49" },
        items: [
          { id: "photo", x: 100, y: 100, w: 200, h: 100, rotation: 0 },
          { id: "box", x: 400, y: 100, w: 100, h: 50, rotation: 0 },
          { id: "arrow", x: 300, y: 140, w: 100, h: 20, rotation: 0 },
          { id: "title", x: 50, y: 20, w: 300, h: 60, rotation: -26 },
        ],
      },
    },
    textStyles: {
      Head: { fontSize: 22, lineHeight: 26, fontWeight: 700, color: "#ACB1B6", letterSpacing: 0.015 },
      Text: { fontSize: 14, lineHeight: 18, fontWeight: 400, color: "#000000" },
    },
    fallback: "scale",
    mobileBelow: 600,
    altText: "Aufbau einer Batterie",
  };
}

/** Ein Stern-Icon mit zwei Pfaden, einer davon `evenodd`. */
export const SAMPLE_ICON: IconContent = {
  type: "icon",
  icon: "shape/stern",
  color: "#4B96D2",
  viewBox: "0 0 16 16",
  paths: [{ d: "M8 0L16 8L8 16L0 8Z" }, { d: "M7 7H9V9H7Z", evenOdd: true }],
};

/** `sampleConfig` mit dem Icon `star` (48 × 48) zuoberst. */
export function iconSampleConfig(): IllustrationConfig {
  const config = sampleConfig();
  const desktop = config.layouts.desktop!;
  return {
    ...config,
    elements: { ...config.elements, star: SAMPLE_ICON },
    layouts: { desktop: { ...desktop, items: [...desktop.items, { id: "star", x: 600, y: 200, w: 48, h: 48, rotation: 30 }] } },
  };
}
