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

import { act, fireEvent, screen } from "@testing-library/react";

import { SAMPLE_ICON, iconSampleConfig } from "../model/config.testing";
import { IconContent } from "../model/types";
import { CANVAS_ID, sceneFromModel } from "./scene-from-model";
import { ToolbarInsert } from "./toolbar-insert";
import { FakeElement, fakeCanvas } from "./toolbar-state.testing";
import { renderToolbarGroup } from "./toolbar.testing";

const shape = (id: string, overrides: Partial<FakeElement> = {}): FakeElement => ({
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

const button = (name: string): HTMLElement => screen.getByRole("button", { name });
const pressed = (name: string): string | null => button(name).getAttribute("aria-pressed");
const lastScene = (canvas: ReturnType<typeof fakeCanvas>) =>
  canvas.updateScene.mock.calls.at(-1)![0] as { elements: FakeElement[]; appState?: Record<string, unknown>; captureUpdate: string };

beforeEach(() => window.localStorage.clear());

describe("ToolbarInsert", () => {
  it("bietet Icon, Gruppieren, Gruppe lösen und Sperren mit Kürzel im Tooltip", () => {
    renderToolbarGroup(ToolbarInsert, { canvas: fakeCanvas() });
    const group = screen.getByRole("group", { name: "Einfügen" });
    const names = Array.from(group.querySelectorAll("button")).map((element) => element.getAttribute("aria-label"));
    expect(names).toEqual(["Icon einfügen", "Gruppieren", "Gruppe lösen", "Sperren", "Alle entsperren"]);
    expect(button("Gruppieren")).toHaveAttribute("title", "Gruppieren (Strg+G)");
    expect(button("Gruppe lösen")).toHaveAttribute("title", "Gruppe lösen (Strg+Umschalt+G)");
    expect(button("Sperren")).toHaveAttribute("title", expect.stringContaining("(Strg+Umschalt+L)"));
  });

  it("ist ohne Fläche gesperrt", () => {
    renderToolbarGroup(ToolbarInsert, { canvas: null });
    for (const name of ["Icon einfügen", "Gruppieren", "Gruppe lösen", "Sperren", "Alle entsperren"]) {
      expect(button(name)).toBeDisabled();
    }
  });

  describe("Icon einfügen", () => {
    it("fügt per Doppelklick ein Icon in Anthrazit in die Mitte des sichtbaren Bereichs ein und schließt", async () => {
      const { user, config } = renderToolbarGroup(ToolbarInsert, { canvas: fakeCanvas() });
      await user.click(button("Icon einfügen"));
      fireEvent.doubleClick(button("Stern (Form)"));
      const [id, content] = Object.entries(config().elements).find(([, element]) => element.type === "icon")!;
      expect(content).toMatchObject({ type: "icon", icon: "shape/stern", color: "#303C49", viewBox: "0 0 16 16" });
      expect((content as IconContent).paths.length).toBeGreaterThan(0);
      // Fläche 800 × 600 bei Zoom 1 ohne Verschiebung: Mitte (400, 300).
      expect(config().layouts.desktop!.items.at(-1)).toEqual({ id, x: 376, y: 276, w: 48, h: 48, rotation: 0 });
      expect(screen.queryByRole("searchbox", { name: "Icons durchsuchen" })).toBeNull();
    });

    it("wählt das neue Icon, sobald der Host es in die Szene gespielt hat", async () => {
      const canvas = fakeCanvas([], { activeTool: { type: "rectangle", locked: false } });
      const { user, config } = renderToolbarGroup(ToolbarInsert, { canvas });
      await user.click(button("Icon einfügen"));
      fireEvent.doubleClick(button("Stern (Form)"));
      const [id] = Object.entries(config().elements).find(([, element]) => element.type === "icon")!;
      expect(canvas.appState().selectedElementIds).toEqual({});
      act(() => canvas.change({}, sceneFromModel(config(), "desktop").elements as unknown as FakeElement[]));
      expect(canvas.appState().selectedElementIds).toEqual({ [id]: true });
      expect(canvas.appState().activeTool.type).toBe("selection");
      expect(lastScene(canvas).captureUpdate).toBe("NEVER");
    });

    it("wählt per Klick und fügt mit „Einfügen“ in der zuletzt gewählten Linienfarbe ein", async () => {
      const { user, config } = renderToolbarGroup(ToolbarInsert, {
        canvas: fakeCanvas([], { currentItemStrokeColor: "#E40045" }),
      });
      await user.click(button("Icon einfügen"));
      expect(screen.getByRole("button", { name: "Einfügen" })).toBeDisabled();
      await user.click(button("Kreis"));
      await user.click(screen.getByRole("button", { name: "Einfügen" }));
      expect(Object.values(config().elements).find((element) => element.type === "icon")).toMatchObject({
        icon: "shape/kreis",
        color: "#E40045",
      });
      // Zuletzt verwendet: beim nächsten Öffnen oben.
      await user.click(button("Icon einfügen"));
      expect(screen.getByRole("region", { name: "Zuletzt verwendet" })).toBeInTheDocument();
    });
  });

  describe("Icon ersetzen", () => {
    /** `iconSampleConfig` auf der Fläche, `ids` gewählt. */
    function iconBoard(...ids: string[]) {
      const config = iconSampleConfig();
      const elements = sceneFromModel(config, "desktop").elements as unknown as FakeElement[];
      const canvas = fakeCanvas(elements, { selectedElementIds: Object.fromEntries(ids.map((id) => [id, true])) });
      return renderToolbarGroup(ToolbarInsert, { canvas, config });
    }
    const icons = (elements: Record<string, { type: string }>): string[] =>
      Object.entries(elements)
        .filter(([, element]) => element.type === "icon")
        .map(([id]) => id);

    it("heißt bei genau einem gewählten Icon „Icon ersetzen“, sonst „Icon einfügen“", () => {
      iconBoard("star");
      expect(button("Icon ersetzen")).toHaveAttribute("title", expect.stringContaining("ersetzen"));
      expect(screen.queryByRole("button", { name: "Icon einfügen" })).toBeNull();
    });

    it("bleibt bei mehreren oder anderen gewählten Elementen beim Einfügen", () => {
      iconBoard("star", "box");
      expect(button("Icon einfügen")).toBeEnabled();
      expect(screen.queryByRole("button", { name: "Icon ersetzen" })).toBeNull();
    });

    it("ersetzt das gewählte Icon, statt ein neues einzufügen; Farbe, Höhe und Mitte bleiben", async () => {
      const { user, config } = iconBoard("star");
      await user.click(button("Icon ersetzen"));
      expect(screen.getByRole("group", { name: "Icon ersetzen" })).toBeInTheDocument();
      await user.click(button("Kreis"));
      await user.click(screen.getByRole("button", { name: "Ersetzen" }));
      expect(icons(config().elements)).toEqual(["star"]);
      expect(config().elements.star).toMatchObject({ type: "icon", icon: "shape/kreis", color: SAMPLE_ICON.color });
      expect(config().layouts.desktop!.items.at(-1)).toMatchObject({ id: "star", x: 600, y: 200, h: 48, rotation: 30 });
      expect(screen.queryByRole("group", { name: "Icon ersetzen" })).toBeNull();
    });

    it("ersetzt per Doppelklick und merkt sich das Icon als zuletzt verwendet", async () => {
      const { user, config } = iconBoard("star");
      await user.click(button("Icon ersetzen"));
      fireEvent.doubleClick(button("Kreis"));
      expect(config().elements.star).toMatchObject({ icon: "shape/kreis" });
      await user.click(button("Icon ersetzen"));
      expect(screen.getByRole("region", { name: "Zuletzt verwendet" })).toBeInTheDocument();
    });
  });

  describe("Gruppen", () => {
    it("gruppiert wie Strg+G, zeigt die Gruppe an und löst sie wieder", async () => {
      const canvas = fakeCanvas([shape("a"), shape("b"), shape("c")], { selectedElementIds: { a: true, b: true } });
      const { user } = renderToolbarGroup(ToolbarInsert, { canvas });
      expect(button("Gruppieren")).toBeEnabled();
      expect(pressed("Gruppieren")).toBe("false");
      expect(button("Gruppe lösen")).toBeDisabled();

      await user.click(button("Gruppieren"));
      const grouped = lastScene(canvas);
      expect(grouped.captureUpdate).toBe("IMMEDIATELY");
      const [groupId] = grouped.elements[0]!.groupIds as string[];
      expect(grouped.elements.map((element) => element.groupIds)).toEqual([[groupId], [groupId], []]);
      expect(grouped.appState).toEqual({ selectedGroupIds: { [groupId!]: true } });
      expect(pressed("Gruppieren")).toBe("true");
      expect(button("Gruppieren")).toBeDisabled();
      expect(button("Gruppe lösen")).toBeEnabled();

      await user.click(button("Gruppe lösen"));
      expect(lastScene(canvas).elements.map((element) => element.groupIds)).toEqual([[], [], []]);
      expect(lastScene(canvas).appState).toEqual({ selectedGroupIds: {} });
      expect(pressed("Gruppieren")).toBe("false");
      expect(button("Gruppe lösen")).toBeDisabled();
    });

    it("zeigt eine per Kürzel auf der Fläche gebildete Gruppe an", () => {
      const canvas = fakeCanvas([shape("a"), shape("b")]);
      renderToolbarGroup(ToolbarInsert, { canvas });
      act(() =>
        canvas.change({ selectedElementIds: { a: true, b: true }, selectedGroupIds: { g: true } }, [
          shape("a", { groupIds: ["g"], version: 2 }),
          shape("b", { groupIds: ["g"], version: 2 }),
        ]),
      );
      expect(pressed("Gruppieren")).toBe("true");
      expect(button("Gruppe lösen")).toBeEnabled();
    });

    it("gruppiert kein einzelnes Element", () => {
      renderToolbarGroup(ToolbarInsert, { canvas: fakeCanvas([shape("a")], { selectedElementIds: { a: true } }) });
      expect(button("Gruppieren")).toBeDisabled();
    });
  });

  describe("Sperre", () => {
    it("sperrt die Auswahl, zeigt sie als gesperrt und entsperrt sie wieder", async () => {
      const canvas = fakeCanvas([shape("a"), shape("b")], { selectedElementIds: { a: true } });
      const { user } = renderToolbarGroup(ToolbarInsert, { canvas });
      expect(pressed("Sperren")).toBe("false");
      await user.click(button("Sperren"));
      expect(lastScene(canvas).elements.map((element) => element.locked)).toEqual([true, false]);
      expect(lastScene(canvas).captureUpdate).toBe("IMMEDIATELY");
      expect(pressed("Sperren")).toBe("true");
      await user.click(button("Sperren"));
      expect(lastScene(canvas).elements.map((element) => element.locked)).toEqual([false, false]);
      expect(pressed("Sperren")).toBe("false");
    });

    it("entsperrt ohne Auswahl alles Gesperrte außer der Fläche und wählt es", async () => {
      const canvas = fakeCanvas([shape(CANVAS_ID, { locked: true }), shape("a", { locked: true }), shape("b")]);
      const { user } = renderToolbarGroup(ToolbarInsert, { canvas });
      expect(button("Sperren")).toBeDisabled();
      expect(button("Alle entsperren")).toBeEnabled();
      await user.click(button("Alle entsperren"));
      expect(lastScene(canvas).elements.map((element) => element.locked)).toEqual([true, false, false]);
      expect(lastScene(canvas).appState).toEqual({ selectedElementIds: { a: true } });
      expect(button("Alle entsperren")).toBeDisabled();
    });

    it("bietet „Alle entsperren“ nur ohne Auswahl und mit Gesperrtem an", () => {
      const canvas = fakeCanvas([shape(CANVAS_ID, { locked: true }), shape("a")]);
      renderToolbarGroup(ToolbarInsert, { canvas });
      expect(button("Alle entsperren")).toBeDisabled();
      act(() => canvas.change({ selectedElementIds: { a: true } }, [shape(CANVAS_ID, { locked: true }), shape("a", { locked: true, version: 2 })]));
      expect(button("Alle entsperren")).toBeDisabled();
    });
  });
});
