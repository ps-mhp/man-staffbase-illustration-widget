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

/**
 * Rechtwinklige Verbinder beim Anordnen: Wandert nur ein angedocktes Ende,
 * führt das Anordnen den Pfeil selbst neu, damit jede Strecke waagerecht
 * oder senkrecht bleibt. Der Host hat danach nichts mehr zu reparieren.
 */

import { IllustrationConfig, LineContent } from "../model/types";
import {
  ArrangeElement,
  Stamp,
  alignSelection,
  canvasFrame,
  distributeSelection,
  duplicateSelection,
  lineBindings,
  matchSizeSelection,
  rotateSelection,
} from "./arrange-ops";
import { boardConfig, sceneOf } from "./arrange-ops.testing";
import { ConnectElement, isValidElbow, repairedElbow } from "./connect-ops";
import { SceneInput, modelFromScene } from "./model-from-scene";

const STAMP: Stamp = { nonce: () => 7, now: () => 1 };

const select = (...ids: string[]): Record<string, true> => Object.fromEntries(ids.map((id) => [id, true]));
const byId = (elements: readonly ArrangeElement[], id: string): ArrangeElement => {
  const found = elements.find((element) => element.id === id);
  if (found === undefined) throw new Error(`kein Element ${id}`);
  return found;
};

/** Die Tafel aus `arrange-ops.testing.ts`, der Pfeil `link` (a → c) rechtwinklig. */
function elbowBoard(): IllustrationConfig {
  const config = boardConfig();
  const link = config.elements.link as LineContent;
  return { ...config, elements: { ...config.elements, link: { ...link, routing: "elbow" } } };
}

const absolute = (element: ArrangeElement): [number, number][] =>
  (element.points ?? []).map(([px, py]): [number, number] => [element.x + px, element.y + py]);

/** Gültig rechtwinklig, zwischen `start` und `end`, und für den Host nichts mehr zu tun. */
function expectElbow(elements: readonly ArrangeElement[], start: [number, number], end: [number, number]): void {
  const link = byId(elements, "link");
  const points = absolute(link);
  expect(isValidElbow(link.points ?? [])).toBe(true);
  expect(points[0]).toEqual(start);
  expect(points.at(-1)).toEqual(end);
  expect(repairedElbow(link as unknown as ConnectElement, elements as unknown as ConnectElement[])).toBeUndefined();
}

describe("Anordnen mit rechtwinkligen Verbindern", () => {
  const config = elbowBoard();
  const scene = sceneOf(config);
  const frame = canvasFrame(config, "desktop");
  const options = { stamp: STAMP, bindings: lineBindings(config, "desktop") };

  it("geht von einer gültigen rechtwinkligen Szene aus", () => {
    expect(byId(scene, "link")).toMatchObject({ elbowed: true });
    expectElbow(scene, [150, 120], [400, 120]);
  });

  it("führt beim Ausrichten neu, wenn nur ein Ende wandert", () => {
    // a rückt an die Unterkante von d (340): von y 100 auf 300; c bleibt.
    const next = alignSelection(scene, select("a", "d"), "bottom", frame, options);
    expectElbow(next, [150, 320], [400, 120]);
    const points = absolute(byId(next, "link"));
    // Verlässt a waagerecht nach rechts und kommt waagerecht von links an c an.
    expect(points[1]![1]).toBe(320);
    expect(points.at(-2)![1]).toBe(120);
    expect(byId(next, "link")).toMatchObject({
      startBinding: expect.objectContaining({ elementId: "a" }),
      endBinding: expect.objectContaining({ elementId: "c" }),
    });
  });

  it("zählt den neu geführten Pfeil einmal hoch", () => {
    const next = alignSelection(scene, select("a", "d"), "bottom", frame, options);
    expect(byId(next, "link")).toMatchObject({ version: byId(scene, "link").version + 1, versionNonce: 7 });
  });

  it("verschiebt einen Pfeil ganz, wenn beide Enden gleich weit wandern", () => {
    const next = alignSelection(scene, select("a", "c", "d"), "bottom", frame, options);
    expect(byId(next, "link")).toMatchObject({ x: 150, y: 320, points: [[0, 0], [250, 0]] });
  });

  it("führt beim Verteilen neu", () => {
    // a 100, c 100, d 300 → c rückt auf 200; das Ende des Pfeils folgt c.
    const next = distributeSelection(scene, select("a", "c", "d"), "y", options);
    expectElbow(next, [150, 120], [400, 220]);
  });

  it("führt beim Drehen einer angedockten Form neu", () => {
    // a dreht um ihre Mitte (125, 120): der Anfang rechts mittig (150, 120) wandert nach unten mittig (125, 145).
    const next = rotateSelection(scene, select("a"), options);
    expectElbow(next, [125, 145], [400, 120]);
  });

  it("dreht einen Pfeil samt beiden Formen, ohne ihn neu zu führen", () => {
    const next = rotateSelection(scene, select("a", "c", "link"), options);
    // Um 90° gedreht bleibt jede Strecke waagerecht oder senkrecht.
    expect(byId(next, "link").points).toEqual([[0, 0], [0, 250]]);
    expect(isValidElbow(byId(next, "link").points ?? [])).toBe(true);
  });

  it("führt nach gleicher Höhe neu", () => {
    // a wird 60 hoch wie b: der Anfang rechts mittig wandert von y 120 auf 130.
    const next = matchSizeSelection(scene, select("a", "b"), "height", options);
    expectElbow(next, [150, 130], [400, 120]);
  });

  it("kopiert rechtwinklige Pfeile gültig und mit festen Andockpunkten", () => {
    let count = 0;
    const result = duplicateSelection(scene, select("a", "c", "link"), () => `copy${++count}`, { stamp: STAMP });
    const copy = byId(result!.elements, "copy3");
    const original = byId(scene, "link") as ArrangeElement & { startBinding: { fixedPoint?: unknown } };
    expect(copy).toMatchObject({
      elbowed: true,
      startBinding: { elementId: "copy1", fixedPoint: original.startBinding.fixedPoint },
    });
    expect(isValidElbow(copy.points ?? [])).toBe(true);
    expect(repairedElbow(copy as unknown as ConnectElement, result!.elements as unknown as ConnectElement[])).toBeUndefined();
  });

  it("übernimmt den neuen Weg ins Modell und zurück in die Szene (Rundweg)", () => {
    const next = alignSelection(scene, select("a", "d"), "bottom", frame, options);
    const model = modelFromScene(config, "desktop", next as unknown as SceneInput[]);
    expect(model.elements.link).toMatchObject({ routing: "elbow", startBinding: "a", endBinding: "c" });
    expect((model.elements.link as LineContent).points.length).toBeGreaterThan(2);
    const again = sceneOf(model);
    expectElbow(again, [150, 320], [400, 120]);
  });
});
