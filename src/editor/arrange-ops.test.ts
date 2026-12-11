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

import { IllustrationConfig, LayoutItem, LineContent, ShapeContent } from "../model/types";
import {
  ArrangeElement,
  Stamp,
  alignSelection,
  arrangeAvailability,
  arrangeUnits,
  canvasFrame,
  deleteSelection,
  distributeSelection,
  duplicateSelection,
  lineBindings,
  matchSizeSelection,
  reorderSelection,
  resizedTexts,
  rotateSelection,
} from "./arrange-ops";
import { SceneInput, modelFromScene } from "./model-from-scene";
import { boardConfig, groupedBoard, sceneOf } from "./arrange-ops.testing";
import { BG_IMAGE_ID, CANVAS_ID, labelIdOf } from "./scene-from-model";

const STAMP: Stamp = { nonce: () => 7, now: () => 1 };

const select = (...ids: string[]): Record<string, true> => Object.fromEntries(ids.map((id) => [id, true]));
const ids = (elements: readonly ArrangeElement[]): string[] =>
  elements.filter((element) => !element.isDeleted).map((element) => element.id);
const byId = (elements: readonly ArrangeElement[], id: string): ArrangeElement => {
  const found = elements.find((element) => element.id === id);
  if (found === undefined) throw new Error(`kein Element ${id}`);
  return found;
};

/** Szene → Modell → Szene: was die Seite nach der Änderung zeichnet. */
const modelOf = (config: IllustrationConfig, elements: readonly ArrangeElement[]): IllustrationConfig =>
  modelFromScene(config, "desktop", elements as unknown as SceneInput[]);
const itemOf = (config: IllustrationConfig, id: string): LayoutItem => {
  const found = config.layouts.desktop!.items.find((item) => item.id === id);
  if (found === undefined) throw new Error(`kein Eintrag ${id}`);
  return found;
};

describe("arrangeUnits", () => {
  it("nimmt Gewähltes elementweise, Beschriftungen als ihre Form, nie Gesperrtes oder Gelöschtes", () => {
    const scene = sceneOf(boardConfig()).map((element) => (element.id === "d" ? { ...element, isDeleted: true } : element));
    expect(arrangeUnits(scene, select("c", labelIdOf("b"), "a", CANVAS_ID, "d"))).toEqual(["a", "b", "c"]);
    expect(arrangeUnits(scene, select(labelIdOf("b"), "b"))).toEqual(["b"]);
  });
});

describe("reorderSelection", () => {
  const config = boardConfig();
  const scene = sceneOf(config);
  const order = (elements: readonly ArrangeElement[]): string[] =>
    ids(elements).filter((id) => ["a", "b", labelIdOf("b"), "c", "d"].includes(id) || id === CANVAS_ID || id === BG_IMAGE_ID);

  it("bringt ganz nach vorn und ganz nach hinten, die Fläche bleibt unten", () => {
    expect(order(reorderSelection(scene, select("a"), "front", { stamp: STAMP }))).toEqual([
      CANVAS_ID, "b", labelIdOf("b"), "c", "d", "a",
    ]);
    expect(order(reorderSelection(scene, select("c"), "back", { stamp: STAMP }))).toEqual([
      CANVAS_ID, "c", "a", "b", labelIdOf("b"), "d",
    ]);
  });

  it("geht eine Ebene vor oder zurück, die Beschriftung wandert mit ihrer Form", () => {
    expect(order(reorderSelection(scene, select("b"), "forward", { stamp: STAMP }))).toEqual([
      CANVAS_ID, "a", "c", "b", labelIdOf("b"), "d",
    ]);
    expect(order(reorderSelection(scene, select("c"), "backward", { stamp: STAMP }))).toEqual([
      CANVAS_ID, "a", "c", "b", labelIdOf("b"), "d",
    ]);
    expect(order(reorderSelection(scene, select("a", "b"), "forward", { stamp: STAMP }))).toEqual([
      CANVAS_ID, "c", "a", "b", labelIdOf("b"), "d",
    ]);
  });

  it("überspringt gelöschte Elemente und bleibt oben bzw. unten stehen", () => {
    const withDeleted = scene.map((element) => (element.id === "c" ? { ...element, isDeleted: true } : element));
    const forward = reorderSelection(withDeleted, select("b"), "forward", { stamp: STAMP });
    expect(ids(forward).indexOf("b")).toBeGreaterThan(ids(forward).indexOf("d"));
    const top = reorderSelection(scene, select("link", "wire"), "front", { stamp: STAMP });
    expect(reorderSelection(top, select("link", "wire"), "forward", { stamp: STAMP })).toBe(top);
    expect(reorderSelection(scene, select("a"), "backward", { stamp: STAMP })).toBe(scene);
  });

  it("hält Fläche und Hintergrundbild immer ganz unten", () => {
    const withImage = sceneOf({
      ...config,
      layouts: { desktop: { ...config.layouts.desktop!, background: { image: "https://cdn.example/bg.png" } } },
    });
    expect(ids(reorderSelection(withImage, select("d"), "back", { stamp: STAMP })).slice(0, 3)).toEqual([
      CANVAS_ID, BG_IMAGE_ID, "d",
    ]);
  });

  it("zählt die bewegten Elemente hoch, damit Excalidraw einen Undo-Schritt sieht", () => {
    const next = reorderSelection(scene, select("b"), "front", { stamp: STAMP });
    expect(byId(next, "b")).toMatchObject({ version: 2, versionNonce: 7, updated: 1 });
    expect(byId(next, labelIdOf("b"))).toMatchObject({ version: 2 });
    expect(byId(next, "a")).toBe(byId(scene, "a"));
  });

  it("übernimmt die neue Reihenfolge ins Modell (Rundweg)", () => {
    const next = reorderSelection(scene, select("a"), "front", { stamp: STAMP });
    const model = modelOf(config, next);
    expect(model.layouts.desktop!.items.map((item) => item.id)).toEqual(["b", "c", "d", "link", "wire", "a"]);
    expect(ids(sceneOf(model)).filter((id) => id.length === 1)).toEqual(["b", "c", "d", "a"]);
    expect((model.elements.b as ShapeContent).label).toEqual((config.elements.b as ShapeContent).label);
  });
});

describe("alignSelection", () => {
  const config = boardConfig();
  const scene = sceneOf(config);
  const frame = canvasFrame(config, "desktop");
  const xs = (elements: readonly ArrangeElement[], ...of: string[]): number[] => of.map((id) => byId(elements, id).x);
  const ys = (elements: readonly ArrangeElement[], ...of: string[]): number[] => of.map((id) => byId(elements, id).y);

  it("richtet an der gemeinsamen Box der Auswahl aus", () => {
    // a: 100–150, c: 400–480 → Box 100–480
    expect(xs(alignSelection(scene, select("a", "c"), "left", frame, { stamp: STAMP }), "a", "c")).toEqual([100, 100]);
    expect(xs(alignSelection(scene, select("a", "c"), "right", frame, { stamp: STAMP }), "a", "c")).toEqual([430, 400]);
    expect(xs(alignSelection(scene, select("a", "c"), "hcenter", frame, { stamp: STAMP }), "a", "c")).toEqual([265, 250]);
    // a: 100–140, b: 200–260 → Box 100–260
    expect(ys(alignSelection(scene, select("a", "b"), "top", frame, { stamp: STAMP }), "a", "b")).toEqual([100, 100]);
    expect(ys(alignSelection(scene, select("a", "b"), "bottom", frame, { stamp: STAMP }), "a", "b")).toEqual([220, 200]);
    expect(ys(alignSelection(scene, select("a", "b"), "vcenter", frame, { stamp: STAMP }), "a", "b")).toEqual([160, 150]);
  });

  it("richtet ein einzelnes Element an der Zeichenfläche aus", () => {
    expect(xs(alignSelection(scene, select("d"), "hcenter", frame, { stamp: STAMP }), "d")).toEqual([480]);
    expect(ys(alignSelection(scene, select("d"), "bottom", frame, { stamp: STAMP }), "d")).toEqual([460]);
    expect(alignSelection(scene, select("d"), "left", undefined, { stamp: STAMP })).toBe(scene);
  });

  it("nimmt bei gedrehten Elementen die sichtbare Box", () => {
    const turned = scene.map((element) => (element.id === "b" ? { ...element, angle: Math.PI / 2 } : element));
    // b 100 × 60 um 90° gedreht: sichtbar 60 breit, links bei 250 − 30 = 220
    expect(xs(alignSelection(turned, select("b"), "left", frame, { stamp: STAMP }), "b")).toEqual([-20]);
  });

  it("lässt nichts unverändert hochzählen", () => {
    expect(alignSelection(scene, select("a", "c"), "top", frame, { stamp: STAMP })).toBe(scene);
  });

  it("nimmt die Beschriftung mit und hält angedockte Verbinder an ihren Formen", () => {
    const next = alignSelection(scene, select("a", "b"), "left", frame, { stamp: STAMP, bindings: lineBindings(config, "desktop") });
    // b rückt um 100 nach links; die Beschriftung folgt.
    expect(byId(next, labelIdOf("b")).x).toBe(byId(scene, labelIdOf("b")).x - 100);
    // Pfeil a → c: a bleibt, also auch der Pfeil.
    expect(byId(next, "link")).toBe(byId(scene, "link"));
    // Linie b → d (Bindung nur im Modell): ihr Anfang folgt b, ihr Ende bleibt an d.
    const wire = byId(next, "wire");
    expect([wire.x, wire.y]).toEqual([200, 230]);
    expect(wire.points).toEqual([[0, 0], [400, 90]]);
  });

  it("verschiebt einen Verbinder ganz, wenn beide Enden gleich weit wandern", () => {
    const next = alignSelection(scene, select("a", "c", "d"), "bottom", frame, { stamp: STAMP });
    // a und c rücken beide um 200 nach unten (an d): der Pfeil folgt als Ganzes.
    expect(byId(next, "link")).toMatchObject({ x: 150, y: 320, points: [[0, 0], [250, 0]] });
  });

  it("übernimmt Lage und Bindungen ins Modell (Rundweg)", () => {
    const next = alignSelection(scene, select("a", "b"), "left", frame, { stamp: STAMP, bindings: lineBindings(config, "desktop") });
    const model = modelOf(config, next);
    expect(itemOf(model, "b")).toMatchObject({ x: 100, y: 200 });
    expect(model.elements.wire).toMatchObject({ startBinding: "b", endBinding: "d" });
    expect(itemOf(model, "wire")).toMatchObject({ x: 200, y: 230, w: 400, h: 90 });
    expect(model.elements.link).toMatchObject({ startBinding: "a", endBinding: "c" });
    const again = sceneOf(model);
    expect(byId(again, "b")).toMatchObject({ x: 100, y: 200 });
    expect(byId(again, labelIdOf("b")).x).toBe(105);
  });
});

describe("distributeSelection", () => {
  const config = boardConfig();
  const scene = sceneOf(config);

  it("verteilt ab drei Elementen mit gleichen Abständen", () => {
    // a 100–150, b 200–300, c 400–480: Spanne 380, Breiten 230, Abstand 75
    const next = distributeSelection(scene, select("a", "b", "c"), "x", { stamp: STAMP });
    expect(["a", "b", "c"].map((id) => byId(next, id).x)).toEqual([100, 225, 400]);
    expect(distributeSelection(scene, select("a", "b"), "x", { stamp: STAMP })).toBe(scene);
  });

  it("verteilt senkrecht", () => {
    // a 100–140, c 100–140, d 300–340: Spanne 240, Höhen 120, Abstand 60
    const next = distributeSelection(scene, select("a", "c", "d"), "y", { stamp: STAMP });
    expect(["a", "c", "d"].map((id) => byId(next, id).y)).toEqual([100, 200, 300]);
  });

  it("verteilt bei Überlappung die Mitten gleichmäßig", () => {
    // b 120–420 überdeckt a und c: Mitten 125, 270, 440 → b mittig bei 282,5
    const wide = scene.map((element) => (element.id === "b" ? { ...element, x: 120, width: 300 } : element));
    const next = distributeSelection(wide, select("a", "b", "c"), "x", { stamp: STAMP });
    expect(["a", "b", "c"].map((id) => byId(next, id).x)).toEqual([100, 132.5, 400]);
  });

  it("übernimmt die Lage ins Modell (Rundweg)", () => {
    const model = modelOf(config, distributeSelection(scene, select("a", "b", "c"), "x", { stamp: STAMP }));
    expect(itemOf(model, "b").x).toBe(225);
  });
});

describe("matchSizeSelection", () => {
  const config = boardConfig();
  const scene = sceneOf(config);

  it("gibt allen die Breite bzw. Höhe des größten gewählten Elements, die linke obere Ecke bleibt", () => {
    const wide = matchSizeSelection(scene, select("a", "b", "c"), "width", { stamp: STAMP });
    expect(["a", "b", "c"].map((id) => [byId(wide, id).x, byId(wide, id).width])).toEqual([[100, 100], [200, 100], [400, 100]]);
    const tall = matchSizeSelection(scene, select("a", "b"), "height", { stamp: STAMP });
    expect(["a", "b"].map((id) => byId(tall, id).height)).toEqual([60, 60]);
  });

  it("lässt Linien und Pfeile aus und braucht zwei passende Elemente", () => {
    expect(matchSizeSelection(scene, select("a", "link"), "width", { stamp: STAMP })).toBe(scene);
    // Der Pfeil selbst wird nicht gestreckt; er hängt nur weiter an der rechten Kante von a (100 + 80).
    const next = matchSizeSelection(scene, select("a", "c", "link"), "width", { stamp: STAMP });
    expect(byId(next, "a").width).toBe(80);
    expect(byId(next, "link")).toMatchObject({ x: 180, y: 120, points: [[0, 0], [220, 0]] });
  });

  it("hält die Beschriftung mittig in ihrer Form", () => {
    const tall = scene.map((element) => (element.id === "c" ? { ...element, height: 100 } : element));
    const next = matchSizeSelection(tall, select("b", "c"), "height", { stamp: STAMP });
    expect(byId(next, "b")).toMatchObject({ y: 200, height: 100 });
    const label = byId(next, labelIdOf("b"));
    expect(label.y + label.height / 2).toBe(250);
  });

  it("übernimmt die Größe ins Modell (Rundweg)", () => {
    const model = modelOf(config, matchSizeSelection(scene, select("a", "b"), "width", { stamp: STAMP }));
    expect(itemOf(model, "a")).toMatchObject({ x: 100, w: 100 });
  });
});

describe("resizedTexts", () => {
  const scene = sceneOf(boardConfig());
  /** Ein freier Text `note`, 80 breit, über a. */
  const note = { ...byId(scene, "a"), id: "note", type: "text", y: 20, width: 80, height: 20, boundElements: null };
  const withNote = [...scene, note];

  it("nennt Beschriftungen von Formen, deren Breite oder Höhe sich geändert hat", () => {
    // c wird 200 breit: a und b ziehen nach, b mit Beschriftung.
    const wideC = scene.map((element) => (element.id === "c" ? { ...element, width: 200 } : element));
    const wide = matchSizeSelection(wideC, select("a", "b", "c"), "width", { stamp: STAMP });
    expect(resizedTexts(wideC, wide)).toEqual([labelIdOf("b")]);
    const tall = matchSizeSelection(scene, select("a", "b"), "height", { stamp: STAMP });
    // b ist schon die höchste: nur a ändert sich, und a hat keine Beschriftung.
    expect(resizedTexts(scene, tall)).toEqual([]);
  });

  it("nennt freien Text, dessen Breite oder Höhe sich geändert hat", () => {
    const next = matchSizeSelection(withNote, select("a", "note"), "width", { stamp: STAMP });
    expect(byId(next, "note").width).toBe(80);
    expect(byId(next, "a").width).toBe(80);
    const wider = matchSizeSelection(withNote, select("b", "note"), "width", { stamp: STAMP });
    expect(resizedTexts(withNote, wider)).toEqual(["note"]);
  });

  it("nennt nichts, wenn nur Lage oder Drehung sich ändern", () => {
    expect(resizedTexts(scene, alignSelection(scene, select("a", "b"), "left", undefined, { stamp: STAMP }))).toEqual([]);
    expect(resizedTexts(scene, rotateSelection(scene, select("b"), { stamp: STAMP }))).toEqual([]);
    expect(resizedTexts(scene, scene)).toEqual([]);
  });
});

describe("rotateSelection", () => {
  const config = boardConfig();
  const scene = sceneOf(config);

  it("dreht ein Element um 90° im Uhrzeigersinn um seine Mitte", () => {
    const next = rotateSelection(scene, select("b"), { stamp: STAMP });
    expect(byId(next, "b")).toMatchObject({ x: 200, y: 200, angle: Math.PI / 2 });
    expect(byId(next, labelIdOf("b")).angle).toBe(Math.PI / 2);
    expect(itemOf(modelOf(config, next), "b").rotation).toBe(90);
  });

  it("dreht nach 270° zurück auf 0", () => {
    const turned = scene.map((element) => (element.id === "a" ? { ...element, angle: (3 * Math.PI) / 2 } : element));
    expect(byId(rotateSelection(turned, select("a"), { stamp: STAMP }), "a").angle).toBe(0);
    expect(itemOf(modelOf(config, turned), "a").rotation).toBe(-90);
  });

  it("dreht mehrere Elemente gemeinsam um die Mitte der Auswahl", () => {
    // a 100–150 × 100–140, c 400–480 × 100–140: Mitte (290, 120)
    const next = rotateSelection(scene, select("a", "c"), { stamp: STAMP });
    // Mitte von a (125, 120) → (290, −45); a ist 50 × 40 → links oben (265, −65)
    expect(byId(next, "a")).toMatchObject({ x: 265, y: -65, angle: Math.PI / 2 });
    // Mitte von c (440, 120) → (290, 270)
    expect(byId(next, "c")).toMatchObject({ x: 250, y: 250, angle: Math.PI / 2 });
  });

  it("dreht Linien und Pfeile in ihre Punkte, ohne Winkel", () => {
    const next = rotateSelection(scene, select("link"), { stamp: STAMP });
    // waagerecht 150–400 auf y 120, Mitte (275, 120) → senkrecht von (275, −5) nach (275, 245)
    expect(byId(next, "link")).toMatchObject({ x: 275, y: -5, angle: 0, points: [[0, 0], [0, 250]] });
  });

  it("hält angedockte Pfeile an der gedrehten Form", () => {
    const next = rotateSelection(scene, select("c"), { stamp: STAMP });
    // Das Ende des Pfeils lag links mittig an c (400, 120); um die Mitte (440, 120) gedreht: (440, 80).
    const link = byId(next, "link");
    expect([link.x + link.points![1]![0], link.y + link.points![1]![1]]).toEqual([440, 80]);
    expect([link.x, link.y]).toEqual([150, 120]);
  });

  it("übernimmt Winkel und Verbinder ins Modell (Rundweg)", () => {
    const model = modelOf(config, rotateSelection(scene, select("c"), { stamp: STAMP }));
    expect(itemOf(model, "c").rotation).toBe(90);
    expect(model.elements.link).toMatchObject({ startBinding: "a", endBinding: "c" });
    expect(itemOf(model, "link")).toMatchObject({ x: 150, y: 80, w: 290, h: 40 });
  });
});

describe("duplicateSelection", () => {
  const config = boardConfig();
  const scene = sceneOf(config);
  const counter = (): (() => string) => {
    let next = 0;
    return () => `copy${++next}`;
  };

  it("kopiert versetzt mit neuen IDs direkt über das Original und wählt die Kopie", () => {
    const result = duplicateSelection(scene, select("b"), counter(), { stamp: STAMP });
    expect(result).not.toBeNull();
    const { elements, selectedIds } = result!;
    expect(selectedIds).toEqual({ copy1: true });
    const order = ids(elements);
    expect(order.slice(order.indexOf("b"), order.indexOf("b") + 4)).toEqual(["b", labelIdOf("b"), "copy1", labelIdOf("copy1")]);
    expect(byId(elements, "copy1")).toMatchObject({ x: 210, y: 210, width: 100, version: 1, versionNonce: 7 });
    expect(byId(elements, labelIdOf("copy1"))).toMatchObject({ containerId: "copy1", x: byId(scene, labelIdOf("b")).x + 10 });
    expect(byId(elements, "copy1").boundElements).toEqual([{ id: labelIdOf("copy1"), type: "text" }]);
  });

  it("übernimmt auch unbekannte Felder und gibt Gruppen neue IDs", () => {
    const grouped = scene.map((element) =>
      element.id === "a" || element.id === "c" ? { ...element, groupIds: ["g1"], future: { keep: true } } : element,
    );
    const { elements } = duplicateSelection(grouped, select("a", "c"), counter(), { stamp: STAMP })!;
    expect(byId(elements, "copy1")).toMatchObject({ groupIds: ["copy3"], future: { keep: true } });
    expect(byId(elements, "copy2")).toMatchObject({ groupIds: ["copy3"] });
    expect(byId(elements, "a").groupIds).toEqual(["g1"]);
  });

  it("bindet kopierte Pfeile an kopierte Formen, sonst an nichts", () => {
    const both = duplicateSelection(scene, select("a", "c", "link"), counter(), { stamp: STAMP })!.elements;
    expect(byId(both, "copy3")).toMatchObject({
      startBinding: expect.objectContaining({ elementId: "copy1" }),
      endBinding: expect.objectContaining({ elementId: "copy2" }),
    });
    expect(byId(both, "copy1").boundElements).toEqual([{ id: "copy3", type: "arrow" }]);
    const alone = duplicateSelection(scene, select("link"), counter(), { stamp: STAMP })!.elements;
    expect(byId(alone, "copy1")).toMatchObject({ startBinding: null, endBinding: null });
    expect(duplicateSelection(scene, select(CANVAS_ID), counter(), { stamp: STAMP })).toBeNull();
  });

  it("legt die Kopien im Modell an (Rundweg)", () => {
    const { elements } = duplicateSelection(scene, select("b", "a", "c", "link"), counter(), { stamp: STAMP })!;
    const model = modelOf(config, elements);
    expect(model.elements.copy2).toEqual(config.elements.b);
    expect(itemOf(model, "copy2")).toMatchObject({ x: 210, y: 210, w: 100, h: 60 });
    expect(model.elements.copy4).toMatchObject({ startBinding: "copy1", endBinding: "copy3" });
    const items = model.layouts.desktop!.items.map((item) => item.id);
    expect(items.indexOf("copy2")).toBe(items.indexOf("b") + 1);
  });
});

describe("deleteSelection", () => {
  const config = boardConfig();
  const scene = sceneOf(config);

  it("löscht samt Beschriftung und löst angedockte Pfeile", () => {
    const next = deleteSelection(scene, select("b", "c"), { stamp: STAMP });
    expect(byId(next, "b")).toMatchObject({ isDeleted: true, version: 2 });
    expect(byId(next, labelIdOf("b")).isDeleted).toBe(true);
    expect(byId(next, "link")).toMatchObject({ endBinding: null, isDeleted: false });
    expect(byId(next, "a").boundElements).toEqual([{ id: "link", type: "arrow" }]);
    expect(deleteSelection(scene, select(CANVAS_ID), { stamp: STAMP })).toBe(scene);
  });

  it("entfernt die Elemente aus dem Modell (Rundweg)", () => {
    const model = modelOf(config, deleteSelection(scene, select("c", "b"), { stamp: STAMP }));
    expect(Object.keys(model.elements).sort()).toEqual(["a", "d", "link", "wire"]);
    expect(model.elements.link).not.toHaveProperty("endBinding");
    expect((model.elements.wire as LineContent).startBinding).toBeUndefined();
  });
});

describe("arrangeAvailability", () => {
  const config = boardConfig();
  const scene = sceneOf(config);
  const frame = canvasFrame(config, "desktop");

  it("bietet ohne Auswahl nichts an", () => {
    expect(Object.values(arrangeAvailability(scene, {}, frame)).some(Boolean)).toBe(false);
    expect(Object.values(arrangeAvailability(scene, select(CANVAS_ID), frame)).some(Boolean)).toBe(false);
  });

  it("richtet sich nach der Auswahl", () => {
    expect(arrangeAvailability(scene, select("a"), frame)).toEqual({
      front: true, forward: true, backward: false, back: false,
      align: true, distribute: false, size: false, rotate: true, duplicate: true, remove: true,
    });
    expect(arrangeAvailability(scene, select("a"), undefined).align).toBe(false);
    expect(arrangeAvailability(scene, select("a", "link"), frame)).toMatchObject({ size: false, align: true });
    expect(arrangeAvailability(scene, select("a", "b", "c"), frame)).toMatchObject({ size: true, distribute: true });
    expect(arrangeAvailability(scene, select("wire"), frame)).toMatchObject({ front: false, forward: false, back: true });
  });
});

describe("lineBindings / canvasFrame", () => {
  it("liest Bindungen und Fläche aus dem Layout", () => {
    const config = boardConfig();
    expect(lineBindings(config, "desktop").get("wire")).toEqual({ start: "b", end: "d" });
    expect(lineBindings(config, "mobile").size).toBe(0);
    expect(canvasFrame(config, "desktop")).toEqual({ x: 0, y: 0, width: 1000, height: 500 });
    expect(canvasFrame(config, "mobile")).toBeUndefined();
  });
});

describe("Gruppen als Einheit", () => {
  /** a und c bilden die Gruppe g: Box 100–480 × 100–140. */
  const config = groupedBoard({ a: ["g"], c: ["g"] });
  const scene = sceneOf(config);
  const frame = canvasFrame(config, "desktop");
  const G = { g: true };

  it("zählt eine gewählte Gruppe als ein Element", () => {
    expect(arrangeUnits(scene, select("a", "c"), G)).toEqual(["a", "c"]);
    expect(arrangeAvailability(scene, select("a", "c"), frame, G)).toMatchObject({
      align: true, distribute: false, size: false, rotate: true,
    });
    expect(arrangeAvailability(scene, select("a", "c", "b", "d"), frame, G)).toMatchObject({ distribute: true, size: true });
    expect(arrangeAvailability(scene, select("a", "c", "b"), frame, G).size).toBe(false);
  });

  it("richtet eine Gruppe allein an der Zeichenfläche aus und verschiebt ihre Mitglieder gemeinsam", () => {
    const next = alignSelection(scene, select("a", "c"), "left", frame, { stamp: STAMP, groups: G });
    expect([byId(next, "a").x, byId(next, "c").x]).toEqual([0, 300]);
    // Der Pfeil zwischen zwei Mitgliedern wandert als Ganzes mit.
    expect(byId(next, "link")).toMatchObject({ x: 50, points: [[0, 0], [250, 0]] });
    expect(itemOf(modelOf(config, next), "c")).toMatchObject({ x: 300, groupIds: ["g"] });
  });

  it("erkennt eine ganz gewählte Gruppe auch ohne Excalidraws selectedGroupIds", () => {
    const next = alignSelection(scene, select("a", "c"), "left", frame, { stamp: STAMP });
    expect([byId(next, "a").x, byId(next, "c").x]).toEqual([0, 300]);
    // In einer bearbeiteten Gruppe (keine Gruppe gewählt) zählen die Elemente einzeln.
    const inside = alignSelection(scene, select("a", "c"), "left", frame, { stamp: STAMP, groups: {} });
    expect([byId(inside, "a").x, byId(inside, "c").x]).toEqual([100, 100]);
  });

  it("richtet andere Elemente an der Box der Gruppe aus", () => {
    const right = alignSelection(scene, select("a", "c", "b"), "right", frame, { stamp: STAMP, groups: G });
    expect([byId(right, "a").x, byId(right, "c").x, byId(right, "b").x]).toEqual([100, 400, 380]);
    const center = alignSelection(scene, select("a", "c", "b"), "hcenter", frame, { stamp: STAMP, groups: G });
    expect(byId(center, "b").x).toBe(240);
    expect(byId(center, "a")).toBe(byId(scene, "a"));
  });

  it("verteilt mit der Gruppe als einem Element", () => {
    // g 100–140, b 200–260, d 300–340: Spanne 240, Höhen 140, Abstand 50
    const next = distributeSelection(scene, select("a", "c", "b", "d"), "y", { stamp: STAMP, groups: G });
    expect(["a", "c", "b", "d"].map((id) => byId(next, id).y)).toEqual([100, 100, 190, 300]);
  });

  it("lässt Gruppen bei gleicher Breite und Höhe, wie sie sind", () => {
    const next = matchSizeSelection(scene, select("a", "c", "b", "d"), "width", { stamp: STAMP, groups: G });
    expect(["a", "c", "b", "d"].map((id) => byId(next, id).width)).toEqual([50, 80, 100, 100]);
    expect(matchSizeSelection(scene, select("a", "c", "b"), "width", { stamp: STAMP, groups: G })).toBe(scene);
  });

  it("dreht eine Gruppe um ihre gemeinsame Mitte", () => {
    const next = rotateSelection(scene, select("a", "c"), { stamp: STAMP, groups: G });
    expect(byId(next, "a")).toMatchObject({ x: 265, y: -65, angle: Math.PI / 2 });
    expect(byId(next, "c")).toMatchObject({ x: 250, y: 250, angle: Math.PI / 2 });
  });

  it("hält eine Gruppe beim Ändern der Ebene zusammen", () => {
    const order = (elements: readonly ArrangeElement[]): string[] =>
      ids(elements).filter((id) => ["a", "b", "c", "d"].includes(id));
    expect(order(reorderSelection(scene, select("a", "c"), "front", { stamp: STAMP, groups: G }))).toEqual(["b", "d", "a", "c"]);
    expect(order(reorderSelection(scene, select("a", "c"), "forward", { stamp: STAMP, groups: G }))).toEqual(["b", "d", "a", "c"]);
    expect(order(reorderSelection(scene, select("a", "c"), "backward", { stamp: STAMP, groups: G }))).toEqual(["a", "c", "b", "d"]);
    // Ein anderes Element springt über eine nicht gewählte Gruppe als Ganzes.
    expect(order(reorderSelection(scene, select("b"), "forward", { stamp: STAMP, groups: {} }))).toEqual(["a", "c", "b", "d"]);
  });

  it("dupliziert eine Gruppe mit neuer Gruppen-ID und wählt die Kopie als Gruppe", () => {
    let next = 0;
    const result = duplicateSelection(scene, select("a", "c"), () => `copy${++next}`, { stamp: STAMP, groups: G })!;
    expect(result.selectedIds).toEqual({ copy1: true, copy2: true });
    expect(result.selectedGroupIds).toEqual({ copy3: true });
    expect(byId(result.elements, "copy1").groupIds).toEqual(["copy3"]);
    expect(byId(result.elements, "copy2").groupIds).toEqual(["copy3"]);
    // Die Kopie liegt zusammenhängend direkt über der Gruppe.
    const order = ids(result.elements);
    expect(order.slice(order.indexOf("c"), order.indexOf("c") + 3)).toEqual(["c", "copy1", "copy2"]);
    const model = modelOf(config, result.elements);
    expect(itemOf(model, "copy2")).toMatchObject({ x: 410, y: 110, groupIds: ["copy3"] });
  });

  it("behält beim Duplizieren in einer bearbeiteten Gruppe die äußere Gruppe", () => {
    const nested = sceneOf(groupedBoard({ a: ["inner", "g"], b: ["inner", "g"], c: ["g"] }));
    let next = 0;
    const result = duplicateSelection(nested, select("a", "b"), () => `copy${++next}`, { stamp: STAMP, groups: { inner: true } })!;
    expect(result.selectedGroupIds).toEqual({ copy3: true });
    expect(byId(result.elements, "copy1").groupIds).toEqual(["copy3", "g"]);
    expect(byId(result.elements, labelIdOf("copy2")).groupIds).toEqual(["copy3", "g"]);
  });

  it("bewegt und löscht gesperrte Mitglieder nicht", () => {
    const withLock = groupedBoard({ a: ["g"], c: ["g"], d: ["g"] }, ["d"]);
    const locked = sceneOf(withLock);
    const aligned = alignSelection(locked, select("a", "c"), "left", frame, { stamp: STAMP, groups: G });
    expect([byId(aligned, "a").x, byId(aligned, "c").x, byId(aligned, "d").x]).toEqual([0, 300, 600]);
    const removed = deleteSelection(locked, select("a", "c"), { stamp: STAMP, groups: G });
    expect(ids(removed)).toContain("d");
    expect(ids(removed)).not.toContain("a");
    expect(arrangeUnits(locked, select("d"), {})).toEqual([]);
  });
});
