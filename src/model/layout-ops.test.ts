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

import { sampleConfig } from "./config.testing";
import {
  adoptFromBase,
  createLayoutFrom,
  deleteElement,
  hiddenIn,
  pendingFromBase,
  removeInLayout,
  showIn,
} from "./layout-ops";
import { IllustrationConfig } from "./types";

const ids = (config: IllustrationConfig, breakpoint: "desktop" | "mobile") =>
  config.layouts[breakpoint]?.items.map((item) => item.id);

const withMobile = () => createLayoutFrom(sampleConfig(), "mobile");

describe("createLayoutFrom", () => {
  it("kopiert die Basis tief und ohne ausgeblendete Elemente", () => {
    const config = withMobile();
    expect(ids(config, "mobile")).toEqual(["photo", "box", "arrow", "title"]);
    expect(config.layouts.mobile?.hidden).toEqual([]);
    config.layouts.mobile!.items[0]!.x = 999;
    expect(config.layouts.desktop!.items[0]!.x).toBe(100);
  });

  it("übernimmt Gruppen und Sperre der Basis als eigene Kopie", () => {
    const base = sampleConfig();
    const grouped: IllustrationConfig = {
      ...base,
      layouts: {
        desktop: {
          ...base.layouts.desktop!,
          items: base.layouts.desktop!.items.map((item) =>
            item.id === "box" ? { ...item, groupIds: ["inner", "outer"], locked: true } : item,
          ),
        },
      },
    };
    const config = createLayoutFrom(grouped, "mobile");
    const box = config.layouts.mobile!.items.find((item) => item.id === "box")!;
    expect(box).toMatchObject({ groupIds: ["inner", "outer"], locked: true });
    box.groupIds!.push("fremd");
    expect(grouped.layouts.desktop!.items.find((item) => item.id === "box")!.groupIds).toEqual(["inner", "outer"]);
  });

  it("lässt ein vorhandenes Layout unverändert", () => {
    const config = withMobile();
    expect(createLayoutFrom(config, "mobile")).toBe(config);
  });
});

describe("removeInLayout", () => {
  it("blendet ein Basis-Element im Mobil-Layout nur aus", () => {
    const config = removeInLayout(withMobile(), "mobile", "box");
    expect(ids(config, "mobile")).toEqual(["photo", "arrow", "title"]);
    expect(hiddenIn(config, "mobile")).toEqual(["box"]);
    expect(config.elements.box).toBeDefined();
    expect(ids(config, "desktop")).toContain("box");
  });

  it("hiddenIn liefert eine Kopie, die das Layout nicht verändert", () => {
    const config = removeInLayout(createLayoutFrom(sampleConfig(), "mobile"), "mobile", "box");
    hiddenIn(config, "mobile").push("fremd");
    expect(hiddenIn(config, "mobile")).toEqual(["box"]);
    expect(config.layouts.mobile?.hidden).toEqual(["box"]);
  });

  it("löscht in der Basis endgültig", () => {
    const config = removeInLayout(withMobile(), "desktop", "box");
    expect(config.elements.box).toBeUndefined();
    expect(ids(config, "mobile")).not.toContain("box");
  });

  it("löscht ein Element, das nur im Mobil-Layout existiert", () => {
    let config = withMobile();
    config = {
      ...config,
      elements: { ...config.elements, extra: { type: "rect" } },
      layouts: {
        ...config.layouts,
        mobile: { ...config.layouts.mobile!, items: [...config.layouts.mobile!.items, { id: "extra", x: 0, y: 0, w: 1, h: 1, rotation: 0 }] },
      },
    };
    config = removeInLayout(config, "mobile", "extra");
    expect(config.elements.extra).toBeUndefined();
    expect(hiddenIn(config, "mobile")).toEqual([]);
  });
});

describe("showIn", () => {
  it("blendet wieder ein, an der Stelle der Basis-Reihenfolge", () => {
    const config = showIn(removeInLayout(withMobile(), "mobile", "box"), "mobile", "box");
    expect(ids(config, "mobile")).toEqual(["photo", "box", "arrow", "title"]);
    expect(hiddenIn(config, "mobile")).toEqual([]);
  });
});

describe("pendingFromBase / adoptFromBase", () => {
  const addToBase = (config: IllustrationConfig): IllustrationConfig => ({
    ...config,
    elements: { ...config.elements, legend: { type: "text", paragraphs: [], align: "left", vAlign: "top" } },
    layouts: {
      ...config.layouts,
      desktop: {
        ...config.layouts.desktop!,
        items: [{ id: "legend", x: 1, y: 2, w: 3, h: 4, rotation: 0 }, ...config.layouts.desktop!.items],
      },
    },
  });

  it("meldet neue Basis-Elemente, aber keine ausgeblendeten", () => {
    const config = addToBase(removeInLayout(withMobile(), "mobile", "box"));
    expect(pendingFromBase(config, "mobile")).toEqual(["legend"]);
    expect(pendingFromBase(config, "desktop")).toEqual([]);
  });

  it("übernimmt neue Elemente in Basis-Reihenfolge mit Basis-Geometrie", () => {
    const config = adoptFromBase(addToBase(withMobile()), "mobile");
    expect(ids(config, "mobile")).toEqual(["legend", "photo", "box", "arrow", "title"]);
    expect(config.layouts.mobile!.items[0]).toEqual({ id: "legend", x: 1, y: 2, w: 3, h: 4, rotation: 0 });
    expect(pendingFromBase(config, "mobile")).toEqual([]);
  });
});

describe("deleteElement", () => {
  it("entfernt Inhalt, Layout-Einträge, Ausblendungen und Bindungen", () => {
    let config = removeInLayout(withMobile(), "mobile", "box");
    config = { ...config, elements: { ...config.elements, arrow: { type: "arrow", points: [[0, 0.5], [1, 0.5]], stroke: "#303C49", strokeWidth: 2, endArrow: true, startBinding: "box" } } };
    config = deleteElement(config, "box");
    expect(config.elements.box).toBeUndefined();
    expect(ids(config, "desktop")).not.toContain("box");
    expect(hiddenIn(config, "mobile")).toEqual([]);
    expect(config.elements.arrow).not.toHaveProperty("startBinding");
  });
});
