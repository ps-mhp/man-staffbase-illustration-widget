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

import { act, screen } from "@testing-library/react";

import { IllustrationConfig } from "../model/types";
import { boardConfig, groupedBoard, sceneOf } from "./arrange-ops.testing";
import { SceneInput, modelFromScene } from "./model-from-scene";
import { CANVAS_ID, labelIdOf } from "./scene-from-model";
import { ToolbarArrange } from "./toolbar-arrange";
import { FakeCanvas, FakeElement, fakeCanvas } from "./toolbar-state.testing";
import { renderToolbarGroup } from "./toolbar.testing";

/** Der Host bricht Texte nach Größenänderungen neu um; hier nachgebildet. */
const mockRefresh = jest.fn((elements: unknown[], _ids?: unknown) => elements);
jest.mock("./excalidraw-host", () => ({
  refreshTexts: (elements: unknown[], ids: unknown) => mockRefresh(elements, ids),
}));
beforeEach(() => mockRefresh.mockClear());

const select = (...ids: string[]): Record<string, true> => Object.fromEntries(ids.map((id) => [id, true]));

/** Die Tafel aus `arrange-ops.testing` auf einer nachgebauten Fläche, `ids` gewählt. */
function board(...ids: string[]): { canvas: FakeCanvas; config: IllustrationConfig } {
  const config = boardConfig();
  const elements = sceneOf(config) as unknown as FakeElement[];
  return { canvas: fakeCanvas(elements, { selectedElementIds: select(...ids) }), config };
}

const element = (canvas: FakeCanvas, id: string): FakeElement => {
  const found = canvas.elements().find((candidate) => candidate.id === id);
  if (found === undefined) throw new Error(`kein Element ${id}`);
  return found;
};
const live = (canvas: FakeCanvas): string[] =>
  canvas.elements().filter((candidate) => candidate.isDeleted !== true).map((candidate) => candidate.id);
const modelOf = (config: IllustrationConfig, canvas: FakeCanvas): IllustrationConfig =>
  modelFromScene(config, "desktop", canvas.elements() as unknown as SceneInput[]);

const button = (name: string): HTMLElement => screen.getByRole("button", { name });

describe("ToolbarArrange", () => {
  it("zeigt Ebene, Ausrichten, Drehen, Duplizieren und Löschen als Gruppe „Anordnen“", () => {
    renderToolbarGroup(ToolbarArrange, { canvas: board().canvas, config: boardConfig() });
    const group = screen.getByRole("group", { name: "Anordnen" });
    const names = Array.from(group.querySelectorAll("button")).map((node) => node.getAttribute("aria-label"));
    expect(names).toEqual(["Ebene", "Ausrichten", "Um 90° drehen", "Duplizieren", "Löschen"]);
    expect(button("Duplizieren")).toHaveAttribute("title", expect.stringContaining("(Strg+D)"));
    expect(button("Löschen")).toHaveAttribute("title", expect.stringContaining("(Entf)"));
  });

  it("sperrt alles ohne Auswahl, ohne Fläche und bei der Zeichenfläche", () => {
    const { canvas, config } = board(CANVAS_ID);
    renderToolbarGroup(ToolbarArrange, { canvas, config });
    for (const name of ["Ebene", "Ausrichten", "Um 90° drehen", "Duplizieren", "Löschen"]) expect(button(name)).toBeDisabled();
  });

  it("ist ohne Fläche gesperrt", () => {
    renderToolbarGroup(ToolbarArrange, { canvas: null, config: boardConfig() });
    expect(button("Ebene")).toBeDisabled();
    expect(button("Löschen")).toBeDisabled();
  });

  it("ändert die Ebene als ein Undo-Schritt; Fläche bleibt unten", async () => {
    const { canvas, config } = board("a");
    const { user } = renderToolbarGroup(ToolbarArrange, { canvas, config });
    await user.click(button("Ebene"));
    expect(button("Ganz nach hinten")).toBeDisabled();
    expect(button("Eine Ebene zurück")).toBeDisabled();
    await user.click(button("Ganz nach vorn"));
    expect(canvas.updateScene).toHaveBeenCalledTimes(1);
    expect(canvas.updateScene).toHaveBeenLastCalledWith(expect.objectContaining({ captureUpdate: "IMMEDIATELY" }));
    expect(live(canvas)[0]).toBe(CANVAS_ID);
    expect(live(canvas).at(-1)).toBe("a");
    expect(modelOf(config, canvas).layouts.desktop!.items.at(-1)!.id).toBe("a");
    // Das Menü schließt nach der Wahl.
    expect(screen.queryByRole("button", { name: "Ganz nach vorn" })).toBeNull();
  });

  it("zeigt die Ebenen frisch, wenn sich die Szene ohne neue Auswahl ändert", async () => {
    // `wire` liegt zuoberst; danach holt Excalidraw (etwa per Strg+Umschalt+]) `a` darüber.
    const { canvas, config } = board("wire");
    const { user } = renderToolbarGroup(ToolbarArrange, { canvas, config });
    await user.click(button("Ebene"));
    expect(button("Ganz nach vorn")).toBeDisabled();
    await user.click(button("Ebene"));
    const a = element(canvas, "a");
    const others = canvas.elements().filter((candidate) => candidate.id !== "a");
    act(() => canvas.change({}, [...others, { ...a, version: (a.version ?? 1) + 1 }]));
    await user.click(button("Ebene"));
    expect(button("Ganz nach vorn")).toBeEnabled();
  });

  it("richtet mehrere Elemente aneinander aus und hält den Pfeil an seinen Formen", async () => {
    const { canvas, config } = board("a", "c");
    const { user } = renderToolbarGroup(ToolbarArrange, { canvas, config });
    await user.click(button("Ausrichten"));
    expect(button("Links ausrichten")).toHaveAttribute("title", expect.stringContaining("Strg+Umschalt+←"));
    expect(button("Waagerecht verteilen")).toBeDisabled();
    expect(button("Gleiche Breite")).toBeEnabled();
    await user.click(button("Rechts ausrichten"));
    expect(canvas.updateScene).toHaveBeenCalledTimes(1);
    expect(canvas.updateScene).toHaveBeenLastCalledWith(expect.objectContaining({ captureUpdate: "IMMEDIATELY" }));
    expect([element(canvas, "a").x, element(canvas, "c").x]).toEqual([430, 400]);
    // Schon bündig: kein leerer Undo-Schritt.
    await user.click(button("Ausrichten"));
    await user.click(button("Unten ausrichten"));
    expect(canvas.updateScene).toHaveBeenCalledTimes(1);
    expect(element(canvas, "link")).toMatchObject({ x: 480, points: [[0, 0], [-80, 0]] });
    const model = modelOf(config, canvas);
    expect(model.elements.link).toMatchObject({ startBinding: "a", endBinding: "c" });
  });

  it("richtet ein einzelnes Element an der Zeichenfläche aus", async () => {
    const { canvas, config } = board("d");
    const { user } = renderToolbarGroup(ToolbarArrange, { canvas, config });
    await user.click(button("Ausrichten"));
    expect(button("Gleiche Höhe")).toBeDisabled();
    expect(button("Senkrecht verteilen")).toBeDisabled();
    await user.click(button("Waagerecht mittig ausrichten"));
    expect(element(canvas, "d").x).toBe(480);
    expect(modelOf(config, canvas).layouts.desktop!.items.find((item) => item.id === "d")).toMatchObject({ x: 480, y: 300 });
  });

  it("verteilt ab drei Elementen und gleicht Größen an", async () => {
    const { canvas, config } = board("a", "b", "c");
    const { user } = renderToolbarGroup(ToolbarArrange, { canvas, config });
    await user.click(button("Ausrichten"));
    await user.click(button("Waagerecht verteilen"));
    expect(element(canvas, "b").x).toBe(225);
    expect(element(canvas, labelIdOf("b")).x).toBe(230);
    await user.click(button("Ausrichten"));
    await user.click(button("Gleiche Höhe"));
    expect(["a", "b", "c"].map((id) => element(canvas, id).height)).toEqual([60, 60, 60]);
    expect(canvas.updateScene).toHaveBeenCalledTimes(2);
  });

  it("bricht Beschriftungen nach gleicher Breite sofort neu um, im selben Undo-Schritt", async () => {
    const config = boardConfig();
    // c wird 200 breit: a und b ziehen nach, b mit Beschriftung.
    const elements = (sceneOf(config) as unknown as FakeElement[]).map((candidate) =>
      candidate.id === "c" ? { ...candidate, width: 200 } : candidate,
    );
    const canvas = fakeCanvas(elements, { selectedElementIds: select("a", "b", "c") });
    mockRefresh.mockImplementationOnce((scene: unknown[]) =>
      (scene as FakeElement[]).map((candidate) => (candidate.id === labelIdOf("b") ? { ...candidate, text: "umgebrochen" } : candidate)),
    );
    const { user } = renderToolbarGroup(ToolbarArrange, { canvas, config });
    await user.click(button("Ausrichten"));
    await user.click(button("Gleiche Breite"));
    expect(mockRefresh).toHaveBeenCalledTimes(1);
    expect(mockRefresh).toHaveBeenCalledWith(expect.any(Array), [labelIdOf("b")]);
    expect(canvas.updateScene).toHaveBeenCalledTimes(1);
    expect(element(canvas, "b").width).toBe(200);
    expect(element(canvas, labelIdOf("b")).text).toBe("umgebrochen");
  });

  it("bricht beim reinen Verschieben nichts neu um", async () => {
    const { canvas, config } = board("a", "c");
    const { user } = renderToolbarGroup(ToolbarArrange, { canvas, config });
    await user.click(button("Ausrichten"));
    await user.click(button("Rechts ausrichten"));
    expect(canvas.updateScene).toHaveBeenCalledTimes(1);
    expect(mockRefresh).not.toHaveBeenCalled();
  });

  it("dreht um 90° und schreibt die Drehung ins Modell", async () => {
    const { canvas, config } = board("b");
    const { user } = renderToolbarGroup(ToolbarArrange, { canvas, config });
    await user.click(button("Um 90° drehen"));
    expect(element(canvas, "b").angle).toBe(Math.PI / 2);
    expect(modelOf(config, canvas).layouts.desktop!.items.find((item) => item.id === "b")!.rotation).toBe(90);
  });

  it("dupliziert versetzt und wählt die Kopie, in einem Schritt", async () => {
    const { canvas, config } = board("b");
    const { user } = renderToolbarGroup(ToolbarArrange, { canvas, config });
    await user.click(button("Duplizieren"));
    expect(canvas.updateScene).toHaveBeenCalledTimes(1);
    const copies = Object.keys(canvas.appState().selectedElementIds);
    expect(copies).toHaveLength(1);
    const copy = copies[0]!;
    expect(copy).toMatch(/^el-/);
    expect(element(canvas, copy)).toMatchObject({ x: 210, y: 210, width: 100, height: 60 });
    expect(element(canvas, labelIdOf(copy))).toMatchObject({ containerId: copy });
    const model = modelOf(config, canvas);
    expect(model.elements[copy]).toEqual(config.elements.b);
  });

  it("löscht die Auswahl samt Beschriftung und hebt die Auswahl auf", async () => {
    const { canvas, config } = board("b");
    const { user } = renderToolbarGroup(ToolbarArrange, { canvas, config });
    await user.click(button("Löschen"));
    expect(live(canvas)).not.toContain("b");
    expect(live(canvas)).not.toContain(labelIdOf("b"));
    expect(canvas.appState().selectedElementIds).toEqual({});
    expect(modelOf(config, canvas).elements.b).toBeUndefined();
    expect(button("Löschen")).toBeDisabled();
  });

  it("lässt eine Linie, deren Bindung nur das Modell kennt, ihrer Form folgen", async () => {
    const { canvas, config } = board("b", "a");
    const { user } = renderToolbarGroup(ToolbarArrange, { canvas, config });
    await user.click(button("Ausrichten"));
    await user.click(button("Links ausrichten"));
    expect(element(canvas, "wire")).toMatchObject({ x: 200, y: 230, points: [[0, 0], [400, 90]] });
  });

  describe("mit Gruppen", () => {
    /** a und c bilden die Gruppe g, gewählt wie in Excalidraw (`selectedGroupIds`). */
    function grouped(groups: Record<string, true> = { g: true }): { canvas: FakeCanvas; config: IllustrationConfig } {
      const config = groupedBoard({ a: ["g"], c: ["g"] });
      const elements = sceneOf(config) as unknown as FakeElement[];
      return { canvas: fakeCanvas(elements, { selectedElementIds: select("a", "c"), selectedGroupIds: groups }), config };
    }

    it("richtet eine gewählte Gruppe als Ganzes an der Zeichenfläche aus", async () => {
      const { canvas, config } = grouped();
      const { user } = renderToolbarGroup(ToolbarArrange, { canvas, config });
      await user.click(button("Ausrichten"));
      expect(button("Gleiche Breite")).toBeDisabled();
      await user.click(button("Links ausrichten"));
      expect([element(canvas, "a").x, element(canvas, "c").x]).toEqual([0, 300]);
    });

    it("folgt Excalidraws Gruppenwahl, auch wenn sich nur sie ändert", async () => {
      const { canvas, config } = grouped({});
      const { user } = renderToolbarGroup(ToolbarArrange, { canvas, config });
      await user.click(button("Ausrichten"));
      // In der bearbeiteten Gruppe zählen a und c einzeln: gleiche Breite geht.
      expect(button("Gleiche Breite")).toBeEnabled();
      act(() => canvas.change({ selectedGroupIds: { g: true } }));
      expect(button("Gleiche Breite")).toBeDisabled();
    });

    it("dupliziert die Gruppe und wählt die Kopie als Gruppe", async () => {
      const { canvas, config } = grouped();
      const { user } = renderToolbarGroup(ToolbarArrange, { canvas, config });
      await user.click(button("Duplizieren"));
      expect(canvas.updateScene).toHaveBeenCalledTimes(1);
      const copies = Object.keys(canvas.appState().selectedElementIds);
      expect(copies).toHaveLength(2);
      const groups = Object.keys(canvas.appState().selectedGroupIds as Record<string, true>);
      expect(groups).toHaveLength(1);
      expect(groups[0]).not.toBe("g");
      const model = modelOf(config, canvas);
      for (const copy of copies) {
        expect(model.layouts.desktop!.items.find((item) => item.id === copy)!.groupIds).toEqual(groups);
      }
    });

    it("löscht die Gruppe und hebt auch die Gruppenwahl auf", async () => {
      const { canvas, config } = grouped();
      const { user } = renderToolbarGroup(ToolbarArrange, { canvas, config });
      await user.click(button("Löschen"));
      expect(live(canvas)).not.toContain("a");
      expect(live(canvas)).not.toContain("c");
      expect(canvas.appState()).toMatchObject({ selectedElementIds: {}, selectedGroupIds: {} });
    });
  });
});
