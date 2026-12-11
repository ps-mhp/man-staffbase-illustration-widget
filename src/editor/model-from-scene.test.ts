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

import { emptyConfig } from "../model/config";
import { SAMPLE_ICON, iconSampleConfig, sampleConfig } from "../model/config.testing";
import { createLayoutFrom } from "../model/layout-ops";
import { Breakpoint, IllustrationConfig, LineContent, ShapeContent, TextContent } from "../model/types";
import { sceneFromModel, toRadians } from "./scene-from-model";
import { SceneInput, degreesOf, foreignImageIds, modelFromScene, sameConfig } from "./model-from-scene";
import { iconCustomData } from "./scene-icon";

const sceneOf = (config: IllustrationConfig, breakpoint: Breakpoint = "desktop"): SceneInput[] =>
  sceneFromModel(config, breakpoint).elements as unknown as SceneInput[];

const changed = (elements: SceneInput[], id: string, updates: Partial<SceneInput>): SceneInput[] =>
  elements.map((element) => (element.id === id ? { ...element, ...updates } : element));

const raw = (element: Partial<SceneInput> & Pick<SceneInput, "id" | "type">): SceneInput => ({
  x: 10,
  y: 10,
  width: 50,
  height: 40,
  angle: 0,
  strokeColor: "#000000",
  backgroundColor: "transparent",
  strokeWidth: 1,
  strokeStyle: "solid",
  roundness: null,
  isDeleted: false,
  ...element,
});

describe("modelFromScene", () => {
  const config = sampleConfig();

  it("liest die eigene Szene fast verlustfrei zurück und ist danach stabil", () => {
    const once = modelFromScene(config, "desktop", sceneOf(config));
    expect(once.elements).toEqual({
      ...config.elements,
      arrow: { ...(config.elements.arrow as LineContent), points: [[0, 0], [1, 0]] },
    });
    expect(once.layouts.desktop!.items).toEqual(
      config.layouts.desktop!.items.map((item) =>
        item.id === "arrow" ? { id: "arrow", x: 300, y: 150, w: 100, h: 0, rotation: 0 } : item,
      ),
    );
    expect(once.textStyles).toEqual(config.textStyles);
    expect(sameConfig(modelFromScene(once, "desktop", sceneOf(once)), once)).toBe(true);
  });

  it("liest Gruppen (innerste zuerst) und Sperre und lässt sie ohne Wert weg", () => {
    const scene = sceneOf(config).map((element) =>
      element.id === "box" || element.id === "box__label" || element.id === "arrow"
        ? { ...element, groupIds: ["inner", "outer"], locked: true }
        : element.id === "title"
          ? { ...element, groupIds: ["outer"] }
          : element,
    );
    const next = modelFromScene(config, "desktop", scene);
    const item = (id: string) => next.layouts.desktop!.items.find((candidate) => candidate.id === id);
    expect(item("box")).toMatchObject({ groupIds: ["inner", "outer"], locked: true });
    expect(item("arrow")).toMatchObject({ groupIds: ["inner", "outer"], locked: true });
    expect(item("title")).toMatchObject({ groupIds: ["outer"] });
    expect(item("title")).not.toHaveProperty("locked");
    expect(item("photo")).not.toHaveProperty("groupIds");
    expect(item("photo")).not.toHaveProperty("locked");
    // Rundweg Modell → Szene → Modell: stabil.
    expect(sameConfig(modelFromScene(next, "desktop", sceneOf(next)), next)).toBe(true);
  });

  it("liest Icons verlustfrei zurück", () => {
    const withIcon = iconSampleConfig();
    const once = modelFromScene(withIcon, "desktop", sceneOf(withIcon));
    expect(once.elements.star).toEqual(SAMPLE_ICON);
    expect(once.layouts.desktop!.items.at(-1)).toEqual({ id: "star", x: 600, y: 200, w: 48, h: 48, rotation: 30 });
  });

  it("nimmt die Linienfarbe eines Icons als dessen Farbe", () => {
    const withIcon = iconSampleConfig();
    const next = modelFromScene(withIcon, "desktop", changed(sceneOf(withIcon), "star", { strokeColor: "#E40045" }));
    expect(next.elements.star).toEqual({ ...SAMPLE_ICON, color: "#E40045" });
  });

  it("übernimmt Kopien eines Icons (Duplizieren, Einfügen) als eigenes Icon", () => {
    const withIcon = iconSampleConfig();
    const copy = raw({ id: "copy", type: "image", fileId: "icon-irgendwas", strokeColor: "#FFCD00", customData: iconCustomData(SAMPLE_ICON) });
    const next = modelFromScene(withIcon, "desktop", [...sceneOf(withIcon), copy]);
    expect(next.elements.copy).toEqual({ ...SAMPLE_ICON, color: "#FFCD00" });
    expect(next.layouts.desktop!.items.map((item) => item.id)).toContain("copy");
  });

  it("hält Icons nicht für fremde Bilder", () => {
    const withIcon = iconSampleConfig();
    const copy = raw({ id: "copy", type: "image", fileId: "icon-irgendwas", customData: iconCustomData(SAMPLE_ICON) });
    const foreign = raw({ id: "fremd", type: "image", fileId: "icon-irgendwas", customData: { illustrationIcon: { icon: "x" } } });
    expect(foreignImageIds(withIcon, [...sceneOf(withIcon), copy, foreign])).toEqual(["fremd"]);
  });

  it("übernimmt geänderten Text zeilenweise", () => {
    const next = modelFromScene(
      config,
      "desktop",
      changed(sceneOf(config), "title", { originalText: "Lithium-Ionen\nLädt schnell" }),
    );
    expect((next.elements.title as TextContent).paragraphs).toEqual([
      { style: "Head", runs: [{ text: "Lithium-Ionen" }] },
      { style: "Text", runs: [{ text: "Lädt schnell" }] },
    ]);
  });

  /**
   * Wie Excalidraw einen freien Text auf seine Inhaltshöhe bringt (`refreshTextDimensions` beim
   * Laden und nach dem Bearbeiten): die obere Kante bleibt, auch gedreht (`adjustXYWithRotation`, Seite „s“).
   */
  const shrunkLikeExcalidraw = (element: SceneInput, height: number): Partial<SceneInput> => {
    const delta = (element.height - height) / 2;
    return {
      height,
      x: element.x + delta * Math.sin(element.angle),
      y: element.y + delta * (1 - Math.cos(element.angle)),
    };
  };

  it("hält die Rahmenhöhe eines Textes und seine Lage, wenn Excalidraw ihn auf den Inhalt kürzt", () => {
    // `title` ist um -26° gedreht und 60 hoch; Excalidraw zeigt nur die 30 px seines Textes.
    const scene = sceneOf(config);
    const title = scene.find((element) => element.id === "title")!;
    const next = modelFromScene(config, "desktop", changed(scene, "title", shrunkLikeExcalidraw(title, 30)));
    const item = next.layouts.desktop!.items.find((candidate) => candidate.id === "title")!;
    expect(item.h).toBe(60);
    expect(item.rotation).toBe(-26);
    expect(item.x).toBeCloseTo(50, 1);
    expect(item.y).toBeCloseTo(20, 1);
  });

  it("hält die Rahmenhöhe auch nach 90° Drehung aus der Leiste, ohne dass der Rahmen wandert", () => {
    const turned: IllustrationConfig = {
      ...config,
      layouts: {
        desktop: {
          ...config.layouts.desktop!,
          items: config.layouts.desktop!.items.map((item) => (item.id === "title" ? { ...item, rotation: 90 } : item)),
        },
      },
    };
    const scene = sceneOf(turned);
    const title = scene.find((element) => element.id === "title")!;
    const once = modelFromScene(turned, "desktop", changed(scene, "title", shrunkLikeExcalidraw(title, 20)));
    expect(once.layouts.desktop!.items.find((item) => item.id === "title")).toEqual({
      id: "title",
      x: 50,
      y: 20,
      w: 300,
      h: 60,
      rotation: 90,
    });
  });

  it("gibt der Kopie eines Textrahmens dessen Rahmenhöhe (Duplizieren, Strg+D, Einfügen)", () => {
    // Die Kopie hat noch keinen Modell-Eintrag; Excalidraw zeigt sie nur so hoch wie ihren Text.
    const scene = sceneOf(config);
    const title = scene.find((element) => element.id === "title")!;
    const copy = { ...title, id: "copy", x: title.x + 10, y: title.y + 10 };
    const next = modelFromScene(config, "desktop", [...scene, { ...copy, ...shrunkLikeExcalidraw(copy, 30) }]);
    const item = next.layouts.desktop!.items.find((candidate) => candidate.id === "copy")!;
    expect(item.h).toBe(60);
    expect(item.x).toBeCloseTo(60, 1);
    expect(item.y).toBeCloseTo(30, 1);
    // Ohne Rahmen (etwa mit dem Text-Werkzeug gezeichnet) gilt die Höhe der Szene.
    const drawn = raw({ id: "neu", type: "text", originalText: "Neu", fontSize: 16, height: 20 });
    expect(modelFromScene(config, "desktop", [...scene, drawn]).layouts.desktop!.items.at(-1)).toMatchObject({ id: "neu", h: 20 });
  });

  it("färbt bei neuer Textfarbe alle Runs", () => {
    const next = modelFromScene(config, "desktop", changed(sceneOf(config), "title", { strokeColor: "#E40045" }));
    const runs = (next.elements.title as TextContent).paragraphs.flatMap((paragraph) => paragraph.runs);
    expect(runs.map((run) => run.color)).toEqual(["#E40045", "#E40045", "#E40045"]);
  });

  it("löscht in der Basis endgültig", () => {
    const next = modelFromScene(config, "desktop", changed(sceneOf(config), "box", { isDeleted: true }));
    expect(next.elements.box).toBeUndefined();
    expect(next.layouts.desktop!.items.map((item) => item.id)).toEqual(["photo", "arrow", "title"]);
  });

  it("blendet im Mobil-Layout nur aus", () => {
    const withMobile = createLayoutFrom(config, "mobile");
    const scene = sceneOf(withMobile, "mobile").filter((element) => element.id !== "photo");
    const next = modelFromScene(withMobile, "mobile", scene);
    expect(next.layouts.mobile!.hidden).toEqual(["photo"]);
    expect(next.elements.photo).toBeDefined();
    expect(next.layouts.desktop).toEqual(config.layouts.desktop);
  });

  it("nimmt ein ausgeblendetes Element nach Rückgängig im Mobil-Layout wieder auf", () => {
    const withMobile = createLayoutFrom(config, "mobile");
    const full = sceneOf(withMobile, "mobile");
    const hidden = modelFromScene(withMobile, "mobile", full.filter((element) => element.id !== "photo"));
    expect(hidden.layouts.mobile!.hidden).toEqual(["photo"]);
    const undone = modelFromScene(hidden, "mobile", full);
    expect(undone.layouts.mobile!.hidden).toEqual([]);
    expect(undone.layouts.mobile!.items.map((item) => item.id)).toContain("photo");
  });

  it("setzt `hidden` nicht, wenn es vorher fehlte", () => {
    expect("hidden" in config.layouts.desktop!).toBe(false);
    const next = modelFromScene(config, "desktop", sceneOf(config));
    expect("hidden" in next.layouts.desktop!).toBe(false);
  });

  it("nimmt neue Formen auf", () => {
    const next = modelFromScene(config, "desktop", [...sceneOf(config), raw({ id: "neu", type: "rectangle" })]);
    expect(next.elements.neu).toEqual({ type: "rect", stroke: "#000000", strokeWidth: 1 });
    expect(next.layouts.desktop!.items.at(-1)).toEqual({ id: "neu", x: 10, y: 10, w: 50, h: 40, rotation: 0 });
  });

  it("liest den Eckenradius so, wie Excalidraw ihn zeichnet", () => {
    const radiusOf = (roundness: SceneInput["roundness"], width: number, height: number) => {
      const next = modelFromScene(config, "desktop", [...sceneOf(config), raw({ id: "r", type: "rectangle", width, height, roundness })]);
      return (next.elements.r as ShapeContent).radius;
    };
    // `getCornerRadius`: fester Radius erst ab der Seitenlänge radius / 0.25, darunter ein Viertel der kürzeren Seite.
    expect(radiusOf({ type: 3, value: 4 }, 100, 50)).toBe(4);
    expect(radiusOf({ type: 3 }, 200, 40)).toBe(10);
    expect(radiusOf({ type: 3 }, 300, 200)).toBe(32);
    expect(radiusOf({ type: 2 }, 300, 200)).toBe(50);
    expect(radiusOf(null, 300, 200)).toBeUndefined();
  });

  it("legt für neuen Text ein Textformat an, wenn keines existiert", () => {
    const empty: IllustrationConfig = { ...emptyConfig(), layouts: { desktop: { width: 100, height: 100, items: [] } } };
    const next = modelFromScene(empty, "desktop", [
      raw({ id: "t", type: "text", originalText: "Hallo", fontSize: 20, textAlign: "left", verticalAlign: "top" }),
    ]);
    expect(next.textStyles).toEqual({ Text: { fontSize: 20, lineHeight: 25, fontWeight: 400, color: "#000000" } });
    expect(next.elements.t).toEqual({
      type: "text",
      paragraphs: [{ style: "Text", runs: [{ text: "Hallo" }] }],
      align: "left",
      vAlign: "top",
    });
  });

  it("übernimmt Duplikate bekannter Bilder samt Alt-Text und ignoriert fremde", () => {
    const scene = [
      ...sceneOf(config),
      raw({ id: "kopie", type: "image", fileId: "https://cdn.example/zelle.png" }),
      raw({ id: "fremd", type: "image", fileId: "a1b2c3" }),
    ];
    const next = modelFromScene(config, "desktop", scene);
    expect(next.elements.kopie).toEqual({ type: "image", src: "https://cdn.example/zelle.png", alt: "Zellchemie" });
    expect(next.elements.fremd).toBeUndefined();
    expect(foreignImageIds(config, scene)).toEqual(["fremd"]);
  });

  it("übernimmt nach Rückgängig das zuletzt gelöschte Bild über sitzungsbekannte URLs", () => {
    const url = "https://cdn.example/zelle.png";
    const deleted = modelFromScene(config, "desktop", changed(sceneOf(config), "photo", { isDeleted: true }));
    expect(deleted.elements.photo).toBeUndefined();
    const scene = sceneOf(config);
    expect(foreignImageIds(deleted, scene)).toEqual(["photo"]);
    expect(foreignImageIds(deleted, scene, new Set([url]))).toEqual([]);
    const undone = modelFromScene(deleted, "desktop", scene, new Set([url]));
    expect(undone.elements.photo).toEqual({ type: "image", src: url, alt: "" });
    expect(undone.layouts.desktop!.items.map((item) => item.id)).toContain("photo");
  });

  it("übernimmt Bilder mit der Hintergrund-URL statt sie zu verwaisen", () => {
    const bg = "https://cdn.example/hintergrund.png";
    const withBg: IllustrationConfig = {
      ...config,
      layouts: { ...config.layouts, desktop: { ...config.layouts.desktop!, background: { image: bg } } },
    };
    const scene = [...sceneOf(withBg), raw({ id: "bg-kopie", type: "image", fileId: bg })];
    expect(foreignImageIds(withBg, scene)).toEqual([]);
    const next = modelFromScene(withBg, "desktop", scene);
    expect(next.elements["bg-kopie"]).toEqual({ type: "image", src: bg, alt: "" });
    expect(next.layouts.desktop!.items.at(-1)?.id).toBe("bg-kopie");
  });

  it("rechnet gedrehte Linien in ungedrehte Punkte um", () => {
    const next = modelFromScene(config, "desktop", [
      ...sceneOf(config).filter((element) => element.id !== "arrow"),
      raw({ id: "arrow", type: "arrow", x: 0, y: 0, angle: Math.PI / 2, points: [[0, 0], [100, 0]], endArrowhead: "triangle" }),
    ]);
    expect(next.layouts.desktop!.items.find((item) => item.id === "arrow")).toEqual({
      id: "arrow",
      x: 50,
      y: -50,
      w: 0,
      h: 100,
      rotation: 0,
    });
    expect((next.elements.arrow as LineContent).points).toEqual([[0, 0], [0, 1]]);
  });

  /** Ein Verbinder vom Foto (100,100 200×100) zur Box (400,100 100×50). */
  const connected = (arrow: Partial<LineContent>, item: { x: number; y: number; w: number; h: number }): IllustrationConfig => ({
    ...config,
    elements: { ...config.elements, arrow: { ...(config.elements.arrow as LineContent), ...arrow } },
    layouts: {
      desktop: {
        ...config.layouts.desktop!,
        items: config.layouts.desktop!.items.map((candidate) =>
          candidate.id === "arrow" ? { ...candidate, ...item, rotation: 0 } : candidate,
        ),
      },
    },
  });

  const elbowConfig = connected(
    { points: [[0, 1], [0.5, 1], [0.5, 0], [1, 0]], routing: "elbow", startBinding: "photo", endBinding: "box" },
    { x: 305, y: 125, w: 90, h: 25 },
  );

  it("liest rechtwinklige Pfeile samt Bindungen verlustfrei zurück", () => {
    const once = modelFromScene(elbowConfig, "desktop", sceneOf(elbowConfig));
    expect(once.elements.arrow).toEqual(elbowConfig.elements.arrow);
    expect(once.layouts.desktop!.items.find((item) => item.id === "arrow")).toEqual({
      id: "arrow",
      x: 305,
      y: 125,
      w: 90,
      h: 25,
      rotation: 0,
    });
    expect(sameConfig(modelFromScene(once, "desktop", sceneOf(once)), once)).toBe(true);
  });

  it("speichert gerade Pfeile ohne `routing` und rechtwinklige Pfeile, die Excalidraw zeichnet", () => {
    const straight = modelFromScene(config, "desktop", changed(sceneOf(config), "arrow", { elbowed: false }));
    expect(straight.elements.arrow).not.toHaveProperty("routing");
    const drawn = modelFromScene(config, "desktop", changed(sceneOf(config), "arrow", { elbowed: true }));
    expect(drawn.elements.arrow).toMatchObject({ routing: "elbow" });
    const line = connected({ type: "line" }, { x: 300, y: 140, w: 100, h: 20 });
    expect(modelFromScene(line, "desktop", changed(sceneOf(line), "arrow", { elbowed: true })).elements.arrow).not.toHaveProperty(
      "routing",
    );
  });

  it("speichert die neuen Punkte, wenn Excalidraw den Verbinder einer verschobenen Form nachführt", () => {
    const bound = connected({ points: [[0, 0], [1, 0]], startBinding: "photo", endBinding: "box" }, { x: 305, y: 125, w: 90, h: 0 });
    // Wie nach dem Ziehen der Box um 100 px nach rechts: Excalidraw verschiebt Box, Beschriftung und Pfeilende.
    const moved = sceneOf(bound).map((element) => {
      if (element.id === "box" || element.id === "box__label") return { ...element, x: element.x + 100 };
      if (element.id === "arrow") return { ...element, points: [[0, 0], [190, 0]] as [number, number][], width: 190 };
      return element;
    });
    const next = modelFromScene(bound, "desktop", moved);
    expect(next.layouts.desktop!.items.find((item) => item.id === "box")).toMatchObject({ x: 500, y: 100 });
    expect(next.layouts.desktop!.items.find((item) => item.id === "arrow")).toMatchObject({ x: 305, y: 125, w: 190, h: 0 });
    expect(next.elements.arrow).toMatchObject({ points: [[0, 0], [1, 0]], startBinding: "photo", endBinding: "box" });
    // Zurück in die Szene: das Ende liegt wieder 5 px vor der Box und zielt auf ihre Mitte.
    expect(sceneOf(next).find((element) => element.id === "arrow")).toMatchObject({
      endBinding: { elementId: "box", focus: 0, gap: 5 },
    });
  });

  it("hält Bindungen zu ausgeblendeten Zielen", () => {
    const bound: IllustrationConfig = {
      ...createLayoutFrom(config, "mobile"),
      elements: { ...config.elements, arrow: { ...(config.elements.arrow as LineContent), endBinding: "box" } },
    };
    const scene = sceneOf(bound, "mobile").filter((element) => element.id !== "box" && element.id !== "box__label");
    expect((modelFromScene(bound, "mobile", scene).elements.arrow as LineContent).endBinding).toBe("box");
  });

  it("hält Bindungen von Linien, die `restoreElements` entfernt, solange das Ziel in der Szene ist", () => {
    const asLine = (binding: Partial<LineContent>): IllustrationConfig => ({
      ...config,
      elements: { ...config.elements, arrow: { ...(config.elements.arrow as LineContent), type: "line", ...binding } },
    });
    const bound = asLine({ startBinding: "title", endBinding: "box" });
    // Wie nach `restoreElements(…, { repairBindings: true })`: Linien verlieren ihre Szenen-Bindungen.
    const scene = changed(sceneOf(bound), "arrow", { startBinding: null, endBinding: null });
    const kept = modelFromScene(bound, "desktop", scene).elements.arrow as LineContent;
    expect(kept).toMatchObject({ type: "line", startBinding: "title", endBinding: "box" });

    const boxDeleted = changed(scene, "box", { isDeleted: true });
    expect((modelFromScene(bound, "desktop", boxDeleted).elements.arrow as LineContent).endBinding).toBeUndefined();

    const arrow = { ...bound, elements: { ...bound.elements, arrow: { ...(bound.elements.arrow as LineContent), type: "arrow" as const } } };
    const unbound = modelFromScene(arrow, "desktop", changed(sceneOf(arrow), "arrow", { startBinding: null, endBinding: null }));
    expect(unbound.elements.arrow).not.toHaveProperty("endBinding");
  });
});

describe("Hilfen", () => {
  it("normalisiert Winkel auf (-180, 180]", () => {
    expect(degreesOf(toRadians(-26))).toBe(-26);
    expect(degreesOf(Math.PI)).toBe(180);
    expect(degreesOf((3 * Math.PI) / 2)).toBe(-90);
  });

  it("vergleicht Konfigurationen unabhängig von der Schlüsselreihenfolge", () => {
    const config = sampleConfig();
    const { altText, ...rest } = config;
    expect(sameConfig(config, { altText, ...rest })).toBe(true);
    expect(sameConfig(config, { ...config, altText: "anders" })).toBe(false);
  });
});
