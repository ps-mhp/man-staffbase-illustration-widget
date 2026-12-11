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
import { IllustrationConfig, LineContent } from "../model/types";
import {
  ConnectElement,
  ConnectStamp,
  connectShapes,
  connectionPair,
  connectorStyleOf,
  elbowRoute,
  repairedElbow,
  routingValue,
  setRouting,
} from "./connect-ops";
import { SceneInput, modelFromScene } from "./model-from-scene";
import { sceneFromModel } from "./scene-from-model";
import { MIXED } from "./style-ops";

const STAMP: ConnectStamp = { id: () => "pfeil", seed: () => 7, nonce: () => 42, now: () => 1000 };

const config = sampleConfig();

/** Ein Verbinder vom Foto (100,100 200×100) zur Box (400,100 100×50). */
const connected = (arrow: Partial<LineContent>, item: { x: number; y: number; w: number; h: number }): IllustrationConfig => ({
  ...config,
  elements: { ...config.elements, arrow: { ...(config.elements.arrow as LineContent), ...arrow } },
  layouts: {
    desktop: {
      ...config.layouts.desktop!,
      items: config.layouts.desktop!.items.map((candidate) => (candidate.id === "arrow" ? { ...candidate, ...item, rotation: 0 } : candidate)),
    },
  },
});

const straightBound = connected({ points: [[0, 0], [1, 0]], startBinding: "photo", endBinding: "box" }, { x: 305, y: 125, w: 90, h: 0 });
const elbowBound = connected(
  { points: [[0, 1], [0.5, 1], [0.5, 0], [1, 0]], routing: "elbow", startBinding: "photo", endBinding: "box" },
  { x: 305, y: 125, w: 90, h: 25 },
);

const sceneOf = (source: IllustrationConfig): ConnectElement[] =>
  sceneFromModel(source, "desktop").elements as unknown as ConnectElement[];
const byId = (elements: readonly ConnectElement[], id: string): ConnectElement & Record<string, unknown> =>
  elements.find((element) => element.id === id) as ConnectElement & Record<string, unknown>;
const readBack = (source: IllustrationConfig, elements: readonly ConnectElement[]): IllustrationConfig =>
  modelFromScene(source, "desktop", elements as unknown as SceneInput[]);
const isOrthogonal = (points: readonly (readonly number[])[]): boolean =>
  points.slice(1).every((point, index) => point[0] === points[index]![0] || point[1] === points[index]![1]);

describe("elbowRoute", () => {
  it("knickt gegenüberliegende Enden in der Mitte", () => {
    expect(elbowRoute([0, 0], [100, 40], [1, 0], [-1, 0])).toEqual([[0, 0], [50, 0], [50, 40], [100, 40]]);
    expect(elbowRoute([0, 0], [40, 100], [0, 1], [0, -1])).toEqual([[0, 0], [0, 50], [40, 50], [40, 100]]);
  });

  it("geht auf einer Linie gerade durch", () => {
    expect(elbowRoute([0, 0], [100, 0], [1, 0], [-1, 0])).toEqual([[0, 0], [100, 0]]);
  });

  it("knickt über Eck einmal", () => {
    expect(elbowRoute([0, 0], [100, 80], [1, 0], [0, -1])).toEqual([[0, 0], [100, 0], [100, 80]]);
  });

  it("führt ein Ende hinter dem Anfang heraus, in der Mitte quer und wieder hinein", () => {
    expect(elbowRoute([100, 0], [0, 40], [1, 0], [-1, 0])).toEqual([
      [100, 0],
      [120, 0],
      [120, 20],
      [-20, 20],
      [-20, 40],
      [0, 40],
    ]);
  });

  it("bleibt in allen übrigen Fällen rechtwinklig", () => {
    const route = elbowRoute([0, 0], [100, 80], [-1, 0], [0, -1]);
    expect(route[0]).toEqual([0, 0]);
    expect(route.at(-1)).toEqual([100, 80]);
    expect(isOrthogonal(route)).toBe(true);
    expect(isOrthogonal(elbowRoute([0, 0], [100, 80], [1, 0], [1, 0]))).toBe(true);
  });
});

describe("routingValue", () => {
  it("liest den Verlauf nur an Pfeilen, gemischt als MIXED", () => {
    expect(routingValue(sceneOf(config))).toBe("straight");
    expect(routingValue([byId(sceneOf(elbowBound), "arrow")])).toBe("elbow");
    expect(routingValue([byId(sceneOf(elbowBound), "arrow"), { ...byId(sceneOf(config), "arrow"), id: "b" }])).toBe(MIXED);
    expect(routingValue(sceneOf(connected({ type: "line" }, { x: 300, y: 140, w: 100, h: 20 })))).toBeUndefined();
  });
});

describe("setRouting", () => {
  it("macht einen angedockten Pfeil rechtwinklig: Enden in die Seitenmitten, feste Andockpunkte", () => {
    const elements = sceneOf(straightBound);
    const next = setRouting(elements, { arrow: true }, "elbow", STAMP);
    expect(byId(next, "arrow")).toMatchObject({
      x: 305,
      y: 150,
      width: 90,
      height: 25,
      points: [[0, 0], [45, 0], [45, -25], [90, -25]],
      elbowed: true,
      roundness: null,
      fixedSegments: null,
      startIsSpecial: null,
      endIsSpecial: null,
      startBinding: { elementId: "photo", focus: 0, gap: 0, fixedPoint: [1.025, 0.5001] },
      endBinding: { elementId: "box", focus: 0, gap: 0, fixedPoint: [-0.05, 0.5001] },
      versionNonce: 42,
      updated: 1000,
    });
    // Unverändert: die Eingabe und alle anderen Elemente.
    expect(byId(elements, "arrow")).toMatchObject({ elbowed: false });
    expect(byId(next, "box")).toBe(byId(elements, "box"));
  });

  it("geht rechtwinklig durch den Rundweg Szene → Modell → Szene", () => {
    const next = readBack(straightBound, setRouting(sceneOf(straightBound), { arrow: true }, "elbow", STAMP));
    expect(next.elements.arrow).toEqual(elbowBound.elements.arrow);
    expect(next.layouts.desktop!.items.find((item) => item.id === "arrow")).toEqual({ id: "arrow", x: 305, y: 125, w: 90, h: 25, rotation: 0 });
    expect(byId(sceneOf(next), "arrow")).toMatchObject({ endBinding: { fixedPoint: [-0.05, 0.5001] } });
  });

  it("macht einen rechtwinkligen Pfeil gerade: Anfang und Ende, Bindungen mit Fokus und Abstand", () => {
    const next = setRouting(sceneOf(elbowBound), { arrow: true }, "straight", STAMP);
    const arrow = byId(next, "arrow");
    expect(arrow).toMatchObject({ x: 305, y: 150, points: [[0, 0], [90, -25]], elbowed: false });
    expect(arrow).not.toHaveProperty("fixedSegments");
    expect(arrow.startBinding).toMatchObject({ elementId: "photo", gap: 5 });
    expect(arrow.startBinding).not.toHaveProperty("fixedPoint");
    expect(readBack(elbowBound, next).elements.arrow).not.toHaveProperty("routing");
  });

  it("lässt freie Enden stehen", () => {
    const free = connected({ points: [[0, 0], [1, 1]] }, { x: 300, y: 100, w: 100, h: 60 });
    const arrow = byId(setRouting(sceneOf(free), { arrow: true }, "elbow", STAMP), "arrow");
    expect(arrow).toMatchObject({ x: 300, y: 100, startBinding: null, endBinding: null });
    expect(isOrthogonal(arrow.points!)).toBe(true);
    expect(arrow.points!.at(-1)).toEqual([100, 60]);
  });

  it("ändert nichts ohne passende Auswahl", () => {
    const elements = sceneOf(config);
    expect(setRouting(elements, {}, "elbow", STAMP)).toBe(elements);
    expect(setRouting(elements, { arrow: true }, "straight", STAMP)).toBe(elements);
    const line = sceneOf(connected({ type: "line" }, { x: 300, y: 140, w: 100, h: 20 }));
    expect(setRouting(line, { arrow: true }, "elbow", STAMP)).toBe(line);
    const locked = elements.map((element) => (element.id === "arrow" ? { ...element, locked: true } : element));
    expect(setRouting(locked, { arrow: true }, "elbow", STAMP)).toBe(locked);
  });
});

describe("repairedElbow", () => {
  it("lässt gültige rechtwinklige und gerade Pfeile in Ruhe", () => {
    const elements = sceneOf(elbowBound);
    expect(repairedElbow(byId(elements, "arrow"), elements)).toBeUndefined();
    expect(repairedElbow(byId(sceneOf(straightBound), "arrow"), sceneOf(straightBound))).toBeUndefined();
  });

  it("führt schiefe Strecken neu, die Enden bleiben (etwa nachdem „Ausrichten“ nur ein Ende verschoben hat)", () => {
    const elements = sceneOf(elbowBound).map((element) =>
      element.id === "box"
        ? { ...element, y: 160 }
        : element.id === "arrow"
          ? { ...element, points: [[0, 0], [45, 0], [45, -25], [90, 35]] as [number, number][] }
          : element,
    );
    const repaired = repairedElbow(byId(elements, "arrow"), elements)!;
    expect(repaired).toMatchObject({ x: 305, y: 150, points: [[0, 0], [45, 0], [45, 35], [90, 35]] });
  });
});

describe("connectionPair", () => {
  const elements = sceneOf(config);

  it("nimmt genau zwei Formen in der Reihenfolge der Auswahl", () => {
    expect(connectionPair(elements, ["box", "photo"])?.map((element) => element.id)).toEqual(["box", "photo"]);
    expect(connectionPair(elements, ["photo", "box"])?.map((element) => element.id)).toEqual(["photo", "box"]);
  });

  it("zählt eine Beschriftung als ihre Form", () => {
    expect(connectionPair(elements, ["box__label", "photo"])?.map((element) => element.id)).toEqual(["box", "photo"]);
    expect(connectionPair(elements, ["box", "box__label"])).toBeUndefined();
  });

  it("verweigert andere Auswahlen", () => {
    expect(connectionPair(elements, ["box"])).toBeUndefined();
    expect(connectionPair(elements, ["box", "photo", "title"])).toBeUndefined();
    expect(connectionPair(elements, ["box", "arrow"])).toBeUndefined();
    const locked = elements.map((element) => (element.id === "photo" ? { ...element, locked: true } : element));
    expect(connectionPair(locked, ["box", "photo"])).toBeUndefined();
  });
});

describe("connectorStyleOf", () => {
  it("nimmt Excalidraws Vorgaben, ohne Wert wie Excalidraw", () => {
    expect(connectorStyleOf({})).toEqual({
      strokeColor: "#000000",
      strokeWidth: 2,
      dashed: false,
      startArrow: false,
      endArrow: true,
      routing: "straight",
    });
    expect(
      connectorStyleOf({
        currentItemStrokeColor: "#E40045",
        currentItemStrokeWidth: 4,
        currentItemStrokeStyle: "dotted",
        currentItemStartArrowhead: "triangle",
        currentItemEndArrowhead: null,
        currentItemArrowType: "elbow",
      }),
    ).toEqual({ strokeColor: "#E40045", strokeWidth: 4, dashed: true, startArrow: true, endArrow: false, routing: "elbow" });
  });
});

describe("connectShapes", () => {
  const elements = sceneOf(config);
  const pair = connectionPair(elements, ["photo", "box"])!;
  const style = connectorStyleOf({ currentItemStrokeColor: "#E40045", currentItemStrokeWidth: 4 });

  it("legt einen angedockten Pfeil zuoberst an, von Umriss zu Umriss zwischen den Mitten", () => {
    const { elements: next, arrowId } = connectShapes(elements, ...pair, style, STAMP);
    expect(arrowId).toBe("pfeil");
    const arrow = next.at(-1) as ConnectElement & Record<string, unknown>;
    expect(arrow).toMatchObject({
      id: "pfeil",
      type: "arrow",
      angle: 0,
      strokeColor: "#E40045",
      strokeWidth: 4,
      strokeStyle: "solid",
      roughness: 0,
      opacity: 100,
      startArrowhead: null,
      endArrowhead: "triangle",
      elbowed: false,
      locked: false,
      isDeleted: false,
      groupIds: [],
      seed: 7,
      version: 1,
      versionNonce: 42,
    });
    // Rechts aus dem Foto, links in die Box, je 5 px vor dem Umriss, zielend auf die Mitten.
    expect(arrow.x).toBeCloseTo(304.98, 1);
    expect(arrow.y).toBeCloseTo(139.5, 1);
    const start = arrow.startBinding as { elementId: string; focus: number; gap: number };
    const end = arrow.endBinding as { elementId: string; focus: number; gap: number };
    expect(start.elementId).toBe("photo");
    expect(end.elementId).toBe("box");
    expect(start.focus).toBeCloseTo(0, 2);
    expect(end.focus).toBeCloseTo(0, 2);
    expect(start.gap).toBeCloseTo(5, 0);
    expect(end.gap).toBeCloseTo(5, 0);
  });

  it("trägt den Pfeil an beiden Formen ein, ohne die Eingabe zu ändern", () => {
    const { elements: next } = connectShapes(elements, ...pair, style, STAMP);
    expect(byId(next, "photo")).toMatchObject({ boundElements: [{ id: "pfeil", type: "arrow" }], version: 1, versionNonce: 42 });
    expect(byId(next, "box").boundElements).toEqual([
      { id: "box__label", type: "text" },
      { id: "pfeil", type: "arrow" },
    ]);
    expect(byId(elements, "photo").boundElements).toBeNull();
    expect(byId(next, "title")).toBe(byId(elements, "title"));
  });

  it("geht durch den Rundweg ins Modell: Pfeil mit beiden Bindungen", () => {
    const next = readBack(config, connectShapes(elements, ...pair, style, STAMP).elements);
    expect(next.elements.pfeil).toMatchObject({
      type: "arrow",
      stroke: "#E40045",
      strokeWidth: 4,
      endArrow: true,
      startBinding: "photo",
      endBinding: "box",
    });
    expect(next.elements.pfeil).not.toHaveProperty("routing");
    expect(next.layouts.desktop!.items.at(-1)?.id).toBe("pfeil");
  });

  it("verbindet rechtwinklig von Seitenmitte zu Seitenmitte", () => {
    const { elements: next } = connectShapes(elements, ...pair, { ...style, routing: "elbow" }, STAMP);
    expect(next.at(-1)).toMatchObject({
      x: 305,
      y: 150,
      points: [[0, 0], [45, 0], [45, -25], [90, -25]],
      elbowed: true,
      fixedSegments: null,
      startBinding: { elementId: "photo", fixedPoint: [1.025, 0.5001] },
      endBinding: { elementId: "box", fixedPoint: [-0.05, 0.5001] },
    });
    expect(readBack(config, next).elements.pfeil).toMatchObject({ routing: "elbow", startBinding: "photo", endBinding: "box" });
  });

  it("verbindet übereinanderliegende Formen senkrecht", () => {
    const shapes: ConnectElement[] = [
      { id: "a", type: "rectangle", x: 0, y: 0, width: 100, height: 50, angle: 0 },
      { id: "b", type: "ellipse", x: 20, y: 200, width: 60, height: 40, angle: 0 },
    ];
    const { elements: next } = connectShapes(shapes, shapes[0]!, shapes[1]!, { ...style, routing: "elbow" }, STAMP);
    expect(next.at(-1)).toMatchObject({ x: 50, y: 55, points: [[0, 0], [0, 140]] });
  });
});
