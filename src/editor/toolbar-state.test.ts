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

import { act, renderHook } from "@testing-library/react";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { AppState, ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";

import { IDLE_CANVAS, canvasStateOf, sameCanvasState, useCanvasState } from "./toolbar-state";
import { FakeAppState, FakeElement, fakeCanvas } from "./toolbar-state.testing";

const ELEMENTS: FakeElement[] = [
  { id: "unten", type: "rectangle", version: 1, strokeColor: "#000000" },
  { id: "weg", type: "ellipse", version: 2, isDeleted: true },
  { id: "oben", type: "text", version: 3, strokeColor: "#e40045" },
];

const read = (elements: readonly FakeElement[], appState: Partial<FakeAppState>) => {
  const canvas = fakeCanvas(elements, appState);
  return canvasStateOf(
    canvas.api.getSceneElementsIncludingDeleted() as readonly ExcalidrawElement[],
    canvas.api.getAppState() as AppState,
  );
};

describe("canvasStateOf", () => {
  it("liest Werkzeug, Sperre, Zoom, Raster und Einrasten", () => {
    const state = read([], {
      activeTool: { type: "ellipse", locked: true },
      zoom: { value: 1.5 },
      gridModeEnabled: true,
      objectsSnapModeEnabled: false,
    });
    expect(state).toMatchObject({ tool: "ellipse", toolLocked: true, zoom: 1.5, grid: true, snap: false });
  });

  it("liefert die Auswahl als sortierte IDs und die Elemente in Ebenenreihenfolge", () => {
    const state = read(ELEMENTS, { selectedElementIds: { oben: true, unten: true, weg: true } });
    expect(state.selectedIds).toEqual(["oben", "unten"]);
    expect(state.selected.map((element) => element.id)).toEqual(["unten", "oben"]);
  });

  it("ist ohne Auswahl leer", () => {
    const state = read(ELEMENTS, {});
    expect(state.selectedIds).toEqual([]);
    expect(state.selected).toEqual([]);
  });
});

describe("sameCanvasState", () => {
  it("erkennt einen unveränderten Stand", () => {
    const state = { selectedElementIds: { oben: true as const } };
    expect(sameCanvasState(read(ELEMENTS, state), read(ELEMENTS, state))).toBe(true);
  });

  it("erkennt Änderungen an einem gewählten Element über seine Version", () => {
    const state = { selectedElementIds: { oben: true as const } };
    const changed = ELEMENTS.map((element) => (element.id === "oben" ? { ...element, version: 4 } : element));
    expect(sameCanvasState(read(ELEMENTS, state), read(changed, state))).toBe(false);
  });

  it("übergeht Änderungen an nicht gewählten Elementen und am Bildausschnitt", () => {
    const changed = ELEMENTS.map((element) => (element.id === "unten" ? { ...element, version: 9 } : element));
    expect(
      sameCanvasState(
        read(ELEMENTS, { selectedElementIds: { oben: true } }),
        read(changed, { selectedElementIds: { oben: true }, scrollX: 120 }),
      ),
    ).toBe(true);
  });

  it.each([
    ["Werkzeug", { activeTool: { type: "arrow", locked: false } }],
    ["Sperre", { activeTool: { type: "selection", locked: true } }],
    ["Zoom", { zoom: { value: 2 } }],
    ["Raster", { gridModeEnabled: true }],
    ["Einrasten", { objectsSnapModeEnabled: true }],
    ["Auswahl", { selectedElementIds: { unten: true as const } }],
  ])("erkennt eine Änderung an %s", (_name, change) => {
    expect(sameCanvasState(read(ELEMENTS, {}), read(ELEMENTS, change))).toBe(false);
  });
});

describe("useCanvasState", () => {
  it("ist ohne Fläche untätig", () => {
    const { result } = renderHook(() => useCanvasState(null));
    expect(result.current).toBe(IDLE_CANVAS);
  });

  it("liest den Stand beim Anmelden und folgt Excalidraws onChange", () => {
    const canvas = fakeCanvas(ELEMENTS, { activeTool: { type: "rectangle", locked: false } });
    const { result } = renderHook(() => useCanvasState(canvas.api));
    expect(result.current.tool).toBe("rectangle");
    expect(canvas.listeners()).toBe(1);

    // Etwa „O“ auf der Fläche: Excalidraw wechselt selbst und meldet es.
    act(() => canvas.change({ activeTool: { type: "ellipse", locked: false } }));
    expect(result.current.tool).toBe("ellipse");

    act(() => canvas.change({ selectedElementIds: { oben: true } }));
    expect(result.current.selected.map((element) => element.id)).toEqual(["oben"]);
  });

  it("behält den Stand bei Änderungen, die die Leiste nicht betreffen", () => {
    const canvas = fakeCanvas(ELEMENTS);
    const { result } = renderHook(() => useCanvasState(canvas.api));
    const before = result.current;
    act(() => canvas.change({ scrollX: 300, scrollY: -40 }));
    expect(result.current).toBe(before);
  });

  it("meldet sich ab, wenn die Fläche geht oder wechselt", () => {
    const first = fakeCanvas(ELEMENTS, { zoom: { value: 2 } });
    const second = fakeCanvas([], { zoom: { value: 0.5 } });
    const { result, rerender, unmount } = renderHook(
      ({ api }: { api: ExcalidrawImperativeAPI | null }) => useCanvasState(api),
      { initialProps: { api: first.api as ExcalidrawImperativeAPI | null } },
    );
    expect(result.current.zoom).toBe(2);

    rerender({ api: second.api });
    expect(first.listeners()).toBe(0);
    expect(result.current.zoom).toBe(0.5);

    rerender({ api: null });
    expect(second.listeners()).toBe(0);
    expect(result.current).toBe(IDLE_CANVAS);

    rerender({ api: first.api });
    unmount();
    expect(first.listeners()).toBe(0);
  });
});
