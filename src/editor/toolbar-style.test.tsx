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

import { act, screen, within } from "@testing-library/react";

import { sampleConfig } from "../model/config.testing";
import { IllustrationConfig, LineContent, ShapeContent, TextContent } from "../model/types";
import { SceneInput, modelFromScene } from "./model-from-scene";
import { sceneFromModel } from "./scene-from-model";
import { ToolbarStyle } from "./toolbar-style";
import { FakeAppState, FakeElement, fakeCanvas } from "./toolbar-state.testing";
import { renderToolbarGroup } from "./toolbar.testing";

const mockApplySceneColor = jest.fn();

jest.mock("./excalidraw-host", () => ({
  applySceneColor: (...args: unknown[]) => mockApplySceneColor(...args),
}));

const BOX = { id: "box", type: "rectangle", version: 1, strokeColor: "#000000", backgroundColor: "#E40045" };

/** Die Szene der Beispielgrafik, wie der Host sie einspielt (mit Version wie nach `restoreElements`). */
const sceneOf = (config: IllustrationConfig): FakeElement[] =>
  sceneFromModel(config, "desktop").elements.map((element) => ({ ...element, version: 1 }));

function setup(selected: readonly string[], appState: Partial<FakeAppState> = {}, config = sampleConfig()) {
  const canvas = fakeCanvas(sceneOf(config), {
    selectedElementIds: Object.fromEntries(selected.map((id) => [id, true as const])),
    ...appState,
  });
  const harness = renderToolbarGroup(ToolbarStyle, { canvas, config });
  return { canvas, initial: config, ...harness };
}

/** Was der Host nach einer Änderung auf der Fläche ins Modell liest. */
const readBack = (config: IllustrationConfig, elements: readonly FakeElement[]): IllustrationConfig =>
  modelFromScene(config, "desktop", elements as unknown as SceneInput[]);

const element = (elements: readonly FakeElement[], id: string): FakeElement => elements.find((item) => item.id === id)!;
const button = (name: string | RegExp): HTMLElement => screen.getByRole("button", { name });
const group = (name: string | RegExp): HTMLElement => screen.getByRole("group", { name });
const pressedIn = (name: string | RegExp): string[] =>
  within(group(name))
    .getAllByRole("button")
    .filter((item) => item.getAttribute("aria-pressed") === "true")
    .map((item) => item.getAttribute("aria-label") ?? "");

beforeEach(() => mockApplySceneColor.mockReset());

describe("ToolbarStyle: Farben", () => {
  it("ist nur bei Auswahl aktiv", () => {
    const canvas = fakeCanvas([BOX]);
    renderToolbarGroup(ToolbarStyle, { canvas });
    expect(screen.getByRole("group", { name: "Farbe der Auswahl" })).toBeInTheDocument();
    expect(screen.getByTestId("illustration-stroke-options")).toBeDisabled();
    act(() => canvas.change({ selectedElementIds: { box: true } }));
    expect(screen.getByTestId("illustration-stroke-options")).toBeEnabled();
    expect(screen.getByTestId("illustration-fill-options")).toBeEnabled();
  });

  it("färbt Linie/Text und Füllung der Auswahl auf der Fläche, neue Elemente folgen", async () => {
    const canvas = fakeCanvas([BOX], { selectedElementIds: { box: true } });
    const { user } = renderToolbarGroup(ToolbarStyle, { canvas });
    await user.click(screen.getByTestId("illustration-stroke-options"));
    await user.click(screen.getByTestId("illustration-stroke-swatch-e40045"));
    expect(mockApplySceneColor).toHaveBeenLastCalledWith(canvas.api, "stroke", "#e40045");
    expect(canvas.appState().currentItemStrokeColor).toBe("#e40045");
    await user.click(screen.getByTestId("illustration-fill-options"));
    await user.click(screen.getByTestId("illustration-fill-reset"));
    expect(mockApplySceneColor).toHaveBeenLastCalledWith(canvas.api, "background", "transparent");
    expect(canvas.appState().currentItemBackgroundColor).toBe("transparent");
  });

  it("bietet die Farben der Grafik als eigene Farben an", async () => {
    const canvas = fakeCanvas([BOX], { selectedElementIds: { box: true } });
    const { user } = renderToolbarGroup(ToolbarStyle, { canvas, config: sampleConfig() });
    await user.click(screen.getByTestId("illustration-stroke-options"));
    expect(screen.getByTestId("illustration-stroke-swatch-acb1b6")).toBeInTheDocument();
  });

  it("ist ohne Fläche gesperrt und zeigt sonst nichts", () => {
    renderToolbarGroup(ToolbarStyle, { canvas: null });
    expect(screen.getByTestId("illustration-stroke-options")).toBeDisabled();
    expect(screen.getByTestId("illustration-fill-options")).toBeDisabled();
    expect(screen.queryByRole("group", { name: /Strichstärke/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: "Textformat" })).not.toBeInTheDocument();
  });

  it("füllt nur Flächen: bei einem Pfeil ist die Füllung gesperrt", () => {
    setup(["arrow"]);
    expect(screen.getByTestId("illustration-stroke-options")).toBeEnabled();
    expect(screen.getByTestId("illustration-fill-options")).toBeDisabled();
  });

  it("setzt ohne Auswahl die Farbe für das nächste Element des Zeichenwerkzeugs", async () => {
    const { canvas, user } = setup([], { activeTool: { type: "rectangle", locked: false } });
    await user.click(screen.getByTestId("illustration-fill-options"));
    await user.click(screen.getByTestId("illustration-fill-swatch-ffcd00"));
    expect(mockApplySceneColor).not.toHaveBeenCalled();
    expect(canvas.appState().currentItemBackgroundColor).toBe("#ffcd00");
    expect(canvas.updateScene).toHaveBeenLastCalledWith({
      appState: { currentItemBackgroundColor: "#ffcd00" },
      captureUpdate: "EVENTUALLY",
    });
  });
});

describe("ToolbarStyle: Strich, Ecken, Pfeilspitzen", () => {
  it("zeigt ohne Auswahl mit dem Auswahlwerkzeug nur die Farben", () => {
    setup([]);
    expect(screen.queryByRole("group", { name: /Strichstärke/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: /Ecken/ })).not.toBeInTheDocument();
  });

  it("zeigt bei einem Rechteck Strichstärke und Ecken, nicht Strichart und Pfeilspitzen", () => {
    setup(["box"]);
    expect(pressedIn(/Strichstärke/)).toEqual(["Mittel"]);
    expect(pressedIn(/Ecken/)).toEqual(["Abgerundet"]);
    expect(screen.queryByRole("group", { name: /Strichart/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Pfeilspitze/ })).not.toBeInTheDocument();
  });

  it("ändert die Strichstärke aller passenden gewählten Elemente als einen Undo-Schritt", async () => {
    const { canvas, initial, user } = setup(["box", "arrow", "title"]);
    canvas.updateScene.mockClear();
    await user.click(button("Dick"));
    expect(canvas.updateScene).toHaveBeenCalledTimes(1);
    expect(canvas.updateScene).toHaveBeenCalledWith(expect.objectContaining({ captureUpdate: "IMMEDIATELY" }));
    expect(element(canvas.elements(), "box").strokeWidth).toBe(4);
    expect(element(canvas.elements(), "arrow").strokeWidth).toBe(4);
    expect(element(canvas.elements(), "title").version).toBe(1);
    expect(canvas.appState().currentItemStrokeWidth).toBe(4);
    // Die Auswahl bleibt.
    expect(canvas.appState().selectedElementIds).toEqual({ box: true, arrow: true, title: true });
    expect(pressedIn(/Strichstärke/)).toEqual(["Dick"]);
    const model = readBack(initial, canvas.elements());
    expect((model.elements.box as ShapeContent).strokeWidth).toBe(4);
    expect((model.elements.arrow as LineContent).strokeWidth).toBe(4);
  });

  it("zeigt „gemischt“, wenn die gewählten Elemente verschiedene Werte haben", () => {
    const canvas = fakeCanvas(
      sceneOf(sampleConfig()).map((item) => (item.id === "arrow" ? { ...item, strokeWidth: 1 } : item)),
      { selectedElementIds: { box: true, arrow: true } },
    );
    renderToolbarGroup(ToolbarStyle, { canvas });
    expect(group("Strichstärke (gemischt)")).toBeInTheDocument();
    expect(pressedIn(/Strichstärke/)).toEqual([]);
  });

  it("stellt Pfeile gestrichelt und schaltet Pfeilspitzen", async () => {
    const { canvas, initial, user } = setup(["arrow"]);
    expect(pressedIn(/Strichart/)).toEqual(["Durchgezogen"]);
    expect(button("Pfeilspitze am Ende")).toHaveAttribute("aria-pressed", "true");
    expect(button("Pfeilspitze am Anfang")).toHaveAttribute("aria-pressed", "false");
    await user.click(button("Gestrichelt"));
    await user.click(button("Pfeilspitze am Anfang"));
    await user.click(button("Pfeilspitze am Ende"));
    expect(element(canvas.elements(), "arrow")).toMatchObject({
      strokeStyle: "dashed",
      startArrowhead: "triangle",
      endArrowhead: null,
    });
    expect(readBack(initial, canvas.elements()).elements.arrow).toMatchObject({ dashed: true, startArrow: true });
    expect(readBack(initial, canvas.elements()).elements.arrow).not.toHaveProperty("endArrow");
  });

  it("macht Ecken eckig", async () => {
    const { canvas, initial, user } = setup(["box"]);
    await user.click(button("Eckig"));
    expect(element(canvas.elements(), "box").roundness).toBeNull();
    expect(readBack(initial, canvas.elements()).elements.box).not.toHaveProperty("radius");
    expect(canvas.appState().currentItemRoundness).toBe("sharp");
  });

  it("setzt ohne Auswahl die Vorgaben für das Zeichenwerkzeug", async () => {
    const { canvas, user } = setup([], {
      activeTool: { type: "arrow", locked: false },
      currentItemStrokeWidth: 1,
      currentItemStrokeStyle: "solid",
      currentItemStartArrowhead: null,
      currentItemEndArrowhead: "triangle",
    });
    expect(pressedIn(/Strichstärke/)).toEqual(["Dünn"]);
    expect(screen.queryByRole("group", { name: /Ecken/ })).not.toBeInTheDocument();
    canvas.updateScene.mockClear();
    await user.click(button("Mittel"));
    expect(canvas.updateScene).toHaveBeenLastCalledWith({
      appState: { currentItemStrokeWidth: 2 },
      captureUpdate: "EVENTUALLY",
    });
    await user.click(button("Gestrichelt"));
    await user.click(button("Pfeilspitze am Anfang"));
    expect(canvas.appState()).toMatchObject({
      currentItemStrokeWidth: 2,
      currentItemStrokeStyle: "dashed",
      currentItemStartArrowhead: "triangle",
    });
    expect(pressedIn(/Strichstärke/)).toEqual(["Mittel"]);
    expect(button("Pfeilspitze am Anfang")).toHaveAttribute("aria-pressed", "true");
    expect(canvas.elements().every((item) => item.version === 1)).toBe(true);
  });

  it("bietet Ecken für das Rechteck-Werkzeug und Ausrichtung für das Text-Werkzeug", () => {
    const { canvas } = setup([], { activeTool: { type: "rectangle", locked: false }, currentItemRoundness: "round" });
    expect(pressedIn(/Ecken/)).toEqual(["Abgerundet"]);
    act(() => canvas.change({ activeTool: { type: "text", locked: false }, currentItemTextAlign: "right" }));
    expect(screen.queryByRole("group", { name: /Ecken/ })).not.toBeInTheDocument();
    expect(pressedIn(/Ausrichtung waagerecht/)).toEqual(["Rechtsbündig"]);
    expect(screen.queryByRole("combobox", { name: "Textformat" })).not.toBeInTheDocument();
  });
});

describe("ToolbarStyle: Strichstärke aus anderen Quellen", () => {
  const withWidth = (widths: Record<string, number>): FakeElement[] =>
    sceneOf(sampleConfig()).map((item) => (widths[item.id] === undefined ? item : { ...item, strokeWidth: widths[item.id] }));

  it.each([
    [0.75, "Dünn"],
    [1.5, "Mittel"],
    [3, "Dick"],
    [6, "Dick"],
  ])("zeigt %s px (etwa aus InDesign) als nächstliegende Stärke %s", (width, label) => {
    renderToolbarGroup(ToolbarStyle, { canvas: fakeCanvas(withWidth({ box: width }), { selectedElementIds: { box: true } }) });
    expect(pressedIn(/Strichstärke/)).toEqual([label]);
  });

  it("fasst Werte zusammen, die zur selben Stärke gehören, und setzt beim Klick den genauen Wert", async () => {
    const canvas = fakeCanvas(withWidth({ box: 0.75, arrow: 1 }), { selectedElementIds: { box: true, arrow: true } });
    const { user } = renderToolbarGroup(ToolbarStyle, { canvas });
    expect(pressedIn(/Strichstärke/)).toEqual(["Dünn"]);
    await user.click(button("Dünn"));
    expect(element(canvas.elements(), "box").strokeWidth).toBe(1);
  });
});

describe("ToolbarStyle: runde Ecken nur für Rechtecke", () => {
  it("rundet nur mit dem Rechteck-Werkzeug und merkt sich die Wahl für später", async () => {
    const { canvas, user } = setup([], { activeTool: { type: "rectangle", locked: false }, currentItemRoundness: "sharp" });
    await user.click(button("Abgerundet"));
    expect(canvas.appState().currentItemRoundness).toBe("round");
    // Rauten und Linien zeichnet Excalidraw mit „round“ beim Ziehen rund: dort gilt eckig.
    act(() => canvas.change({ activeTool: { type: "diamond", locked: false } }));
    expect(canvas.appState().currentItemRoundness).toBe("sharp");
    act(() => canvas.change({ activeTool: { type: "line", locked: false } }));
    expect(canvas.appState().currentItemRoundness).toBe("sharp");
    act(() => canvas.change({ activeTool: { type: "rectangle", locked: false } }));
    expect(canvas.appState().currentItemRoundness).toBe("round");
    expect(pressedIn(/Ecken/)).toEqual(["Abgerundet"]);
  });

  it("übernimmt runde Ecken eines gewählten Rechtecks erst für das Rechteck-Werkzeug", async () => {
    const { canvas, user } = setup(["box"], { currentItemRoundness: "sharp" });
    await user.click(button("Eckig"));
    await user.click(button("Abgerundet"));
    expect(element(canvas.elements(), "box").roundness).toEqual({ type: 3 });
    expect(canvas.appState().currentItemRoundness).toBe("sharp");
    act(() => canvas.change({ activeTool: { type: "rectangle", locked: false }, selectedElementIds: {} }));
    expect(canvas.appState().currentItemRoundness).toBe("round");
  });
});

describe("ToolbarStyle: Verbinder", () => {
  it("zeigt bei Pfeilen „Gerade | Rechtwinklig“ und macht sie rechtwinklig als einen Undo-Schritt", async () => {
    const { canvas, initial, user } = setup(["arrow", "box"]);
    expect(pressedIn("Verbinder")).toEqual(["Gerade"]);
    canvas.updateScene.mockClear();
    await user.click(button("Rechtwinklig"));
    expect(canvas.updateScene).toHaveBeenCalledTimes(1);
    expect(canvas.updateScene).toHaveBeenCalledWith(expect.objectContaining({ captureUpdate: "IMMEDIATELY" }));
    expect(element(canvas.elements(), "arrow")).toMatchObject({ elbowed: true, version: 2 });
    expect(element(canvas.elements(), "box").version).toBe(1);
    expect(canvas.appState()).toMatchObject({ currentItemArrowType: "elbow", selectedElementIds: { arrow: true, box: true } });
    expect(pressedIn("Verbinder")).toEqual(["Rechtwinklig"]);
    expect(readBack(initial, canvas.elements()).elements.arrow).toMatchObject({ routing: "elbow" });
    await user.click(button("Gerade"));
    expect(element(canvas.elements(), "arrow")).toMatchObject({ elbowed: false });
    expect(readBack(initial, canvas.elements()).elements.arrow).not.toHaveProperty("routing");
  });

  it("zeigt den Verlauf nur bei Pfeilen, gemischt ohne gedrückten Knopf", () => {
    const config = sampleConfig();
    const scene = [
      ...sceneOf(config),
      { ...element(sceneOf(config), "arrow"), id: "arrow2", elbowed: true },
    ];
    const canvas = fakeCanvas(scene, { selectedElementIds: { box: true } });
    renderToolbarGroup(ToolbarStyle, { canvas, config });
    expect(screen.queryByRole("group", { name: /Verbinder/ })).not.toBeInTheDocument();
    act(() => canvas.change({ selectedElementIds: { arrow: true, arrow2: true } }));
    expect(group("Verbinder (gemischt)")).toBeInTheDocument();
    expect(pressedIn(/Verbinder/)).toEqual([]);
  });

  it("setzt ohne Auswahl mit dem Pfeil-Werkzeug die Vorgabe für neue Pfeile", async () => {
    const { canvas, user } = setup([], { activeTool: { type: "arrow", locked: false }, currentItemArrowType: "sharp" });
    expect(pressedIn("Verbinder")).toEqual(["Gerade"]);
    canvas.updateScene.mockClear();
    await user.click(button("Rechtwinklig"));
    expect(canvas.updateScene).toHaveBeenLastCalledWith({
      appState: { currentItemArrowType: "elbow" },
      captureUpdate: "EVENTUALLY",
    });
    expect(pressedIn("Verbinder")).toEqual(["Rechtwinklig"]);
    act(() => canvas.change({ activeTool: { type: "line", locked: false } }));
    expect(screen.queryByRole("group", { name: /Verbinder/ })).not.toBeInTheDocument();
  });
});

describe("ToolbarStyle: Text", () => {
  it("zeigt das Textformat, „gemischt“ bei verschiedenen Formaten, und setzt eines im Modell", async () => {
    const { canvas, update, config, user } = setup(["title"]);
    const select = screen.getByRole("combobox", { name: "Textformat" });
    expect(select).toHaveDisplayValue("gemischt");
    canvas.updateScene.mockClear();
    await user.selectOptions(select, "Text");
    expect(update).toHaveBeenCalledTimes(1);
    expect(canvas.updateScene).not.toHaveBeenCalled();
    expect((config().elements.title as TextContent).paragraphs.map((paragraph) => paragraph.style)).toEqual(["Text", "Text"]);
    expect(select).toHaveDisplayValue("Text (14 px)");
    // Der Host spielt das Modell ein und liest es unverändert zurück.
    const scene = sceneOf(config());
    expect(element(scene, "title").fontSize).toBe(14);
    expect(readBack(config(), scene).elements.title).toEqual(config().elements.title);
  });

  it("schaltet Fett für die Runs in nicht fetten Formaten", async () => {
    const { config, user } = setup(["title"]);
    expect(button("Fett (gemischt)")).toHaveAttribute("aria-pressed", "false");
    await user.click(button("Fett (gemischt)"));
    const runs = (config().elements.title as TextContent).paragraphs[1]!.runs;
    expect(runs.every((run) => run.bold === true)).toBe(true);
    expect(button("Fett")).toHaveAttribute("aria-pressed", "true");
    await user.click(button("Fett"));
    expect((config().elements.title as TextContent).paragraphs[1]!.runs.some((run) => run.bold)).toBe(false);
  });

  it("richtet freien Text waagerecht auf der Fläche und senkrecht im Modell aus", async () => {
    const { canvas, config, update, user } = setup(["title"]);
    expect(pressedIn(/Ausrichtung waagerecht/)).toEqual(["Linksbündig"]);
    expect(pressedIn(/Ausrichtung senkrecht/)).toEqual(["Oben"]);
    await user.click(button("Zentriert"));
    expect(element(canvas.elements(), "title").textAlign).toBe("center");
    expect((readBack(config(), canvas.elements()).elements.title as TextContent).align).toBe("center");
    expect(update).not.toHaveBeenCalled();
    await user.click(button("Unten"));
    expect((config().elements.title as TextContent).vAlign).toBe("bottom");
    expect(pressedIn(/Ausrichtung senkrecht/)).toEqual(["Unten"]);
  });

  it("bietet für Beschriftungen Format und Fett, aber keine Ausrichtung (die Seite zeichnet sie mittig)", async () => {
    const { config, user } = setup(["box"]);
    const select = screen.getByRole("combobox", { name: "Textformat" });
    expect(select).toHaveDisplayValue("Text (14 px)");
    expect(screen.queryByRole("group", { name: /Ausrichtung/ })).not.toBeInTheDocument();
    await user.selectOptions(select, "Head");
    expect((config().elements.box as ShapeContent).label![0]!.style).toBe("Head");
    // „Head“ ist fett: Fett ändert dann nichts mehr.
    expect(button("Fett")).toBeDisabled();
  });

  it("sperrt die Text-Werkzeuge des Modells, solange ein Text bearbeitet wird", () => {
    const { canvas } = setup(["title"]);
    expect(screen.getByRole("combobox", { name: "Textformat" })).toBeEnabled();
    act(() => canvas.change({ editingTextElement: { id: "title" } }));
    expect(screen.getByRole("combobox", { name: "Textformat" })).toBeDisabled();
    expect(button("Fett (gemischt)")).toBeDisabled();
    expect(within(group(/Ausrichtung senkrecht/)).getByRole("button", { name: "Unten" })).toBeDisabled();
  });
});
