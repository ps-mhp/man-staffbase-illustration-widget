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

import { SAMPLE_ICON, iconSampleConfig } from "../model/config.testing";
import { IconContent, IllustrationConfig, LayoutItem } from "../model/types";
import { modelFromScene, SceneInput } from "./model-from-scene";
import { CANVAS_ID, sceneFromModel } from "./scene-from-model";
import { FakeElement, fakeCanvas } from "./toolbar-state.testing";
import {
  GroupableElement,
  SELECT_TIMEOUT,
  Stamp,
  groupedScene,
  groupStateOf,
  iconColorOf,
  insertCenter,
  insertedSelection,
  selectWhenInScene,
  lockStateOf,
  lockedScene,
  replaceIcon,
  replaceableIcon,
  ungroupedScene,
  unlockAllScene,
  userLockedCount,
} from "./insert-ops";

const STAMP: Stamp = { nonce: () => 7, now: () => 1000 };

const el = (id: string, overrides: Partial<GroupableElement> = {}): GroupableElement => ({
  id,
  type: "rectangle",
  version: 1,
  versionNonce: 1,
  isDeleted: false,
  locked: false,
  groupIds: [],
  containerId: null,
  boundElements: null,
  ...overrides,
});

/** a, Form b mit Beschriftung, c, gelöschtes d: die Ebenenreihenfolge, unten zuerst. */
const scene = (): GroupableElement[] => [
  el("a"),
  el("b", { boundElements: [{ id: "b__label", type: "text" }] }),
  el("b__label", { type: "text", containerId: "b" }),
  el("c"),
  el("d", { isDeleted: true }),
];

const ids = (elements: readonly GroupableElement[]): string[] => elements.map((element) => element.id);
const byId = (elements: readonly GroupableElement[], id: string): GroupableElement => elements.find((element) => element.id === id)!;

describe("groupStateOf", () => {
  it("bietet Gruppieren ab zwei Elementen; eine Beschriftung zählt nicht mit", () => {
    expect(groupStateOf([el("a")], {})).toEqual({ canGroup: false, grouped: false, canUngroup: false });
    expect(groupStateOf([el("b"), el("b__label", { type: "text", containerId: "b" })], {}).canGroup).toBe(false);
    expect(groupStateOf([el("a"), el("c")], {}).canGroup).toBe(true);
  });

  it("zeigt eine gewählte Gruppe als gruppiert und bietet dann nur Lösen an", () => {
    const grouped = [el("a", { groupIds: ["g"] }), el("c", { groupIds: ["g"] })];
    expect(groupStateOf(grouped, { g: true })).toEqual({ canGroup: false, grouped: true, canUngroup: true });
  });

  it("gruppiert eine Gruppe samt weiterem Element erneut (verschachtelt)", () => {
    const mixed = [el("a", { groupIds: ["g"] }), el("c", { groupIds: ["g"] }), el("x")];
    expect(groupStateOf(mixed, { g: true })).toEqual({ canGroup: true, grouped: false, canUngroup: true });
  });
});

describe("groupedScene", () => {
  it("gruppiert wie Strg+G: neue Gruppe außen, Beschriftung dabei, zusammenhängend an der obersten Stelle", () => {
    const input = scene();
    const result = groupedScene(input, { a: true, b: true }, "g1", null, STAMP)!;
    // Excalidraw rückt die Gruppe an die Stelle ihres obersten Elements; hier liegt sie schon zusammen.
    expect(ids(result.elements)).toEqual(["a", "b", "b__label", "c", "d"]);
    for (const id of ["a", "b", "b__label"]) {
      expect(byId(result.elements, id)).toMatchObject({ groupIds: ["g1"], version: 2, versionNonce: 7, updated: 1000 });
    }
    expect(byId(result.elements, "c")).toBe(input[3]);
    expect(result.selectedGroupIds).toEqual({ g1: true });
  });

  it("zieht verstreute Elemente unter dem obersten zusammen", () => {
    const result = groupedScene(scene(), { a: true, c: true }, "g1", null, STAMP)!;
    expect(ids(result.elements)).toEqual(["b", "b__label", "a", "c", "d"]);
  });

  it("setzt die neue Gruppe außen an, in einer bearbeiteten Gruppe direkt innerhalb", () => {
    const nested = [el("a", { groupIds: ["inner", "outer"] }), el("x", { groupIds: ["other"] })];
    expect(byId(groupedScene(nested, { a: true, x: true }, "neu", null, STAMP)!.elements, "a").groupIds).toEqual(["inner", "outer", "neu"]);
    const editing = groupedScene(nested, { a: true, x: true }, "neu", "outer", STAMP)!.elements;
    expect(byId(editing, "a").groupIds).toEqual(["inner", "neu", "outer"]);
    expect(byId(editing, "x").groupIds).toEqual(["other", "neu"]);
  });

  it("tut nichts, wenn es nichts zu gruppieren gibt", () => {
    expect(groupedScene(scene(), { a: true }, "g1", null, STAMP)).toBeNull();
    expect(groupedScene([el("a", { groupIds: ["g"] }), el("c", { groupIds: ["g"] })], { a: true, c: true }, "g1", null, STAMP)).toBeNull();
  });
});

describe("ungroupedScene", () => {
  it("löst die gewählte Gruppe wie Strg+Umschalt+G und lässt innere Gruppen stehen", () => {
    const grouped = [
      el("a", { groupIds: ["inner", "outer"] }),
      el("c", { groupIds: ["inner", "outer"] }),
      el("x", { groupIds: ["outer"] }),
      el("y"),
    ];
    const result = ungroupedScene(grouped, { a: true, c: true, x: true }, { outer: true }, STAMP)!;
    expect(result.elements.map((element) => element.groupIds)).toEqual([["inner"], ["inner"], [], []]);
    expect(byId(result.elements, "y")).toBe(grouped[3]);
    // Danach ist die innere Gruppe gewählt, weil all ihre Elemente gewählt sind.
    expect(result.selectedGroupIds).toEqual({ inner: true });
  });

  it("tut ohne gewählte Gruppe nichts", () => {
    expect(ungroupedScene(scene(), { a: true }, {}, STAMP)).toBeNull();
    expect(ungroupedScene(scene(), { a: true }, { g: false }, STAMP)).toBeNull();
  });
});

describe("Sperre", () => {
  it("sperrt die Auswahl samt Beschriftung und entsperrt sie wieder", () => {
    expect(lockStateOf([el("a"), el("b")])).toEqual({ available: true, locked: false });
    const locked = lockedScene(scene(), { a: true, b: true }, true, STAMP);
    expect(locked.filter((element) => element.locked).map((element) => element.id)).toEqual(["a", "b", "b__label"]);
    expect(lockStateOf([byId(locked, "a"), byId(locked, "b")])).toEqual({ available: true, locked: true });
    // Gemischt gilt als nicht gesperrt: der Umschalter sperrt dann alles.
    expect(lockStateOf([byId(locked, "a"), el("c")])).toEqual({ available: true, locked: false });
    const unlocked = lockedScene(locked, { a: true, b: true }, false, STAMP);
    expect(unlocked.some((element) => element.locked)).toBe(false);
  });

  it("ohne Auswahl: alles entsperren, was der Nutzer gesperrt hat, nie die Fläche", () => {
    const elements = [el(CANVAS_ID, { locked: true }), el("a", { locked: true }), el("b"), el("weg", { locked: true, isDeleted: true })];
    expect(lockStateOf([])).toEqual({ available: false, locked: false });
    expect(userLockedCount(elements)).toBe(1);
    const result = unlockAllScene(elements, STAMP);
    expect(byId(result.elements, CANVAS_ID).locked).toBe(true);
    expect(byId(result.elements, "a")).toMatchObject({ locked: false, version: 2 });
    expect(result.selectedElementIds).toEqual({ a: true });
    expect(userLockedCount(result.elements)).toBe(0);
  });

  it("überdauert den Rundweg über das Modell", () => {
    const config = iconSampleConfig();
    const locked = lockedScene(
      sceneFromModel(config, "desktop").elements as unknown as GroupableElement[],
      { box: true, star: true },
      true,
      STAMP,
    );
    const grouped = groupedScene(locked, { box: true, star: true }, "g1", null, STAMP)!.elements;
    const next = modelFromScene(config, "desktop", grouped as unknown as SceneInput[]);
    const items = next.layouts.desktop!.items;
    expect(items.find((item) => item.id === "box")).toMatchObject({ groupIds: ["g1"], locked: true });
    expect(items.find((item) => item.id === "star")).toMatchObject({ groupIds: ["g1"], locked: true });
    const again = sceneFromModel(next, "desktop").elements;
    expect(again.find((element) => element.id === "box__label")).toMatchObject({ groupIds: ["g1"], locked: true });
  });
});

describe("Einfügen", () => {
  const view = { scrollX: -100, scrollY: -50, width: 800, height: 600, zoom: { value: 2 } };

  it("fügt in die Mitte des sichtbaren Bereichs ein", () => {
    expect(insertCenter(view, { width: 1000, height: 500 })).toEqual({ x: 300, y: 200 });
  });

  it("nimmt die Mitte des Layouts, wenn der sichtbare Bereich daneben liegt", () => {
    expect(insertCenter({ ...view, scrollX: -5000 }, { width: 1000, height: 500 })).toBeUndefined();
  });

  it("färbt neue Icons in der zuletzt gewählten Linienfarbe, sonst Anthrazit", () => {
    expect(iconColorOf("#E40045")).toBe("#E40045");
    expect(iconColorOf("#000000")).toBe("#303C49");
    expect(iconColorOf("transparent")).toBe("#303C49");
    expect(iconColorOf(undefined)).toBe("#303C49");
  });
});

describe("Auswahl nach dem Einfügen", () => {
  const asFake = (elements: readonly GroupableElement[]): FakeElement[] => elements as unknown as FakeElement[];
  const block = [
    el(CANVAS_ID, { locked: true }),
    el("a", { groupIds: ["g"], boundElements: [{ id: "a__label", type: "text" }] }),
    el("a__label", { type: "text", containerId: "a", groupIds: ["g"] }),
    el("b", { groupIds: ["inner", "g"] }),
    el("old", { groupIds: ["g"], isDeleted: true }),
    el("other"),
  ];

  it("wählt einen Baustein als Gruppe samt Beschriftungen, wie Excalidraws `selectGroup`", () => {
    expect(insertedSelection(block, { groupId: "g" })).toEqual({
      selectedElementIds: { a: true, a__label: true, b: true },
      selectedGroupIds: { g: true },
      editingGroupId: null,
    });
  });

  it("wählt ein einzelnes Element ohne Gruppe", () => {
    expect(insertedSelection(block, { id: "other" })).toEqual({
      selectedElementIds: { other: true },
      selectedGroupIds: {},
      editingGroupId: null,
    });
  });

  it("wartet, solange das Eingefügte nicht in der Szene steht", () => {
    expect(insertedSelection(block, { groupId: "missing" })).toBeNull();
    expect(insertedSelection(block, { id: "old" })).toBeNull();
  });

  it("wählt, sobald die Szene das Eingefügte enthält, und meldet sich danach ab", () => {
    const canvas = fakeCanvas(asFake([el("other")]), { activeTool: { type: "rectangle", locked: false } });
    selectWhenInScene(canvas.api, { groupId: "g" });
    expect(canvas.listeners()).toBe(1);
    canvas.change({}, asFake([el("other"), el("x")]));
    expect(canvas.updateScene).not.toHaveBeenCalled();

    canvas.change({}, asFake(block));
    expect(canvas.listeners()).toBe(0);
    expect(canvas.setActiveTool).toHaveBeenCalledWith({ type: "selection" });
    expect(canvas.updateScene).toHaveBeenCalledTimes(1);
    expect(canvas.updateScene).toHaveBeenCalledWith({
      appState: { selectedElementIds: { a: true, a__label: true, b: true }, selectedGroupIds: { g: true }, editingGroupId: null },
      captureUpdate: "NEVER",
    });
    expect(canvas.appState().selectedGroupIds).toEqual({ g: true });

    canvas.change({}, asFake(block));
    expect(canvas.updateScene).toHaveBeenCalledTimes(1);
  });

  it("lässt das Auswahlwerkzeug stehen", () => {
    const canvas = fakeCanvas([]);
    selectWhenInScene(canvas.api, { id: "other" });
    canvas.change({}, asFake(block));
    expect(canvas.setActiveTool).not.toHaveBeenCalled();
    expect(canvas.appState().selectedElementIds).toEqual({ other: true });
  });

  it("gibt nach einer Weile auf und lässt sich abbrechen", () => {
    jest.useFakeTimers();
    try {
      const canvas = fakeCanvas([]);
      selectWhenInScene(canvas.api, { id: "other" });
      jest.advanceTimersByTime(SELECT_TIMEOUT);
      expect(canvas.listeners()).toBe(0);

      const cancel = selectWhenInScene(canvas.api, { id: "other" });
      cancel();
      expect(canvas.listeners()).toBe(0);
      canvas.change({}, asFake(block));
      expect(canvas.updateScene).not.toHaveBeenCalled();
    } finally {
      jest.useRealTimers();
    }
  });
});

describe("replaceIcon", () => {
  /** Doppelt so breit wie hoch, in Schwarz. */
  const WIDE: IconContent = { type: "icon", icon: "shape/balken", color: "#000000", viewBox: "0 0 32 16", paths: [{ d: "M0 0H32V16H0Z" }] };
  const itemOf = (config: IllustrationConfig, id: string, breakpoint: "desktop" | "mobile" = "desktop"): LayoutItem =>
    config.layouts[breakpoint]!.items.find((item) => item.id === id)!;
  /** `iconSampleConfig`, der Stern in der Gruppe `g1` und gesperrt, dazu ein Mobil-Layout mit ihm. */
  function board(): IllustrationConfig {
    const config = iconSampleConfig();
    const desktop = config.layouts.desktop!;
    return {
      ...config,
      layouts: {
        desktop: {
          ...desktop,
          items: desktop.items.map((item) => (item.id === "star" ? { ...item, groupIds: ["g1"], locked: true } : item)),
        },
        mobile: { width: 375, height: 600, items: [{ id: "star", x: 100, y: 10, w: 30, h: 30, rotation: 0 }] },
      },
    };
  }

  it("ersetzt die Zeichnung und behält Farbe, Mitte, Höhe, Drehung, Gruppen, Sperre und Ebene", () => {
    const config = board();
    const before = JSON.stringify(config);
    const next = replaceIcon(config, "star", WIDE);
    expect(next.elements.star).toEqual({ ...WIDE, color: SAMPLE_ICON.color });
    // 48 hoch, doppelt so breit: 96; die Mitte (624, 224) bleibt.
    expect(itemOf(next, "star")).toEqual({ id: "star", x: 576, y: 200, w: 96, h: 48, rotation: 30, groupIds: ["g1"], locked: true });
    expect(next.layouts.desktop!.items.map((item) => item.id)).toEqual(config.layouts.desktop!.items.map((item) => item.id));
    expect(JSON.stringify(config)).toBe(before);
  });

  it("passt das Icon in jedem Layout an, in dem es steht", () => {
    const next = replaceIcon(board(), "star", WIDE);
    expect(itemOf(next, "star", "mobile")).toEqual({ id: "star", x: 85, y: 10, w: 60, h: 30, rotation: 0 });
  });

  it("lässt anderes als Icons, unbekannte IDs und dasselbe Icon, wie es ist", () => {
    const config = board();
    expect(replaceIcon(config, "box", WIDE)).toBe(config);
    expect(replaceIcon(config, "fehlt", WIDE)).toBe(config);
    expect(replaceIcon(config, "star", { ...SAMPLE_ICON, color: "#000000" })).toBe(config);
  });

  it("übersteht den Rundweg Szene → Modell", () => {
    const next = replaceIcon(board(), "star", WIDE);
    const scene = sceneFromModel(next, "desktop").elements as unknown as SceneInput[];
    const back = modelFromScene(next, "desktop", scene);
    expect(back.elements.star).toEqual(next.elements.star);
    expect(itemOf(back, "star")).toEqual(itemOf(next, "star"));
  });
});

describe("replaceableIcon", () => {
  const config = iconSampleConfig();

  it("nennt das Icon, wenn genau eines gewählt ist", () => {
    expect(replaceableIcon(config, ["star"])).toBe("star");
  });

  it("nennt nichts bei mehreren, bei anderem oder ohne Auswahl", () => {
    expect(replaceableIcon(config, ["star", "box"])).toBeUndefined();
    expect(replaceableIcon(config, ["box"])).toBeUndefined();
    expect(replaceableIcon(config, ["photo"])).toBeUndefined();
    expect(replaceableIcon(config, [])).toBeUndefined();
  });
});

