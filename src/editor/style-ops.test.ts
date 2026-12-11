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

import { sampleConfig } from "../model/config.testing";
import { IllustrationConfig, LineContent, ShapeContent, TextContent } from "../model/types";
import { SceneInput, modelFromScene } from "./model-from-scene";
import { CANVAS_ID, labelIdOf, sceneFromModel } from "./scene-from-model";
import {
  DASHED,
  END_ARROW,
  MIXED,
  ROUNDED,
  START_ARROW,
  STROKE_WIDTH,
  SceneStyle,
  StyleElement,
  TEXT_ALIGN,
  boldValue,
  defaultsOf,
  sameDefaults,
  sceneChanges,
  sceneValue,
  setBold,
  setTextStyle,
  setVAlign,
  sharedOf,
  styleTargets,
  textStyleValue,
  toolTarget,
  vAlignValue,
  withChanges,
} from "./style-ops";

type Element = StyleElement & SceneInput;

/** Die Szene, wie der Host sie aus dem Modell baut; mit Version wie nach `restoreElements`. */
const sceneOf = (config: IllustrationConfig): Element[] =>
  sceneFromModel(config, "desktop").elements.map((element) => ({ ...element, version: 1 }) as unknown as Element);

const byId = (elements: readonly Element[], id: string): Element => elements.find((element) => element.id === id)!;

/** Wie die Leiste: Änderung auf die gewählten Elemente, dann liest der Host das Modell zurück. */
function viaScene<T>(
  config: IllustrationConfig,
  style: SceneStyle<T>,
  ids: readonly string[],
  value: T,
): { scene: readonly Element[]; model: IllustrationConfig } {
  const scene = sceneOf(config);
  const targets = styleTargets(scene.filter((element) => ids.includes(element.id)));
  const next = withChanges(scene, sceneChanges(style, targets, value), () => 7);
  return { scene: next, model: modelFromScene(config, "desktop", next) };
}

/** Rundweg: Modell → Szene → Modell bleibt gleich. */
const stableModel = (config: IllustrationConfig): IllustrationConfig => modelFromScene(config, "desktop", sceneOf(config));

describe("sharedOf", () => {
  it("liefert den gemeinsamen Wert, sonst „gemischt“, ohne Werte nichts", () => {
    expect(sharedOf([2, 2])).toBe(2);
    expect(sharedOf([1, 2])).toBe(MIXED);
    expect(sharedOf([])).toBeUndefined();
  });
});

describe("styleTargets", () => {
  it("lässt Zeichenfläche, gesperrte, gelöschte und Beschriftungen aus", () => {
    const elements = [
      { id: CANVAS_ID, type: "rectangle", locked: true },
      { id: "a", type: "rectangle", locked: false },
      { id: "b", type: "ellipse", locked: true },
      { id: "c", type: "line", isDeleted: true },
      { id: labelIdOf("a"), type: "text", containerId: "a" },
    ] as StyleElement[];
    expect(styleTargets(elements).map((element) => element.id)).toEqual(["a"]);
  });
});

describe("Eigenschaften der Fläche", () => {
  const config = sampleConfig();

  it("gelten nur für passende Elemente", () => {
    const shape = { type: "rectangle", strokeColor: "#000000" };
    expect(STROKE_WIDTH.applies(shape)).toBe(true);
    expect(STROKE_WIDTH.applies({ type: "rectangle", strokeColor: "transparent" })).toBe(false);
    expect(STROKE_WIDTH.applies({ type: "arrow" })).toBe(true);
    expect(STROKE_WIDTH.applies({ type: "text" })).toBe(false);
    expect(DASHED.applies({ type: "line" })).toBe(true);
    expect(DASHED.applies(shape)).toBe(false);
    expect(ROUNDED.applies(shape)).toBe(true);
    expect(ROUNDED.applies({ type: "ellipse" })).toBe(false);
    // Excalidraw zeichnet Pfeilspitzen nur an Pfeilen; der Import macht Linien mit Spitzen zu Pfeilen.
    expect(START_ARROW.applies({ type: "arrow" })).toBe(true);
    expect(END_ARROW.applies({ type: "line" })).toBe(false);
    expect(TEXT_ALIGN.applies({ type: "text", containerId: null })).toBe(true);
    // Beschriftungen zeichnet die Seite immer mittig.
    expect(TEXT_ALIGN.applies({ type: "text", containerId: "box" })).toBe(false);
  });

  it("zeigen den gemeinsamen Wert der passenden Auswahl, sonst „gemischt“", () => {
    const scene = sceneOf(config);
    const targets = styleTargets(scene);
    expect(sceneValue(STROKE_WIDTH, targets)).toBe(2);
    expect(sceneValue(DASHED, targets)).toBe(false);
    expect(sceneValue(ROUNDED, targets)).toBe(true);
    expect(sceneValue(END_ARROW, targets)).toBe(true);
    expect(sceneValue(TEXT_ALIGN, targets)).toBe("left");
    const mixed = targets.map((element) => (element.id === "arrow" ? { ...element, strokeWidth: 4 } : element));
    expect(sceneValue(STROKE_WIDTH, mixed)).toBe(MIXED);
    expect(sceneValue(DASHED, targets.filter((element) => element.id === "box"))).toBeUndefined();
  });

  it("ändern nur passende Elemente mit anderem Wert", () => {
    const targets = styleTargets(sceneOf(config));
    expect(sceneChanges(STROKE_WIDTH, targets, 4)).toEqual([
      { id: "box", updates: { strokeWidth: 4 } },
      { id: "arrow", updates: { strokeWidth: 4 } },
    ]);
    expect(sceneChanges(STROKE_WIDTH, targets, 2)).toEqual([]);
  });

  it("zählen die Version hoch und lassen die übrigen Elemente unberührt", () => {
    const scene = sceneOf(config);
    const next = withChanges(scene, [{ id: "box", updates: { strokeWidth: 4 } }], () => 42, () => 1000);
    expect(byId(next, "box")).toMatchObject({ strokeWidth: 4, version: 2, versionNonce: 42, updated: 1000 });
    expect(byId(scene, "box").strokeWidth).toBe(2);
    expect(byId(next, "arrow")).toBe(byId(scene, "arrow"));
    expect(withChanges(scene, [])).toBe(scene);
  });

  it("Strichstärke: Rundweg für Formen und Pfeile", () => {
    const { model } = viaScene(config, STROKE_WIDTH, ["box", "arrow"], 4);
    expect((model.elements.box as ShapeContent).strokeWidth).toBe(4);
    expect((model.elements.arrow as LineContent).strokeWidth).toBe(4);
    expect(byId(sceneOf(model), "box").strokeWidth).toBe(4);
    expect(byId(sceneOf(model), "arrow").strokeWidth).toBe(4);
  });

  it("Strichart: gestrichelt und zurück", () => {
    const dashed = viaScene(config, DASHED, ["arrow"], true).model;
    expect((dashed.elements.arrow as LineContent).dashed).toBe(true);
    expect(byId(sceneOf(dashed), "arrow").strokeStyle).toBe("dashed");
    const solid = viaScene(dashed, DASHED, ["arrow"], false).model;
    expect(solid.elements.arrow).not.toHaveProperty("dashed");
  });

  it("Ecken: rund zeichnet Seite und Fläche mit demselben Radius", () => {
    const sharp = viaScene(config, ROUNDED, ["box"], false).model;
    expect(sharp.elements.box).not.toHaveProperty("radius");
    expect(byId(sceneOf(sharp), "box").roundness).toBeNull();
    // Wie Excalidraws „rund“: ein Viertel der kürzeren Seite (100 × 50), höchstens 32 px.
    const { scene, model } = viaScene(sharp, ROUNDED, ["box"], true);
    expect(byId(scene, "box").roundness).toEqual({ type: 3 });
    expect((model.elements.box as ShapeContent).radius).toBe(12.5);
    expect(byId(sceneOf(model), "box").roundness).toEqual({ type: 3, value: 12.5 });
    expect((stableModel(model).elements.box as ShapeContent).radius).toBe(12.5);
  });

  it("Ecken: große Rechtecke bekommen 32 px wie in Excalidraw", () => {
    const big: IllustrationConfig = {
      ...config,
      layouts: {
        desktop: {
          ...config.layouts.desktop!,
          items: config.layouts.desktop!.items.map((item) => (item.id === "box" ? { ...item, w: 400, h: 300 } : item)),
        },
      },
    };
    const sharp = viaScene(big, ROUNDED, ["box"], false).model;
    const { model } = viaScene(sharp, ROUNDED, ["box"], true);
    expect((model.elements.box as ShapeContent).radius).toBe(32);
    expect((stableModel(model).elements.box as ShapeContent).radius).toBe(32);
  });

  it("Pfeilspitzen: Anfang an, Ende aus", () => {
    const start = viaScene(config, START_ARROW, ["arrow"], true).model;
    const both = viaScene(start, END_ARROW, ["arrow"], false).model;
    expect(both.elements.arrow).toMatchObject({ startArrow: true });
    expect(both.elements.arrow).not.toHaveProperty("endArrow");
    expect(byId(sceneOf(both), "arrow")).toMatchObject({ startArrowhead: "triangle", endArrowhead: null });
  });

  it("Ausrichtung waagerecht: freier Text, Rundweg", () => {
    const { model } = viaScene(config, TEXT_ALIGN, ["title"], "center");
    expect((model.elements.title as TextContent).align).toBe("center");
    expect(byId(sceneOf(model), "title").textAlign).toBe("center");
  });

  it("setzen die Vorgabe für neue Elemente und lesen sie zurück", () => {
    expect(STROKE_WIDTH.appState(4)).toEqual({ currentItemStrokeWidth: 4 });
    expect(DASHED.appState(true)).toEqual({ currentItemStrokeStyle: "dashed" });
    expect(ROUNDED.appState(false)).toEqual({ currentItemRoundness: "sharp" });
    expect(START_ARROW.appState(true)).toEqual({ currentItemStartArrowhead: "triangle" });
    expect(END_ARROW.appState(false)).toEqual({ currentItemEndArrowhead: null });
    expect(TEXT_ALIGN.appState("right")).toEqual({ currentItemTextAlign: "right" });
    const defaults = defaultsOf({
      currentItemStrokeWidth: 4,
      currentItemStrokeStyle: "dotted",
      currentItemRoundness: "round",
      currentItemStartArrowhead: null,
      currentItemEndArrowhead: "triangle",
      currentItemTextAlign: "center",
      currentItemStrokeColor: "#000000",
      currentItemBackgroundColor: "transparent",
      editingTextElement: null,
    });
    expect(STROKE_WIDTH.fromDefaults(defaults)).toBe(4);
    expect(DASHED.fromDefaults(defaults)).toBe(true);
    expect(ROUNDED.fromDefaults(defaults)).toBe(true);
    expect(START_ARROW.fromDefaults(defaults)).toBe(false);
    expect(END_ARROW.fromDefaults(defaults)).toBe(true);
    expect(TEXT_ALIGN.fromDefaults(defaults)).toBe("center");
    expect(defaults.editingText).toBe(false);
    expect(sameDefaults(defaults, { ...defaults })).toBe(true);
    expect(sameDefaults(defaults, { ...defaults, strokeWidth: 1 })).toBe(false);
  });

  it("kennen ohne Auswahl die Elementart des Zeichenwerkzeugs", () => {
    expect(toolTarget("rectangle")).toEqual({ type: "rectangle", containerId: null });
    expect(toolTarget("text")).toEqual({ type: "text", containerId: null });
    expect(toolTarget("selection")).toBeUndefined();
    expect(toolTarget("image")).toBeUndefined();
  });
});

describe("Text im Modell", () => {
  const config = sampleConfig();

  it("Textformat: gemeinsamer Wert über Texte und Beschriftungen", () => {
    expect(textStyleValue(config, ["title"])).toBe(MIXED);
    expect(textStyleValue(config, ["box"])).toBe("Text");
    expect(textStyleValue(config, ["arrow", "photo"])).toBeUndefined();
  });

  it("Textformat: setzt alle Absätze, die Schrift folgt dem Format, Rundweg bleibt", () => {
    const scaled: IllustrationConfig = {
      ...config,
      layouts: {
        desktop: {
          ...config.layouts.desktop!,
          items: config.layouts.desktop!.items.map((item) => (item.id === "title" ? { ...item, fontScale: 1.5 } : item)),
        },
      },
    };
    const next = setTextStyle(scaled, "desktop", ["title", "box", "arrow"], "Head");
    expect((next.elements.title as TextContent).paragraphs.map((p) => p.style)).toEqual(["Head", "Head"]);
    expect((next.elements.box as ShapeContent).label!.map((p) => p.style)).toEqual(["Head"]);
    expect(next.layouts.desktop!.items.find((item) => item.id === "title")).not.toHaveProperty("fontScale");
    expect(next.elements.arrow).toBe(config.elements.arrow);
    const scene = sceneOf(next);
    expect(byId(scene, "title").fontSize).toBe(22);
    expect(byId(scene, labelIdOf("box")).fontSize).toBe(22);
    const back = stableModel(next);
    expect(back.elements.title).toEqual(next.elements.title);
    expect(back.elements.box).toEqual(next.elements.box);
    expect(back.layouts.desktop!.items.find((item) => item.id === "title")).not.toHaveProperty("fontScale");
  });

  it("Textformat: ohne passendes Element oder unbekanntes Format unverändert", () => {
    expect(setTextStyle(config, "desktop", ["arrow"], "Head")).toBe(config);
    expect(setTextStyle(config, "desktop", ["title"], "Fehlt")).toBe(config);
    expect(setTextStyle(config, "desktop", ["box"], "Text")).toBe(config);
  });

  it("fett: zählt nur Runs in nicht fetten Formaten", () => {
    // „Head“ ist schon fett (700); im „Text“-Absatz ist nur „schnell“ fett.
    expect(boldValue(config, ["title"])).toBe(MIXED);
    expect(boldValue(config, ["box"])).toBe(false);
    const allHead = setTextStyle(config, "desktop", ["title"], "Head");
    expect(boldValue(allHead, ["title"])).toBeUndefined();
  });

  it("fett: an und aus, Rundweg bleibt", () => {
    const bold = setBold(config, ["title", "box"], true);
    const title = (bold.elements.title as TextContent).paragraphs;
    expect(title[0]).toBe((config.elements.title as TextContent).paragraphs[0]);
    expect(title[1]!.runs.every((run) => run.bold === true)).toBe(true);
    expect((bold.elements.box as ShapeContent).label![0]!.runs[0]).toEqual({ text: "Zelle", bold: true });
    expect(boldValue(bold, ["title", "box"])).toBe(true);
    expect(stableModel(bold).elements.title).toEqual(bold.elements.title);
    expect(stableModel(bold).elements.box).toEqual(bold.elements.box);
    const plain = setBold(bold, ["title"], false);
    expect((plain.elements.title as TextContent).paragraphs[1]!.runs).toEqual([
      { text: "Aufladen " },
      { text: "schnell", color: "#FFFFFF" },
    ]);
    expect(setBold(plain, ["title"], false)).toBe(plain);
  });

  it("Ausrichtung senkrecht: nur freier Text, Rundweg bleibt", () => {
    expect(vAlignValue(config, ["title", "box"])).toBe("top");
    expect(vAlignValue(config, ["box"])).toBeUndefined();
    const next = setVAlign(config, ["title", "box"], "bottom");
    expect((next.elements.title as TextContent).vAlign).toBe("bottom");
    expect(next.elements.box).toBe(config.elements.box);
    expect(byId(sceneOf(next), "title").verticalAlign).toBe("bottom");
    expect((stableModel(next).elements.title as TextContent).vAlign).toBe("bottom");
    expect(setVAlign(next, ["title"], "bottom")).toBe(next);
  });
});
