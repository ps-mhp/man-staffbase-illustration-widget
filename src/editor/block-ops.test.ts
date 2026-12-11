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
import { render } from "@testing-library/react";

import { emptyConfig } from "../model/config";
import { CI_COLORS } from "../model/colors";
import { paragraphsOf, paragraphText } from "../model/text";
import { Breakpoint, IllustrationConfig, LayoutItem, LineContent, ShapeContent, TextContent } from "../model/types";
import { IllustrationSvg } from "../render/illustration-svg";
import { illustrationToTranslatable } from "../translation-payload";
import {
  BLOCKS,
  BLOCK_HEAD,
  BLOCK_TEXT,
  BlockKind,
  addBlock,
  blockId,
  blockParts,
  blockStyles,
} from "./block-ops";
import { modelFromScene, sameConfig } from "./model-from-scene";
import { isReservedId, sceneFromModel } from "./scene-from-model";

const RED = CI_COLORS["MAN-Rot"]!;
const KINDS: readonly BlockKind[] = BLOCKS.map((block) => block.kind);

/** Leere Grafik: Desktop 1000 × 600 und Mobil 375 × 800 (eigenes Layout). */
function blankConfig(): IllustrationConfig {
  return {
    ...emptyConfig(),
    layouts: {
      desktop: { width: 1000, height: 600, background: { color: "#FFFFFF" }, items: [] },
      mobile: { width: 375, height: 800, items: [], hidden: [] },
    },
  };
}

const OPTIONS = { idBase: "blk", groupId: "group-1" };

function inserted(kind: BlockKind, breakpoint: Breakpoint = "desktop", config = blankConfig(), center?: { x: number; y: number }) {
  const next = addBlock(config, breakpoint, kind, { ...OPTIONS, center });
  const items = next.layouts[breakpoint]!.items.filter((item) => item.groupIds?.includes(OPTIONS.groupId));
  return { next, items };
}

/** Umrandende Box aller Teile. */
function boundsOf(items: readonly LayoutItem[]) {
  const left = Math.min(...items.map((item) => item.x));
  const top = Math.min(...items.map((item) => item.y));
  const right = Math.max(...items.map((item) => item.x + item.w));
  const bottom = Math.max(...items.map((item) => item.y + item.h));
  return { left, top, right, bottom, width: right - left, height: bottom - top };
}

const textsOf = (config: IllustrationConfig, items: readonly LayoutItem[]): string[] =>
  items.flatMap((item) => paragraphsOf(config.elements[item.id]).map(paragraphText));

describe("blockStyles", () => {
  it("legt Infografik_Head (28 px, fett) und Infografik_Text (14 px) an wie der IDML-Import mit Web-Größen", () => {
    const styles = blockStyles({});
    expect(styles.head).toBe(BLOCK_HEAD);
    expect(styles.text).toBe(BLOCK_TEXT);
    expect(styles.textStyles).toEqual({
      Infografik_Head: { fontSize: 28, lineHeight: 33.6, fontWeight: 700, color: CI_COLORS["MAN-Anthrazit"] },
      Infografik_Text: { fontSize: 14, lineHeight: 16.8, fontWeight: 400, color: CI_COLORS["MAN-Anthrazit"] },
    });
  });

  it("nutzt vorhandene Formate (auch anders geschrieben) und ändert sie nicht", () => {
    const head = { fontSize: 22, lineHeight: 26, fontWeight: 700 as const, color: "#000000" };
    const text = { fontSize: 9, lineHeight: 11, fontWeight: 400 as const, color: "#303C49" };
    const given = { "Infografik Head": head, Infografik_Text: text, Fußnote: text };
    const styles = blockStyles(given);
    expect(styles).toEqual({ textStyles: given, head: "Infografik Head", text: "Infografik_Text" });
    expect(styles.textStyles).not.toBe(given);
  });

  it("ergänzt nur das fehlende Format", () => {
    const text = { fontSize: 14, lineHeight: 18, fontWeight: 400 as const, color: "#000000" };
    const styles = blockStyles({ Infografik_Text: text });
    expect(Object.keys(styles.textStyles)).toEqual(["Infografik_Text", "Infografik_Head"]);
    expect(styles.textStyles.Infografik_Text).toBe(text);
  });
});

describe("blockId", () => {
  it("vergibt je Teil eine eigene ID ohne reservierte Endung", () => {
    expect([0, 1, 2].map((index) => blockId("blk", index))).toEqual(["blk-0", "blk-1", "blk-2"]);
  });
});

describe("BLOCKS", () => {
  it("kennt die sieben Bausteine der Spec in ihrer Reihenfolge", () => {
    expect(BLOCKS.map((block) => block.label)).toEqual([
      "Kennzahl",
      "Schrittkette",
      "Zeitstrahl",
      "Legende",
      "Callout",
      "Icon-Kachel",
      "Vergleich",
    ]);
    for (const block of BLOCKS) expect(block.description).not.toBe("");
  });
});

describe.each(KINDS)("Baustein %s", (kind) => {
  it.each<Breakpoint>(["desktop", "mobile"])("übersteht den Rundweg Modell → Szene → Modell (%s)", (breakpoint) => {
    const { next } = inserted(kind, breakpoint);
    const back = modelFromScene(next, breakpoint, sceneFromModel(next, breakpoint).elements as never);
    expect(back).toEqual(next);
    expect(sameConfig(back, next)).toBe(true);
  });

  it("fügt alle Teile in einer gemeinsamen neuen Gruppe zuoberst ein und lässt die Eingabe unverändert", () => {
    const config = blankConfig();
    const before = JSON.stringify(config);
    const { next, items } = inserted(kind, "desktop", config);
    expect(JSON.stringify(config)).toBe(before);
    expect(items.length).toBeGreaterThan(1);
    expect(next.layouts.desktop!.items).toEqual(items);
    for (const item of items) {
      expect(item.groupIds).toEqual([OPTIONS.groupId]);
      expect(isReservedId(item.id)).toBe(false);
      expect(next.elements[item.id]).toBeDefined();
    }
    expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
    // Mobil bleibt unberührt, ein Element nur im Desktop-Layout.
    expect(next.layouts.mobile).toBe(config.layouts.mobile);
  });

  it("steht mittig um die Mitte des Layouts und ganz in der Fläche", () => {
    const { items } = inserted(kind);
    const box = boundsOf(items);
    expect(box.left + box.width / 2).toBeCloseTo(500, 0);
    expect(box.top + box.height / 2).toBeCloseTo(300, 0);
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(1000);
  });

  it("rückt bei einer Mitte am Rand ganz in die Fläche", () => {
    const { items } = inserted(kind, "desktop", blankConfig(), { x: 990, y: 5 });
    const box = boundsOf(items);
    expect(box.right).toBeCloseTo(1000, 1);
    expect(box.top).toBeCloseTo(0, 1);
  });

  it("passt in die Breite des Mobil-Layouts mit Rand", () => {
    const { items } = inserted(kind, "mobile");
    const box = boundsOf(items);
    expect(box.width).toBeLessThanOrEqual(375 - 2 * 18.75 + 0.01);
    expect(box.left).toBeGreaterThan(0);
  });

  it("schreibt Texte in die Formate der Grafik und legt fehlende an", () => {
    const { next, items } = inserted(kind);
    const styles = new Set(items.flatMap((item) => paragraphsOf(next.elements[item.id]).map((paragraph) => paragraph.style)));
    expect([...styles].every((style) => style === BLOCK_HEAD || style === BLOCK_TEXT)).toBe(true);
    expect(next.textStyles[BLOCK_HEAD]).toBeDefined();
    expect(next.textStyles[BLOCK_TEXT]).toBeDefined();
  });

  it("gibt alle Platzhaltertexte in die Übersetzung", () => {
    const { next, items } = inserted(kind);
    const html = illustrationToTranslatable(next)!;
    const texts = textsOf(next, items);
    expect(texts.length).toBeGreaterThan(0);
    for (const text of texts) expect(html).toContain(`<span>${text}</span>`);
  });

  it("zeichnet auf der Seite jedes Teil ohne Fehler", () => {
    const { next, items } = inserted(kind);
    const { container } = render(React.createElement(IllustrationSvg, { config: next, layout: next.layouts.desktop! }));
    const drawn = Array.from(container.querySelectorAll("[data-id]")).map((node) => node.getAttribute("data-id"));
    expect(drawn).toEqual(items.map((item) => item.id));
  });

  it("baut Teile relativ zu `origin`", () => {
    const config = blankConfig();
    const at0 = blockParts(kind, config, "desktop", { x: 0, y: 0 }, "p", "g")!;
    const at = blockParts(kind, config, "desktop", { x: 100, y: 50 }, "p", "g")!;
    expect(at.items.map((item) => [item.x - 100, item.y - 50])).toEqual(at0.items.map((item) => [item.x, item.y]));
    expect(at.elements).toEqual(at0.elements);
    expect(boundsOf(at0.items)).toMatchObject({ left: 0, top: 0, width: at0.width, height: at0.height });
  });
});

describe("die Bausteine im Einzelnen", () => {
  it("Kennzahl: große rote Zahl im Kopfformat (doppelt) über der Beschriftung", () => {
    const { next, items } = inserted("kennzahl");
    const [number, label] = items;
    const content = next.elements[number!.id] as TextContent;
    expect(content.paragraphs).toEqual([{ style: BLOCK_HEAD, runs: [{ text: "75 %", color: RED }] }]);
    expect(number!.fontScale).toBe(2);
    expect(textsOf(next, [label!])).toEqual(["Kennzahl"]);
    expect(label!.y).toBeGreaterThan(number!.y + number!.h - 1);
  });

  it("Schrittkette: drei nummerierte Kreise, dazwischen an die Kreise gebundene Pfeile", () => {
    const { next, items } = inserted("schrittkette");
    const circles = items.filter((item) => next.elements[item.id]!.type === "ellipse");
    const arrows = items.filter((item) => next.elements[item.id]!.type === "arrow");
    expect(circles.map((item) => paragraphsOf(next.elements[item.id]).map(paragraphText))).toEqual([["1"], ["2"], ["3"]]);
    expect(arrows.map((item) => next.elements[item.id] as LineContent)).toEqual([
      expect.objectContaining({ startBinding: circles[0]!.id, endBinding: circles[1]!.id, endArrow: true }),
      expect.objectContaining({ startBinding: circles[1]!.id, endBinding: circles[2]!.id, endArrow: true }),
    ]);
    // Desktop: nebeneinander; der Pfeil reicht von Kreisrand zu Kreisrand.
    expect(circles[1]!.y).toBe(circles[0]!.y);
    expect(arrows[0]!.x).toBeCloseTo(circles[0]!.x + circles[0]!.w, 2);
    expect(arrows[0]!.x + arrows[0]!.w).toBeCloseTo(circles[1]!.x, 2);
    expect(textsOf(next, items)).toEqual(expect.arrayContaining(["Schritt 1", "Beschreibung"]));
  });

  it("Schrittkette auf Mobil: untereinander, Pfeile senkrecht", () => {
    const { next, items } = inserted("schrittkette", "mobile");
    const circles = items.filter((item) => next.elements[item.id]!.type === "ellipse");
    const arrows = items.filter((item) => next.elements[item.id]!.type === "arrow");
    expect(circles[1]!.x).toBe(circles[0]!.x);
    expect(circles[1]!.y).toBeGreaterThan(circles[0]!.y + circles[0]!.h);
    expect((next.elements[arrows[0]!.id] as LineContent).points).toEqual([[0, 0], [0, 1]]);
    expect(arrows[0]!.y).toBeCloseTo(circles[0]!.y + circles[0]!.h, 2);
  });

  it("Zeitstrahl: eine Linie, vier Marken, Datum und Text", () => {
    const { next, items } = inserted("zeitstrahl");
    const types = items.map((item) => next.elements[item.id]!.type);
    expect(types.filter((type) => type === "line")).toHaveLength(1);
    expect(types.filter((type) => type === "ellipse")).toHaveLength(4);
    expect(textsOf(next, items)).toEqual(["2024", "2025", "2026", "2027", "Meilenstein", "Meilenstein", "Meilenstein", "Meilenstein"]);
    const line = items[types.indexOf("line")]!;
    expect(line.h).toBe(0);
    const markers = items.filter((item) => next.elements[item.id]!.type === "ellipse");
    for (const marker of markers) expect(marker.y + marker.h / 2).toBeCloseTo(line.y, 2);
  });

  it("Zeitstrahl auf Mobil: senkrechte Linie", () => {
    const { next, items } = inserted("zeitstrahl", "mobile");
    const line = items.find((item) => next.elements[item.id]!.type === "line")!;
    expect(line.w).toBe(0);
    expect((next.elements[line.id] as LineContent).points).toEqual([[0, 0], [0, 1]]);
  });

  it("Legende: drei Farbpunkte in CI-Farben mit Text", () => {
    const { next, items } = inserted("legende");
    const dots = items.filter((item) => next.elements[item.id]!.type === "ellipse");
    expect(dots.map((item) => (next.elements[item.id] as ShapeContent).fill)).toEqual([
      RED,
      CI_COLORS["MAN-Blau"],
      CI_COLORS["MAN-Gruen"],
    ]);
    expect(textsOf(next, items)).toEqual(["Kategorie 1", "Kategorie 2", "Kategorie 3"]);
  });

  it("Callout: Rahmen mit Text und ein am Rahmen gebundener Pfeil", () => {
    const { next, items } = inserted("callout");
    const [frame, arrow] = items;
    const shape = next.elements[frame!.id] as ShapeContent;
    expect(shape).toMatchObject({ type: "rect", fill: "#FFFFFF", strokeWidth: 2 });
    expect(shape.label!.map(paragraphText)).toEqual(["Hinweis", "Beschreibung"]);
    expect(next.elements[arrow!.id]).toMatchObject({ type: "arrow", startBinding: frame!.id, endArrow: true });
    // Der Pfeil beginnt am unteren Rand des Rahmens.
    expect(arrow!.y).toBeCloseTo(frame!.y + frame!.h, 2);
  });

  it("Icon-Kachel: Icon aus der Bibliothek in MAN-Rot, Überschrift und Text auf einer Kachel", () => {
    const { next, items } = inserted("icon-kachel");
    const [tile, icon] = items;
    expect(next.elements[tile!.id]).toMatchObject({ type: "rect", fill: "#FFFFFF" });
    expect(next.elements[icon!.id]).toMatchObject({ type: "icon", icon: "craft/truck", color: RED });
    expect(Math.max(icon!.w, icon!.h)).toBe(48);
    expect(textsOf(next, items)).toEqual(["Überschrift", "Beschreibung"]);
  });

  it("Vergleich: zwei Spalten mit Überschrift und je drei Punkten; auf Mobil untereinander", () => {
    const desktop = inserted("vergleich");
    const headings = desktop.items.filter((item) =>
      paragraphsOf(desktop.next.elements[item.id]).some((paragraph) => paragraph.style === BLOCK_HEAD),
    );
    expect(textsOf(desktop.next, headings)).toEqual(["Variante A", "Variante B"]);
    expect(headings[1]!.y).toBe(headings[0]!.y);
    expect(desktop.items.filter((item) => desktop.next.elements[item.id]!.type === "ellipse")).toHaveLength(6);

    const mobile = inserted("vergleich", "mobile");
    const stacked = mobile.items.filter((item) =>
      paragraphsOf(mobile.next.elements[item.id]).some((paragraph) => paragraph.style === BLOCK_HEAD),
    );
    expect(stacked[1]!.x).toBe(stacked[0]!.x);
    expect(stacked[1]!.y).toBeGreaterThan(stacked[0]!.y);
  });

  it("lässt die Konfiguration ohne Layout unverändert", () => {
    const config = { ...blankConfig(), layouts: {} };
    expect(addBlock(config, "desktop", "kennzahl", OPTIONS)).toBe(config);
    expect(blockParts("kennzahl", config, "desktop", { x: 0, y: 0 }, "x", "g")).toBeNull();
  });

  it("nutzt vorhandene Formate der Grafik und richtet Höhen nach ihnen", () => {
    const config: IllustrationConfig = {
      ...blankConfig(),
      textStyles: { Infografik_Text: { fontSize: 20, lineHeight: 30, fontWeight: 400, color: "#000000" } },
    };
    const { next, items } = inserted("legende", "desktop", config);
    expect(next.textStyles.Infografik_Text).toEqual(config.textStyles.Infografik_Text);
    const text = items.find((item) => next.elements[item.id]!.type === "text")!;
    expect(text.h).toBe(30);
  });
});
