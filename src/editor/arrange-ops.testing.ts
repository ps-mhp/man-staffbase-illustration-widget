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

/** Eine Tafel zum Anordnen für Tests: Formen, Beschriftung, Pfeil und Linie mit Bindungen. */

import { sampleConfig } from "../model/config.testing";
import { IllustrationConfig, ShapeContent } from "../model/types";
import { ArrangeElement } from "./arrange-ops";
import { sceneFromModel } from "./scene-from-model";

const rect = (fill: string, label?: string): ShapeContent => ({
  type: "rect",
  fill,
  ...(label !== undefined ? { label: [{ style: "Text", runs: [{ text: label }] }] } : {}),
});

/**
 * Vier Rechtecke a–d (b mit Beschriftung „Zelle“), ein Pfeil `link` von a
 * nach c und eine Linie `wire` von b nach d.
 */
export function boardConfig(): IllustrationConfig {
  const base = sampleConfig();
  return {
    ...base,
    elements: {
      a: rect("#E40045"),
      b: rect("#303C49", "Zelle"),
      c: rect("#ACB1B6"),
      d: rect("#FFFFFF"),
      link: {
        type: "arrow",
        points: [[0, 0], [1, 0]],
        stroke: "#000000",
        strokeWidth: 2,
        endArrow: true,
        startBinding: "a",
        endBinding: "c",
      },
      wire: { type: "line", points: [[0, 0], [1, 1]], stroke: "#000000", strokeWidth: 1, startBinding: "b", endBinding: "d" },
    },
    layouts: {
      desktop: {
        width: 1000,
        height: 500,
        items: [
          { id: "a", x: 100, y: 100, w: 50, h: 40, rotation: 0 },
          { id: "b", x: 200, y: 200, w: 100, h: 60, rotation: 0 },
          { id: "c", x: 400, y: 100, w: 80, h: 40, rotation: 0 },
          { id: "d", x: 600, y: 300, w: 40, h: 40, rotation: 0 },
          { id: "link", x: 150, y: 120, w: 250, h: 0, rotation: 0 },
          { id: "wire", x: 300, y: 230, w: 300, h: 90, rotation: 0 },
        ],
      },
    },
  };
}

/**
 * Die Szene eines Modells, wie der Host sie einspielt: mit Versionsfeldern, und
 * wie `restoreElements(…, { repairBindings: true })` ohne Bindungen an Linien.
 */
export const sceneOf = (config: IllustrationConfig): ArrangeElement[] =>
  sceneFromModel(config, "desktop").elements.map(
    (element) =>
      ({
        version: 1,
        versionNonce: 1,
        ...element,
        ...(element.type === "line" ? { startBinding: null, endBinding: null } : {}),
      }) as unknown as ArrangeElement,
  );

/** Die Tafel, `ids` je mit den Gruppen `groupIds` (innerste zuerst); `locked` sperrt Elemente. */
export function groupedBoard(groups: Record<string, string[]>, locked: readonly string[] = []): IllustrationConfig {
  const config = boardConfig();
  const layout = config.layouts.desktop!;
  return {
    ...config,
    layouts: {
      desktop: {
        ...layout,
        items: layout.items.map((item) => ({
          ...item,
          ...(groups[item.id] !== undefined ? { groupIds: groups[item.id] } : {}),
          ...(locked.includes(item.id) ? { locked: true } : {}),
        })),
      },
    },
  };
}
