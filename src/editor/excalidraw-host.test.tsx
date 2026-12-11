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

import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";

import { SAMPLE_ICON, iconSampleConfig, sampleConfig } from "../model/config.testing";
import { IllustrationConfig, LineContent, TextContent } from "../model/types";
import { setCanvasSize } from "./editor-ops";
import { CANVAS_ID, SceneElement, sceneFromModel } from "./scene-from-model";
import { ExcalidrawCanvas, applySceneColor, refreshTexts } from "./excalidraw-host";
import { iconFileOf } from "./scene-icon";

/**
 * Bildet die Startreihenfolge von Excalidraw 0.18.1 nach: Die App erscheint
 * erst nach dem Laden der Sprache (`lang`), ruft `excalidrawAPI` im
 * Konstruktor – also beim Rendern – auf und meldet sich per `onChange` erst,
 * wenn `initialData` geladen ist (`mockLoad`).
 */
const mockState: {
  props: Record<string, unknown>;
  rendering: boolean;
  delayed: boolean;
  lang: () => void;
} = { props: {}, rendering: false, delayed: false, lang: () => undefined };
const mockUpdatesWhileRendering: unknown[] = [];
const mockApi = {
  updateScene: jest.fn((update: unknown) => {
    if (mockState.rendering) mockUpdatesWhileRendering.push(update);
  }),
  addFiles: jest.fn(),
  getSceneElementsIncludingDeleted: jest.fn((): SceneElement[] => []),
  getAppState: jest.fn(() => ({ selectedElementIds: {} as Record<string, true> })),
};

/** `restoreElements`; sonst unverändert, Tests zu `refreshTexts` rechnen das Umbrechen nach. */
const mockRestore = jest.fn((elements: unknown[], _local?: unknown, _options?: unknown) => elements);

const mockLoad = () =>
  (mockState.props.onChange as (...args: unknown[]) => void)(
    (mockState.props.initialData as { elements: unknown[] }).elements,
    { selectedElementIds: {}, cursorButton: "up", editingTextElement: null, newElement: null },
    {},
  );

jest.mock("@excalidraw/excalidraw", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  const MockApp = (props: Record<string, unknown>) => {
    mockReact.useState(() => {
      mockState.rendering = true;
      (props.excalidrawAPI as (mockArg: unknown) => void)(mockApi);
      mockState.rendering = false;
      return null;
    });
    mockReact.useEffect(() => {
      if (!mockState.delayed) mockLoad();
    }, []);
    return mockReact.createElement("div", { "data-testid": "excalidraw" });
  };
  return {
    Excalidraw: (props: Record<string, unknown>) => {
      mockState.props = props;
      const [ready, setReady] = mockReact.useState(!mockState.delayed);
      mockState.lang = () => setReady(true);
      return ready ? mockReact.createElement(MockApp, props) : null;
    },
    restoreElements: (elements: unknown[], local: unknown, options: unknown) => mockRestore(elements, local, options),
    newElementWith: (element: { version?: number }, updates: object) => ({
      ...element,
      ...updates,
      version: (element.version ?? 0) + 1,
    }),
    getSceneVersion: (elements: { version?: number }[]) =>
      elements.reduce((sum, element) => sum + (element.version ?? 0), 0),
    CaptureUpdateAction: { IMMEDIATELY: "IMMEDIATELY", NEVER: "NEVER", EVENTUALLY: "EVENTUALLY" },
    FONT_FAMILY: { Virgil: 1, Helvetica: 2, Cascadia: 3, Excalifont: 5 },
  };
});

const appState = (overrides: Record<string, unknown> = {}) => ({
  selectedElementIds: {},
  cursorButton: "up",
  editingTextElement: null,
  newElement: null,
  ...overrides,
});

const sceneChange = (elements: SceneElement[], state = appState()) =>
  act(() => (mockState.props.onChange as (...args: unknown[]) => void)(elements, state, {}));

const edited = (config: IllustrationConfig, id: string, updates: Record<string, unknown>): SceneElement[] =>
  sceneFromModel(config, "desktop").elements.map((element) =>
    element.id === id ? { ...element, ...updates, version: 1 } : element,
  );

function setup(config = sampleConfig()) {
  const onChange = jest.fn();
  const onSelectionChange = jest.fn();
  const onForeignImages = jest.fn();
  const onReady = jest.fn();
  const view = render(
    <ExcalidrawCanvas
      config={config}
      breakpoint="desktop"
      onChange={onChange}
      onSelectionChange={onSelectionChange}
      onForeignImages={onForeignImages}
      onReady={onReady}
    />,
  );
  const rerender = (next: IllustrationConfig) =>
    view.rerender(
      <ExcalidrawCanvas
        config={next}
        breakpoint="desktop"
        onChange={onChange}
        onSelectionChange={onSelectionChange}
        onForeignImages={onForeignImages}
        onReady={onReady}
      />,
    );
  return { onChange, onSelectionChange, onForeignImages, onReady, rerender };
}

beforeEach(() => {
  jest.clearAllMocks();
  mockState.props = {};
  mockState.delayed = false;
  mockUpdatesWhileRendering.length = 0;
});

describe("ExcalidrawCanvas", () => {
  it("übergibt die Szene des Layouts und die Bild-URLs als Dateien", () => {
    setup();
    const initial = mockState.props.initialData as { elements: SceneElement[]; files: Record<string, unknown> };
    expect(initial.elements.map((element) => element.id)).toEqual([CANVAS_ID, "photo", "box", "box__label", "arrow", "title"]);
    expect(Object.keys(initial.files)).toEqual(["https://cdn.example/zelle.png"]);
    expect(mockState.props).toMatchObject({ langCode: "de-DE", handleKeyboardGlobally: false, UIOptions: { tools: { image: false } } });
    expect(mockApi.updateScene).not.toHaveBeenCalled();
  });

  it("sperrt Ansichts- und Zen-Modus, deren Ausstieg in der ausgeblendeten UI läge", () => {
    setup();
    expect(mockState.props).toMatchObject({ viewModeEnabled: false, zenModeEnabled: false });
  });

  it("meldet Änderungen des Nutzers als Modell", () => {
    const config = sampleConfig();
    const { onChange } = setup(config);
    fireEvent.pointerDown(screen.getByTestId("illustration-canvas"));
    sceneChange(edited(config, "title", { originalText: "Neu" }));
    const next = onChange.mock.calls[0][0] as IllustrationConfig;
    expect((next.elements.title as TextContent).paragraphs).toEqual([{ style: "Head", runs: [{ text: "Neu" }] }]);
  });

  it("ignoriert Änderungen ohne Berührung, während einer Geste und reine Auswahl", () => {
    const config = sampleConfig();
    const { onChange, onSelectionChange } = setup(config);
    sceneChange(edited(config, "title", { originalText: "Neu" }));
    fireEvent.pointerDown(screen.getByTestId("illustration-canvas"));
    sceneChange(edited(config, "title", { originalText: "Neu" }), appState({ cursorButton: "down" }));
    sceneChange(sceneFromModel(config, "desktop").elements, appState({ selectedElementIds: { title: true } }));
    expect(onChange).not.toHaveBeenCalled();
    expect(onSelectionChange).toHaveBeenLastCalledWith(["title"]);
  });

  it("spielt ein von außen geändertes Modell ohne Undo-Eintrag zurück", () => {
    const config = sampleConfig();
    const { rerender } = setup(config);
    rerender(setCanvasSize(config, "desktop", { width: 800 }));
    expect(mockApi.addFiles).toHaveBeenCalledWith([
      { id: "https://cdn.example/zelle.png", mimeType: "image/png", dataURL: "https://cdn.example/zelle.png", created: 0 },
    ]);
    const update = mockApi.updateScene.mock.calls[0][0] as { elements: SceneElement[]; captureUpdate: string };
    expect(update.captureUpdate).toBe("NEVER");
    expect(update.elements.find((element) => element.id === CANVAS_ID)).toMatchObject({ width: 800 });
  });

  it("gibt eingespielten Elementen eine Nonce nach Inhalt, damit Excalidraws Undo-Stand mitzieht", () => {
    const config = sampleConfig();
    const { rerender } = setup(config);
    const initial = (mockState.props.initialData as { elements: SceneElement[] }).elements;
    rerender(setCanvasSize(config, "desktop", { width: 800 }));
    const pushed = (mockApi.updateScene.mock.calls[0][0] as { elements: SceneElement[] }).elements;
    const nonceOf = (elements: SceneElement[], id: string) => elements.find((element) => element.id === id)?.versionNonce;
    for (const element of pushed) expect(element.versionNonce).toEqual(expect.any(Number));
    expect(pushed.every((element) => element.versionNonce !== 0)).toBe(true);
    expect(nonceOf(pushed, CANVAS_ID)).not.toBe(nonceOf(initial, CANVAS_ID));
    expect(nonceOf(pushed, "title")).toBe(nonceOf(initial, "title"));
  });

  it("spielt nichts ein, wenn sich nur Felder außerhalb der Szene ändern", () => {
    const config = sampleConfig();
    const { rerender } = setup(config);
    const alt = { ...config.elements.photo!, alt: "Anders" };
    rerender({ ...config, altText: "Neu", fallback: "link", mobileBelow: 480, elements: { ...config.elements, photo: alt } });
    expect(mockApi.updateScene).not.toHaveBeenCalled();
  });

  it("spielt ein Modell, das sich vor dem Laden geändert hat, erst nach dem Laden der Szene ein", () => {
    mockState.delayed = true;
    const config = sampleConfig();
    const { rerender } = setup(config);
    rerender(setCanvasSize(config, "desktop", { width: 800 }));
    act(() => mockState.lang());
    expect(mockUpdatesWhileRendering).toEqual([]);
    expect(mockApi.updateScene).not.toHaveBeenCalled();
    act(() => mockLoad());
    const update = mockApi.updateScene.mock.calls[0][0] as { elements: SceneElement[]; captureUpdate: string };
    expect(update.captureUpdate).toBe("NEVER");
    expect(update.elements.find((element) => element.id === CANVAS_ID)).toMatchObject({ width: 800 });
  });

  it("meldet die API erst, wenn die Szene geladen ist, und nur einmal", () => {
    mockState.delayed = true;
    const { onReady } = setup();
    act(() => mockState.lang());
    expect(onReady).not.toHaveBeenCalled();
    act(() => mockLoad());
    expect(onReady).toHaveBeenCalledWith(mockApi);
    sceneChange(sceneFromModel(sampleConfig(), "desktop").elements, appState({ selectedElementIds: { box: true } }));
    expect(onReady).toHaveBeenCalledTimes(1);
  });

  it("entfernt fremde Bilder und nicht abbildbare Elemente, stellt Text auf Helvetica um", () => {
    const config = sampleConfig();
    const { onChange, onForeignImages } = setup(config);
    fireEvent.pointerDown(screen.getByTestId("illustration-canvas"));
    sceneChange([
      ...edited(config, "title", { fontFamily: 5 }),
      { id: "fremd", type: "image", fileId: "a1b2c3", isDeleted: false, locked: false, version: 1 },
      { id: "kritzel", type: "freedraw", isDeleted: false, locked: false, version: 1 },
    ]);
    const update = mockApi.updateScene.mock.calls[0][0] as { elements: SceneElement[]; captureUpdate: string };
    expect(update.captureUpdate).toBe("NEVER");
    const byId = (id: string) => update.elements.find((element) => element.id === id);
    expect(byId("fremd")).toMatchObject({ isDeleted: true });
    expect(byId("kritzel")).toMatchObject({ isDeleted: true });
    expect(byId("title")).toMatchObject({ fontFamily: 2 });
    expect(onForeignImages).toHaveBeenCalledWith(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("setzt zurück, was das Modell nicht speichern kann", () => {
    const config = sampleConfig();
    const { onChange } = setup(config);
    fireEvent.pointerDown(screen.getByTestId("illustration-canvas"));
    const scene = sceneFromModel(config, "desktop").elements.map((element): SceneElement => {
      const changes: Record<string, Record<string, unknown>> = {
        box: { opacity: 50, fillStyle: "hachure", roughness: 1, link: "https://x.example", strokeStyle: "dashed" },
        // Etwa „Alle entsperren“ aus Excalidraws Kontextmenü: die Fläche sperrt der Host wieder.
        [CANVAS_ID]: { locked: false, groupIds: ["g"] },
        arrow: { roundness: { type: 2 }, endArrowhead: "dot", strokeStyle: "dotted" },
        photo: { crop: { x: 0, y: 0, width: 1, height: 1, naturalWidth: 1, naturalHeight: 1 }, roundness: { type: 3 } },
      };
      const update = changes[element.id];
      return update === undefined ? element : { ...element, ...update, version: 1 };
    });
    sceneChange(scene);
    const update = mockApi.updateScene.mock.calls[0][0] as { elements: SceneElement[]; captureUpdate: string };
    expect(update.captureUpdate).toBe("NEVER");
    const byId = (id: string) => update.elements.find((element) => element.id === id);
    expect(byId("box")).toMatchObject({
      opacity: 100,
      fillStyle: "solid",
      roughness: 0,
      link: null,
      strokeStyle: "solid",
      roundness: { type: 3, value: 4 },
    });
    expect(byId("arrow")).toMatchObject({ roundness: null, endArrowhead: "triangle", strokeStyle: "dashed" });
    expect(byId("photo")).toMatchObject({ crop: null, roundness: null });
    expect(byId(CANVAS_ID)).toMatchObject({ locked: true, groupIds: [] });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("lässt Gruppen und Sperre stehen und meldet sie als Modell", () => {
    const config = sampleConfig();
    const { onChange } = setup(config);
    fireEvent.pointerDown(screen.getByTestId("illustration-canvas"));
    const scene = sceneFromModel(config, "desktop").elements.map((element): SceneElement =>
      element.id === "box" || element.id === "box__label" || element.id === "photo"
        ? { ...element, groupIds: ["g"], locked: element.id !== "photo", version: 1 }
        : element,
    );
    sceneChange(scene);
    expect(mockApi.updateScene).not.toHaveBeenCalled();
    const items = (onChange.mock.calls[0][0] as IllustrationConfig).layouts.desktop!.items;
    expect(items.find((item) => item.id === "box")).toMatchObject({ groupIds: ["g"], locked: true });
    expect(items.find((item) => item.id === "photo")).toMatchObject({ groupIds: ["g"] });
  });

  it("lässt stehen, was das Modell speichert: gestrichelte Linien und Pfeilspitzen", () => {
    const config = sampleConfig();
    const { onChange } = setup(config);
    fireEvent.pointerDown(screen.getByTestId("illustration-canvas"));
    sceneChange(edited(config, "arrow", { strokeStyle: "dashed", startArrowhead: "triangle" }));
    expect(mockApi.updateScene).not.toHaveBeenCalled();
    expect((onChange.mock.calls[0][0] as IllustrationConfig).elements.arrow).toMatchObject({ dashed: true, startArrow: true, endArrow: true });
  });

  /** Ein rechtwinkliger Pfeil vom Foto (100,100 200×100) zur Box (400,100 100×50). */
  const elbowConfig = (): IllustrationConfig => {
    const config = sampleConfig();
    return {
      ...config,
      elements: {
        ...config.elements,
        arrow: {
          ...(config.elements.arrow as LineContent),
          points: [[0, 1], [0.5, 1], [0.5, 0], [1, 0]],
          routing: "elbow",
          startBinding: "photo",
          endBinding: "box",
        },
      },
      layouts: {
        desktop: {
          ...config.layouts.desktop!,
          items: config.layouts.desktop!.items.map((item) =>
            item.id === "arrow" ? { ...item, x: 305, y: 125, w: 90, h: 25 } : item,
          ),
        },
      },
    };
  };

  it("lässt rechtwinklige Pfeile stehen und meldet sie als Modell", () => {
    const config = sampleConfig();
    const { onChange } = setup(config);
    fireEvent.pointerDown(screen.getByTestId("illustration-canvas"));
    sceneChange(edited(config, "arrow", { elbowed: true, fixedSegments: null, startIsSpecial: null, endIsSpecial: null }));
    expect(mockApi.updateScene).not.toHaveBeenCalled();
    expect((onChange.mock.calls[0][0] as IllustrationConfig).elements.arrow).toMatchObject({ routing: "elbow" });
  });

  it("spielt rechtwinklige Pfeile mit festen Andockpunkten ein, ohne danach zurückzumelden", () => {
    const config = sampleConfig();
    const { onChange, rerender } = setup(config);
    const elbow = elbowConfig();
    rerender(elbow);
    const pushed = (mockApi.updateScene.mock.calls[0][0] as { elements: SceneElement[] }).elements;
    expect(pushed.find((element) => element.id === "arrow")).toMatchObject({
      elbowed: true,
      points: [[0, 0], [45, 0], [45, -25], [90, -25]],
      startBinding: { elementId: "photo", fixedPoint: [1.025, 0.5001] },
      endBinding: { elementId: "box", fixedPoint: [-0.05, 0.5001] },
    });
    // Excalidraw meldet die eingespielte Szene zurück; danach bewegt der Nutzer etwas anderes nicht.
    fireEvent.pointerDown(screen.getByTestId("illustration-canvas"));
    sceneChange(pushed.map((element) => ({ ...element, version: Number(element.version ?? 1) + 1 })));
    expect(onChange).not.toHaveBeenCalled();
    expect(mockApi.updateScene).toHaveBeenCalledTimes(1);
  });

  it("führt rechtwinklige Pfeile mit schiefen Strecken neu, ohne Undo-Eintrag, und meldet danach das Modell", () => {
    const elbow = elbowConfig();
    const { onChange } = setup(elbow);
    fireEvent.pointerDown(screen.getByTestId("illustration-canvas"));
    // Etwa nach „Ausrichten“: die Box rückt nach unten, das angedockte Ende folgt allein.
    const scene = sceneFromModel(elbow, "desktop").elements.map((element): SceneElement => {
      if (element.id === "box" || element.id === "box__label") return { ...element, y: Number(element.y) + 60, version: 1 };
      if (element.id === "arrow") return { ...element, points: [[0, 0], [45, 0], [45, -25], [90, 35]], version: 1 };
      return element;
    });
    sceneChange(scene);
    const update = mockApi.updateScene.mock.calls[0][0] as { elements: SceneElement[]; captureUpdate: string };
    expect(update.captureUpdate).toBe("NEVER");
    expect(update.elements.find((element) => element.id === "arrow")).toMatchObject({
      x: 305,
      y: 150,
      points: [[0, 0], [45, 0], [45, 35], [90, 35]],
    });
    expect(onChange).not.toHaveBeenCalled();
    sceneChange(update.elements);
    expect((onChange.mock.calls[0][0] as IllustrationConfig).elements.arrow).toMatchObject({
      routing: "elbow",
      points: [[0, 0], [0.5, 0], [0.5, 1], [1, 1]],
    });
  });

  it("nimmt ein gelöschtes Bild nach Rückgängig wieder auf, statt es als fremd zu entfernen", () => {
    const config = sampleConfig();
    const { onChange, onForeignImages, rerender } = setup(config);
    fireEvent.pointerDown(screen.getByTestId("illustration-canvas"));
    sceneChange(edited(config, "photo", { isDeleted: true }));
    const deleted = onChange.mock.calls[0][0] as IllustrationConfig;
    expect(deleted.elements.photo).toBeUndefined();
    rerender(deleted);
    sceneChange(edited(config, "photo", {}).map((element) => (element.id === "photo" ? { ...element, version: 2 } : element)));
    expect(mockApi.updateScene).not.toHaveBeenCalled();
    expect(onForeignImages).not.toHaveBeenCalled();
    const undone = onChange.mock.calls[1][0] as IllustrationConfig;
    expect(undone.elements.photo).toEqual({ type: "image", src: "https://cdn.example/zelle.png", alt: "" });
  });

  it("kennt Bild-URLs aus später übergebenen Modellen", () => {
    const config = sampleConfig();
    const url = "https://cdn.example/neu.png";
    const withImage: IllustrationConfig = {
      ...config,
      elements: { ...config.elements, neu: { type: "image", src: url, alt: "Neu" } },
      layouts: {
        desktop: { ...config.layouts.desktop!, items: [...config.layouts.desktop!.items, { id: "neu", x: 0, y: 0, w: 10, h: 10, rotation: 0 }] },
      },
    };
    const { onChange, onForeignImages, rerender } = setup(config);
    rerender(withImage);
    rerender(config);
    jest.clearAllMocks();
    fireEvent.pointerDown(screen.getByTestId("illustration-canvas"));
    sceneChange(edited(withImage, "neu", {}));
    expect(onForeignImages).not.toHaveBeenCalled();
    expect((onChange.mock.calls[0][0] as IllustrationConfig).elements.neu).toEqual({ type: "image", src: url, alt: "" });
  });

  it("übergibt Icons als SVG-Dateien", () => {
    setup(iconSampleConfig());
    const files = (mockState.props.initialData as { files: Record<string, { mimeType: string; dataURL: string }> }).files;
    const file = iconFileOf(SAMPLE_ICON, SAMPLE_ICON.color);
    expect(files[file.fileId]).toMatchObject({ mimeType: "image/svg+xml", dataURL: file.url });
  });

  it("gibt einem umgefärbten Icon die Datei seiner Farbe und meldet danach die Farbe", () => {
    const config = iconSampleConfig();
    const { onChange, onForeignImages } = setup(config);
    fireEvent.pointerDown(screen.getByTestId("illustration-canvas"));
    // Etwa „Stil einfügen“ aus dem Kontextmenü: nur die Linienfarbe ändert sich.
    const recolored = edited(config, "star", { strokeColor: "#E40045" });
    sceneChange(recolored);
    const red = iconFileOf(SAMPLE_ICON, "#E40045");
    const update = mockApi.updateScene.mock.calls[0][0] as { elements: SceneElement[]; captureUpdate: string };
    expect(update.captureUpdate).toBe("NEVER");
    expect(update.elements.find((element) => element.id === "star")).toMatchObject({ fileId: red.fileId, isDeleted: false });
    expect(mockApi.addFiles).toHaveBeenLastCalledWith([expect.objectContaining({ id: red.fileId, mimeType: "image/svg+xml" })]);
    // Erst die Szene, dann die Datei: `addFiles` lädt nur Dateien, auf die schon ein Element zeigt.
    expect(mockApi.updateScene.mock.invocationCallOrder[0]).toBeLessThan(mockApi.addFiles.mock.invocationCallOrder.at(-1)!);
    expect(onForeignImages).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    sceneChange(update.elements);
    expect((onChange.mock.calls[0][0] as IllustrationConfig).elements.star).toEqual({ ...SAMPLE_ICON, color: "#E40045" });
  });

  it("löst an Pfeile gebundenen Text zu freiem Text", () => {
    const config = sampleConfig();
    const { onChange } = setup(config);
    fireEvent.pointerDown(screen.getByTestId("illustration-canvas"));
    const scene = edited(config, "arrow", { boundElements: [{ id: "pfeiltext", type: "text" }] });
    const title = scene.find((element) => element.id === "title")!;
    sceneChange([...scene, { ...title, id: "pfeiltext", containerId: "arrow", version: 1 }]);
    const update = mockApi.updateScene.mock.calls[0][0] as { elements: SceneElement[]; captureUpdate: string };
    expect(update.captureUpdate).toBe("NEVER");
    const byId = (id: string) => update.elements.find((element) => element.id === id);
    expect(byId("pfeiltext")).toMatchObject({ containerId: null, isDeleted: false });
    expect(byId("arrow")).toMatchObject({ boundElements: [] });
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("applySceneColor", () => {
  it("färbt die Auswahl samt Beschriftung als Undo-Schritt", () => {
    mockApi.getSceneElementsIncludingDeleted.mockReturnValue(sceneFromModel(sampleConfig(), "desktop").elements);
    mockApi.getAppState.mockReturnValue({ selectedElementIds: { box: true } });
    applySceneColor(mockApi as never, "stroke", "#4B96D2");
    const update = mockApi.updateScene.mock.calls[0][0] as { elements: SceneElement[]; captureUpdate: string };
    expect(update.captureUpdate).toBe("IMMEDIATELY");
    const colored = update.elements.filter((element) => element.strokeColor === "#4B96D2").map((element) => element.id);
    expect(colored).toEqual(["box", "box__label"]);
  });

  it("färbt Icons über die Linienfarbe samt passender Datei in einem Schritt", () => {
    mockApi.getSceneElementsIncludingDeleted.mockReturnValue(sceneFromModel(iconSampleConfig(), "desktop").elements);
    mockApi.getAppState.mockReturnValue({ selectedElementIds: { star: true } });
    applySceneColor(mockApi as never, "stroke", "#E40045");
    const red = iconFileOf(SAMPLE_ICON, "#E40045");
    const update = mockApi.updateScene.mock.calls[0][0] as {
      elements: SceneElement[];
      captureUpdate: string;
      appState: Record<string, unknown>;
    };
    expect(update.captureUpdate).toBe("IMMEDIATELY");
    expect(update.elements.find((element) => element.id === "star")).toMatchObject({ strokeColor: "#E40045", fileId: red.fileId });
    expect(mockApi.addFiles).toHaveBeenCalledWith([expect.objectContaining({ id: red.fileId })]);
    expect(mockApi.updateScene.mock.invocationCallOrder[0]).toBeLessThan(mockApi.addFiles.mock.invocationCallOrder[0]!);
  });

  it("merkt sich die Linienfarbe für neue Elemente und Icons, die Füllung nicht", () => {
    mockApi.getSceneElementsIncludingDeleted.mockReturnValue(sceneFromModel(sampleConfig(), "desktop").elements);
    mockApi.getAppState.mockReturnValue({ selectedElementIds: { box: true } });
    applySceneColor(mockApi as never, "stroke", "#4B96D2");
    expect(mockApi.updateScene.mock.calls[0][0]).toMatchObject({ appState: { currentItemStrokeColor: "#4B96D2" } });
    applySceneColor(mockApi as never, "background", "#FFCD00");
    expect(mockApi.updateScene.mock.calls[1][0]).not.toHaveProperty("appState");
  });
});

describe("refreshTexts", () => {
  type Element = SceneElement & { version: number };
  const scene = (): Element[] =>
    sceneFromModel(sampleConfig(), "desktop").elements.map((element) => ({ ...element, version: 2 }) as Element);
  const byId = (elements: readonly SceneElement[], id: string): SceneElement => {
    const found = elements.find((element) => element.id === id);
    if (found === undefined) throw new Error(`kein Element ${id}`);
    return found;
  };
  /** Wie Excalidraws `refreshTextDimensions`: Texte umgebrochen, 60 × 40, an neuer Stelle. */
  const wrapping = (elements: unknown[]): unknown[] =>
    (elements as SceneElement[]).map((element) =>
      element.type === "text" ? { ...element, text: `${String(element.text)}\numgebrochen`, width: 60, height: 40, x: 1, y: 2 } : element,
    );

  beforeEach(() => mockRestore.mockImplementation((elements: unknown[]) => elements));

  it("bricht Texte wie Excalidraw beim Laden um, aus dem ganzen Text und mit ihren Formen", () => {
    mockRestore.mockImplementation(wrapping);
    const elements = scene().map((element) => (element.id === "title" ? { ...element, text: "alt\numbruch" } : element));
    refreshTexts(elements, ["title", "box__label"]);
    const [input, local, options] = mockRestore.mock.calls[0]!;
    expect(local).toBeNull();
    expect(options).toEqual({ refreshDimensions: true, repairBindings: true });
    const ids = (input as SceneElement[]).map((element) => element.id);
    expect(ids).toEqual(expect.arrayContaining(["box", "box__label", "title"]));
    expect(ids).toHaveLength(3);
    // Umgebrochen wird der ganze Text (`originalText`), nicht der alte Umbruch.
    expect(byId(input as SceneElement[], "title")).toMatchObject({ text: byId(elements, "title").originalText });
  });

  it("bricht frei wachsenden Text in der Breite um, die die Leiste gesetzt hat", () => {
    mockRestore.mockImplementation(wrapping);
    // Mit dem Text-Werkzeug gezeichnet: Excalidraw setzte die Breite sonst auf die natürliche Textbreite zurück.
    const elements = scene().map((element) => (element.id === "title" ? { ...element, autoResize: true, width: 500 } : element));
    const next = refreshTexts(elements, ["title"]);
    const [input] = mockRestore.mock.calls[0]!;
    expect(byId(input as SceneElement[], "title")).toMatchObject({ autoResize: false, width: 500 });
    expect(byId(next, "title")).toMatchObject({ width: 500, autoResize: false });
  });

  it("übernimmt Umbruch und Maße; freier Text behält seinen Rahmen, Beschriftungen ihre Mitte", () => {
    mockRestore.mockImplementation(wrapping);
    const elements = scene();
    const title = byId(elements, "title");
    const label = byId(elements, "box__label") as SceneElement & Record<"x" | "y" | "width" | "height", number>;
    const next = refreshTexts(elements, ["title", "box__label"]);
    // Ein importierter Textrahmen ist bewusst höher als sein Text (`vAlign`); gedreht verschöbe eine
    // neue Höhe ihn auf der Seite. Neu ist nur der Umbruch, und der Rahmen hat ab jetzt eine feste Breite.
    expect(byId(next, "title")).toMatchObject({
      text: `${String(title.originalText)}\numgebrochen`,
      width: title.width,
      height: title.height,
      x: title.x,
      y: title.y,
      autoResize: false,
    });
    expect(byId(next, "box__label")).toMatchObject({
      width: 60,
      height: 40,
      x: label.x + (label.width - 60) / 2,
      y: label.y + (label.height - 40) / 2,
    });
    // Neue Version, damit Excalidraw den Schritt übernimmt; alles andere bleibt dasselbe Objekt.
    expect(byId(next, "title")).toMatchObject({ version: 3 });
    expect(byId(next, "box")).toBe(byId(elements, "box"));
    expect(byId(next, "photo")).toBe(byId(elements, "photo"));
  });

  it("gibt ohne passende Texte dieselbe Szene zurück", () => {
    const elements = scene();
    expect(refreshTexts(elements, [])).toBe(elements);
    expect(refreshTexts(elements, ["box", "fehlt"])).toBe(elements);
    expect(mockRestore).not.toHaveBeenCalled();
    // Ändert das Umbrechen nichts, bleibt es bei denselben Objekten.
    expect(refreshTexts(elements, ["box__label"])).toEqual(elements);
    expect(byId(refreshTexts(elements, ["box__label"]), "box__label")).toBe(byId(elements, "box__label"));
  });
});
