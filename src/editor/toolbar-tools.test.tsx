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

import { sampleConfig } from "../model/config.testing";
import { IllustrationConfig, LineContent } from "../model/types";
import { SceneInput, modelFromScene } from "./model-from-scene";
import { sceneFromModel } from "./scene-from-model";
import { ToolbarTools, ToolbarView, zoomedView } from "./toolbar-tools";
import { FakeAppState, FakeElement, fakeCanvas } from "./toolbar-state.testing";
import { renderToolbarGroup } from "./toolbar.testing";

const TOOLS: [string, string, string][] = [
  ["Auswahl", "selection", "V"],
  ["Hand", "hand", "H"],
  ["Rechteck", "rectangle", "R"],
  ["Ellipse", "ellipse", "O"],
  ["Raute", "diamond", "D"],
  ["Linie", "line", "L"],
  ["Pfeil", "arrow", "A"],
  ["Text", "text", "T"],
];

const pressed = (name: string): string | null => screen.getByRole("button", { name }).getAttribute("aria-pressed");

describe("ToolbarTools", () => {
  it("bietet die Werkzeuge mit Kürzel im Tooltip in der Reihenfolge der Spec", () => {
    renderToolbarGroup(ToolbarTools, { canvas: fakeCanvas() });
    const group = screen.getByRole("group", { name: "Werkzeuge" });
    const names = Array.from(group.querySelectorAll("button")).map((button) => button.getAttribute("aria-label"));
    const tools = TOOLS.map(([name]) => name);
    expect(names).toEqual([...tools.slice(0, 7), "Verbinden", ...tools.slice(7), "Bild einfügen", "Werkzeug behalten"]);
    for (const [name, , key] of TOOLS) {
      expect(screen.getByRole("button", { name })).toHaveAttribute("title", expect.stringMatching(new RegExp(`\\(${key}\\)$`)));
    }
    expect(screen.getByRole("button", { name: "Werkzeug behalten" })).toHaveAttribute("title", expect.stringContaining("(Q)"));
  });

  it.each(TOOLS)("wählt %s auf der Fläche", async (name, type) => {
    const canvas = fakeCanvas([], { activeTool: { type: type === "selection" ? "hand" : "selection", locked: false } });
    const { user } = renderToolbarGroup(ToolbarTools, { canvas });
    await user.click(screen.getByRole("button", { name }));
    expect(canvas.setActiveTool).toHaveBeenLastCalledWith({ type });
    expect(pressed(name)).toBe("true");
  });

  it("markiert das aktive Werkzeug auch nach einem Tastenkürzel auf der Fläche", () => {
    const canvas = fakeCanvas();
    renderToolbarGroup(ToolbarTools, { canvas });
    expect(pressed("Auswahl")).toBe("true");
    expect(pressed("Ellipse")).toBe("false");
    // „O“ auf der Fläche: Excalidraw wechselt selbst und meldet es über onChange.
    act(() => canvas.change({ activeTool: { type: "ellipse", locked: false } }));
    expect(pressed("Ellipse")).toBe("true");
    expect(pressed("Auswahl")).toBe("false");
  });

  it("behält das Werkzeug wie Excalidraws Schloss und gibt es wieder frei", async () => {
    const canvas = fakeCanvas([], { activeTool: { type: "rectangle", locked: false } });
    const { user } = renderToolbarGroup(ToolbarTools, { canvas });
    expect(pressed("Werkzeug behalten")).toBe("false");
    await user.click(screen.getByRole("button", { name: "Werkzeug behalten" }));
    expect(canvas.setActiveTool).toHaveBeenLastCalledWith({ type: "rectangle", locked: true });
    expect(pressed("Werkzeug behalten")).toBe("true");
    expect(pressed("Rechteck")).toBe("true");
    // Wie das Schloss in Excalidraw: Freigeben führt zurück zur Auswahl.
    await user.click(screen.getByRole("button", { name: "Werkzeug behalten" }));
    expect(canvas.setActiveTool).toHaveBeenLastCalledWith({ type: "selection", locked: false });
    expect(pressed("Werkzeug behalten")).toBe("false");
    expect(pressed("Auswahl")).toBe("true");
  });

  it("zeigt eine per Q gesetzte Sperre an", () => {
    const canvas = fakeCanvas();
    renderToolbarGroup(ToolbarTools, { canvas });
    act(() => canvas.change({ activeTool: { type: "selection", locked: true } }));
    expect(pressed("Werkzeug behalten")).toBe("true");
  });

  it("fügt ein Bild aus der Mediathek ein", async () => {
    const { user, pickImage, insertImage } = renderToolbarGroup(ToolbarTools, { canvas: fakeCanvas() });
    await user.click(screen.getByRole("button", { name: "Bild einfügen" }));
    expect(pickImage).toHaveBeenCalledWith("Bild einfügen", insertImage);
  });

  it("ist ohne Fläche gesperrt", () => {
    renderToolbarGroup(ToolbarTools, { canvas: null });
    for (const button of screen.getByRole("group", { name: "Werkzeuge" }).querySelectorAll("button")) {
      expect(button).toBeDisabled();
    }
  });
});

describe("ToolbarTools: Verbinden", () => {
  /** Die Szene der Beispielgrafik, wie der Host sie einspielt (mit Version wie nach `restoreElements`). */
  const sceneOf = (config: IllustrationConfig): FakeElement[] =>
    sceneFromModel(config, "desktop").elements.map((element) => ({ ...element, version: 1 }));

  function setup(selected: readonly string[], appState: Partial<FakeAppState> = {}) {
    const config = sampleConfig();
    const canvas = fakeCanvas(sceneOf(config), {
      selectedElementIds: Object.fromEntries(selected.map((id) => [id, true as const])),
      ...appState,
    });
    return { canvas, ...renderToolbarGroup(ToolbarTools, { canvas, config }), initial: config };
  }

  const connect = (): HTMLElement => screen.getByRole("button", { name: "Verbinden" });
  const newArrow = (elements: readonly FakeElement[]): FakeElement =>
    elements.find((element) => element.type === "arrow" && element.id !== "arrow")!;

  it("ist nur bei genau zwei Formen aktiv", () => {
    const { canvas } = setup([]);
    expect(connect()).toBeDisabled();
    expect(connect()).toHaveAttribute("title", expect.stringContaining("zuerst gewählten"));
    act(() => canvas.change({ selectedElementIds: { photo: true, box: true } }));
    expect(connect()).toBeEnabled();
    act(() => canvas.change({ selectedElementIds: { photo: true, box: true, title: true } }));
    expect(connect()).toBeDisabled();
    act(() => canvas.change({ selectedElementIds: { box: true, arrow: true } }));
    expect(connect()).toBeDisabled();
  });

  it("verbindet die zuerst gewählte mit der zweiten Form als einen Undo-Schritt, danach ist der Pfeil gewählt", async () => {
    const { canvas, initial, user } = setup(["box", "photo"], { currentItemStrokeColor: "#E40045", currentItemStrokeWidth: 4 });
    canvas.updateScene.mockClear();
    await user.click(connect());
    expect(canvas.updateScene).toHaveBeenCalledTimes(1);
    expect(canvas.updateScene).toHaveBeenCalledWith(expect.objectContaining({ captureUpdate: "IMMEDIATELY" }));
    const arrow = newArrow(canvas.elements());
    expect(canvas.elements().at(-1)).toBe(arrow);
    expect(arrow).toMatchObject({
      strokeColor: "#E40045",
      strokeWidth: 4,
      elbowed: false,
      startBinding: expect.objectContaining({ elementId: "box" }),
      endBinding: expect.objectContaining({ elementId: "photo" }),
    });
    expect(canvas.appState().selectedElementIds).toEqual({ [arrow.id]: true });
    // Der Host liest den neuen Pfeil samt Bindungen ins Modell.
    const model = modelFromScene(initial, "desktop", canvas.elements() as unknown as SceneInput[]);
    expect(model.elements[arrow.id]).toMatchObject({ type: "arrow", startBinding: "box", endBinding: "photo", endArrow: true });
  });

  it("verbindet rechtwinklig, wenn das die Vorgabe für Pfeile ist", async () => {
    const { canvas, initial, user } = setup(["photo", "box"], { currentItemArrowType: "elbow" });
    await user.click(connect());
    const arrow = newArrow(canvas.elements());
    expect(arrow).toMatchObject({ elbowed: true, startBinding: expect.objectContaining({ elementId: "photo" }) });
    const model = modelFromScene(initial, "desktop", canvas.elements() as unknown as SceneInput[]);
    expect((model.elements[arrow.id] as LineContent).routing).toBe("elbow");
  });
});

describe("zoomedView", () => {
  const view = { zoom: { value: 1 }, scrollX: -40, scrollY: 25, width: 800, height: 600 };
  /** Der Szenenpunkt in der Mitte der Fläche. */
  const center = (state: { zoom: { value: number }; scrollX: number; scrollY: number }) => ({
    x: view.width / 2 / state.zoom.value - state.scrollX,
    y: view.height / 2 / state.zoom.value - state.scrollY,
  });

  it("zoomt um die Mitte der Fläche", () => {
    const next = zoomedView(view, 1.5);
    expect(next.zoom.value).toBe(1.5);
    expect(center(next).x).toBeCloseTo(center(view).x);
    expect(center(next).y).toBeCloseTo(center(view).y);
  });

  it("hält den Zoom zwischen 10 % und 3000 % und rundet wie Excalidraw", () => {
    expect(zoomedView(view, 0.01).zoom.value).toBe(0.1);
    expect(zoomedView(view, 99).zoom.value).toBe(30);
    expect(zoomedView({ ...view, zoom: { value: 1.2 } }, 1.2 + 0.1).zoom.value).toBe(1.3);
  });
});

describe("ToolbarView", () => {
  it("zoomt in Schritten von 10 % und zeigt den Zoom an", async () => {
    const canvas = fakeCanvas();
    const { user } = renderToolbarGroup(ToolbarView, { canvas });
    const reset = screen.getByRole("button", { name: "Zoom auf 100 % zurücksetzen" });
    expect(reset).toHaveTextContent("100 %");
    await user.click(screen.getByRole("button", { name: "Vergrößern" }));
    expect(canvas.updateScene).toHaveBeenLastCalledWith({
      appState: expect.objectContaining({ zoom: { value: 1.1 } }),
      captureUpdate: "EVENTUALLY",
    });
    expect(reset).toHaveTextContent("110 %");
    await user.click(screen.getByRole("button", { name: "Verkleinern" }));
    await user.click(screen.getByRole("button", { name: "Verkleinern" }));
    expect(canvas.appState().zoom.value).toBe(0.9);
    expect(reset).toHaveTextContent("90 %");
  });

  it("setzt den Zoom auf 100 % zurück und passt alles ein", async () => {
    const canvas = fakeCanvas([], { zoom: { value: 2.5 } });
    const { user } = renderToolbarGroup(ToolbarView, { canvas });
    await user.click(screen.getByRole("button", { name: "Zoom auf 100 % zurücksetzen" }));
    expect(canvas.appState().zoom.value).toBe(1);
    await user.click(screen.getByRole("button", { name: "Alles einpassen" }));
    expect(canvas.scrollToContent).toHaveBeenCalledWith(undefined, { fitToContent: true, animate: true });
  });

  it("sperrt Vergrößern und Verkleinern an den Grenzen", () => {
    const canvas = fakeCanvas([], { zoom: { value: 30 } });
    renderToolbarGroup(ToolbarView, { canvas });
    expect(screen.getByRole("button", { name: "Vergrößern" })).toBeDisabled();
    act(() => canvas.change({ zoom: { value: 0.1 } }));
    expect(screen.getByRole("button", { name: "Verkleinern" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Vergrößern" })).toBeEnabled();
  });

  it("schaltet Raster und Einrasten wie Excalidraw im Wechsel", async () => {
    const canvas = fakeCanvas();
    const { user } = renderToolbarGroup(ToolbarView, { canvas });
    expect(pressed("Raster")).toBe("false");
    expect(pressed("Einrasten")).toBe("false");
    await user.click(screen.getByRole("button", { name: "Raster" }));
    expect(canvas.appState()).toMatchObject({ gridModeEnabled: true, objectsSnapModeEnabled: false });
    expect(pressed("Raster")).toBe("true");
    await user.click(screen.getByRole("button", { name: "Einrasten" }));
    expect(canvas.appState()).toMatchObject({ gridModeEnabled: false, objectsSnapModeEnabled: true });
    expect(pressed("Raster")).toBe("false");
    expect(pressed("Einrasten")).toBe("true");
    await user.click(screen.getByRole("button", { name: "Einrasten" }));
    expect(canvas.appState().objectsSnapModeEnabled).toBe(false);
  });

  it("zeigt per Tastenkürzel geändertes Raster an", () => {
    const canvas = fakeCanvas();
    renderToolbarGroup(ToolbarView, { canvas });
    act(() => canvas.change({ gridModeEnabled: true }));
    expect(pressed("Raster")).toBe("true");
  });

  it("ist ohne Fläche gesperrt", () => {
    renderToolbarGroup(ToolbarView, { canvas: null });
    for (const button of screen.getByRole("group", { name: "Ansicht" }).querySelectorAll("button")) {
      expect(button).toBeDisabled();
    }
  });
});
