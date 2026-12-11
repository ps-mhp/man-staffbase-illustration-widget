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

import { SAMPLE_ICON, iconSampleConfig, sampleConfig } from "../model/config.testing";
import { IllustrationConfig, LineContent } from "../model/types";
import { BG_IMAGE_ID, CANVAS_ID, SceneElement, filesFor, sceneFromModel, toRadians } from "./scene-from-model";
import { iconCustomData, iconFileOf } from "./scene-icon";

const byId = (elements: SceneElement[], id: string): SceneElement => {
  const element = elements.find((candidate) => candidate.id === id);
  if (element === undefined) throw new Error(`${id} fehlt`);
  return element;
};

describe("sceneFromModel", () => {
  const config = sampleConfig();
  const { elements, images } = sceneFromModel(config, "desktop");

  it("legt die gesperrte Zeichenfläche zuunterst und folgt dann der Ebenen-Reihenfolge", () => {
    expect(elements.map((element) => element.id)).toEqual([CANVAS_ID, "photo", "box", "box__label", "arrow", "title"]);
    expect(elements[0]).toMatchObject({
      type: "rectangle",
      x: 0,
      y: 0,
      width: 1000,
      height: 500,
      backgroundColor: "#303C49",
      locked: true,
    });
  });

  it("bildet Text mit Helvetica, Format und Drehung ab", () => {
    expect(byId(elements, "title")).toMatchObject({
      type: "text",
      x: 50,
      y: 20,
      width: 300,
      height: 60,
      angle: toRadians(-26),
      text: "Lithium-Ionen\nAufladen schnell",
      originalText: "Lithium-Ionen\nAufladen schnell",
      fontSize: 22,
      fontFamily: 2,
      lineHeight: 1.1818,
      strokeColor: "#ACB1B6",
      textAlign: "left",
      verticalAlign: "top",
      autoResize: false,
      customData: { paragraphs: (config.elements.title as { paragraphs: unknown }).paragraphs, frameHeight: 60 },
    });
  });

  it("gibt nur freiem Text die Rahmenhöhe mit, damit Kopien sie behalten", () => {
    expect(byId(elements, "box__label").customData).not.toHaveProperty("frameHeight");
  });

  it("bildet Formen samt gebundener Beschriftung ab", () => {
    expect(byId(elements, "box")).toMatchObject({
      type: "rectangle",
      backgroundColor: "#E40045",
      strokeColor: "#000000",
      strokeWidth: 2,
      roundness: { type: 3, value: 4 },
      boundElements: [{ id: "box__label", type: "text" }],
    });
    expect(byId(elements, "box__label")).toMatchObject({
      type: "text",
      containerId: "box",
      text: "Zelle",
      fontSize: 14,
      textAlign: "center",
      verticalAlign: "middle",
      x: 405,
      y: 116,
      width: 90,
      height: 18,
    });
  });

  it("bildet Pfeile mit absoluten Punkten ab", () => {
    expect(byId(elements, "arrow")).toMatchObject({
      type: "arrow",
      x: 300,
      y: 150,
      angle: 0,
      points: [[0, 0], [100, 0]],
      strokeColor: "#303C49",
      strokeWidth: 2,
      strokeStyle: "solid",
      startArrowhead: null,
      endArrowhead: "triangle",
      startBinding: null,
      endBinding: null,
    });
  });

  it("dreht Linien in ihre Punkte hinein", () => {
    const rotated: IllustrationConfig = {
      ...config,
      layouts: { desktop: { ...config.layouts.desktop!, items: [{ id: "arrow", x: 0, y: 0, w: 100, h: 20, rotation: 90 }] } },
    };
    expect(byId(sceneFromModel(rotated, "desktop").elements, "arrow")).toMatchObject({
      x: 50,
      y: -40,
      points: [[0, 0], [0, 100]],
    });
  });

  it("verweist bei Bildern über die URL auf die Datei", () => {
    expect(byId(elements, "photo")).toMatchObject({
      type: "image",
      fileId: "https://cdn.example/zelle.png",
      status: "pending",
      scale: [1, 1],
    });
    expect(images).toEqual([{ fileId: "https://cdn.example/zelle.png", url: "https://cdn.example/zelle.png" }]);
    expect(filesFor(images)).toEqual([
      { id: "https://cdn.example/zelle.png", mimeType: "image/png", dataURL: "https://cdn.example/zelle.png", created: 0 },
    ]);
  });

  it("legt ein Hintergrundbild gesperrt über die Fläche", () => {
    const withImage: IllustrationConfig = {
      ...config,
      layouts: { desktop: { ...config.layouts.desktop!, background: { image: "https://cdn.example/bg.png" } } },
    };
    const scene = sceneFromModel(withImage, "desktop");
    expect(scene.elements.slice(0, 2).map((element) => element.id)).toEqual([CANVAS_ID, BG_IMAGE_ID]);
    expect(byId(scene.elements, BG_IMAGE_ID)).toMatchObject({ locked: true, fileId: "https://cdn.example/bg.png", width: 1000 });
    expect(byId(scene.elements, CANVAS_ID).backgroundColor).toBe("transparent");
    expect(scene.images.map((image) => image.url)).toContain("https://cdn.example/bg.png");
  });

  it("trägt Bindungen an beiden Enden ein", () => {
    const bound: IllustrationConfig = {
      ...config,
      elements: {
        ...config.elements,
        arrow: { ...(config.elements.arrow as LineContent), startBinding: "photo", endBinding: "box" },
      },
    };
    const scene = sceneFromModel(bound, "desktop").elements;
    // Fokus und Abstand wie beim Andocken in Excalidraw: das Ende liegt rechts auf der Kante des Fotos
    // (Abstand mindestens 1) und an der linken unteren Ecke der Box (Fokus −1).
    expect(byId(scene, "arrow")).toMatchObject({
      startBinding: { elementId: "photo", focus: 0, gap: 1 },
      endBinding: { elementId: "box", focus: -1, gap: 1 },
    });
    expect(byId(scene, "box").boundElements).toEqual([
      { id: "box__label", type: "text" },
      { id: "arrow", type: "arrow" },
    ]);
    expect(byId(scene, "photo").boundElements).toEqual([{ id: "arrow", type: "arrow" }]);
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

  it("leitet Fokus und Abstand aus den Punkten ab, damit Excalidraw das Ende beim Verschieben hält", () => {
    const scene = sceneFromModel(
      connected({ points: [[0, 0], [1, 0]], startBinding: "photo", endBinding: "box" }, { x: 305, y: 125, w: 90, h: 0 }),
      "desktop",
    ).elements;
    expect(byId(scene, "arrow")).toMatchObject({
      type: "arrow",
      elbowed: false,
      // Zielt 5 px vor der Box auf deren Mitte; am Foto 5 px rechts, auf halber Höhe der oberen Hälfte.
      startBinding: { elementId: "photo", focus: -0.5, gap: 5 },
      endBinding: { elementId: "box", focus: 0, gap: 5 },
    });
  });

  it("bildet rechtwinklige Pfeile mit festen Andockpunkten ab", () => {
    const elbow = connected(
      {
        points: [[0, 1], [0.5, 1], [0.5, 0], [1, 0]],
        routing: "elbow",
        startBinding: "photo",
        endBinding: "box",
      },
      { x: 305, y: 125, w: 90, h: 25 },
    );
    const arrow = byId(sceneFromModel(elbow, "desktop").elements, "arrow");
    expect(arrow).toMatchObject({
      type: "arrow",
      x: 305,
      y: 150,
      points: [[0, 0], [45, 0], [45, -25], [90, -25]],
      elbowed: true,
      roundness: null,
      fixedSegments: null,
      startIsSpecial: null,
      endIsSpecial: null,
      // Wie Excalidraw: der Punkt relativ zur Box der Form, Fokus und Abstand 0.
      startBinding: { elementId: "photo", focus: 0, gap: 0, fixedPoint: [1.025, 0.5001] },
      endBinding: { elementId: "box", focus: 0, gap: 0, fixedPoint: [-0.05, 0.5001] },
    });
  });

  it("lässt Linien ohne `elbowed` und bindet an fehlende Ziele ohne Geometrie", () => {
    const line = connected({ type: "line", points: [[0, 0], [1, 0]], endBinding: "weg" }, { x: 305, y: 125, w: 90, h: 0 });
    const arrow = byId(sceneFromModel(line, "desktop").elements, "arrow");
    expect(arrow).not.toHaveProperty("elbowed");
    expect(arrow.endBinding).toEqual({ elementId: "weg", focus: 0, gap: 0 });
  });

  it("trägt Gruppen und Sperre ein, auch an Beschriftung und Linien", () => {
    const grouped: IllustrationConfig = {
      ...config,
      layouts: {
        desktop: {
          ...config.layouts.desktop!,
          items: config.layouts.desktop!.items.map((item) =>
            item.id === "box" || item.id === "arrow" ? { ...item, groupIds: ["inner", "outer"], locked: true } : item,
          ),
        },
      },
    };
    const scene = sceneFromModel(grouped, "desktop").elements;
    for (const id of ["box", "box__label", "arrow"]) {
      expect(byId(scene, id)).toMatchObject({ groupIds: ["inner", "outer"], locked: true });
    }
    expect(byId(scene, "title")).toMatchObject({ groupIds: [], locked: false });
    expect(byId(scene, CANVAS_ID)).toMatchObject({ groupIds: [], locked: true });
  });

  it("zeichnet Icons als Bild aus ihrer SVG-Datei, Farbe als Linienfarbe", () => {
    const scene = sceneFromModel(iconSampleConfig(), "desktop");
    const file = iconFileOf(SAMPLE_ICON, SAMPLE_ICON.color);
    expect(byId(scene.elements, "star")).toMatchObject({
      type: "image",
      x: 600,
      y: 200,
      width: 48,
      height: 48,
      angle: toRadians(30),
      fileId: file.fileId,
      strokeColor: "#4B96D2",
      customData: iconCustomData(SAMPLE_ICON),
    });
    expect(scene.images).toContainEqual(file);
    expect(filesFor([file])).toEqual([{ id: file.fileId, mimeType: "image/svg+xml", dataURL: file.url, created: 0 }]);
  });

  it("übergeht Elemente unbekannter Art aus beschädigten Konfigurationen", () => {
    const broken = { ...config, elements: { ...config.elements, box: { type: "kreis" } as never } };
    const ids = sceneFromModel(broken, "desktop").elements.map((element) => element?.id);
    expect(ids).not.toContain("box");
    expect(ids).not.toContain(undefined);
    expect(ids).toContain("title");
  });

  it("liefert ohne Layout eine leere Szene", () => {
    expect(sceneFromModel(config, "mobile")).toEqual({ elements: [], images: [] });
  });
});
