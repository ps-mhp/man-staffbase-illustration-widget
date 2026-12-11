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
import { LayoutItem } from "../model/types";
import { modelFromScene } from "./model-from-scene";
import { sceneFromModel } from "./scene-from-model";
import { ToolbarBlocks } from "./toolbar-blocks";
import { FakeElement, fakeCanvas } from "./toolbar-state.testing";
import { renderToolbarGroup } from "./toolbar.testing";

const trigger = (): HTMLElement => screen.getByRole("button", { name: "Baustein einfügen" });
const menu = (): HTMLElement => screen.getByTestId("illustration-blocks-menu");

/** Die Teile des neuen Bausteins: Elemente, die `sampleConfig` noch nicht kennt. */
function newItems(items: readonly LayoutItem[]): LayoutItem[] {
  const known = new Set(sampleConfig().layouts.desktop!.items.map((item) => item.id));
  return items.filter((item) => !known.has(item.id));
}

describe("ToolbarBlocks", () => {
  it("ist eine Gruppe „Bausteine“ mit Menü, Tooltip und sichtbarem Text", () => {
    renderToolbarGroup(ToolbarBlocks, { canvas: fakeCanvas() });
    const group = screen.getByRole("group", { name: "Bausteine" });
    expect(within(group).getByRole("button", { name: "Baustein einfügen" })).toBe(trigger());
    expect(trigger()).toHaveTextContent("Bausteine");
    expect(trigger()).toHaveAttribute("title", "Infografik-Baustein einfügen");
    expect(trigger()).toBeEnabled();
  });

  it("ist ohne Fläche gesperrt", () => {
    renderToolbarGroup(ToolbarBlocks, { canvas: null });
    expect(trigger()).toBeDisabled();
  });

  it("ist gesperrt, solange der Reiter kein eigenes Layout hat", () => {
    renderToolbarGroup(ToolbarBlocks, { canvas: fakeCanvas(), breakpoint: "mobile" });
    expect(trigger()).toBeDisabled();
  });

  it("zeigt je Baustein eine Vorschau-Kachel und den Namen", async () => {
    const { user } = renderToolbarGroup(ToolbarBlocks, { canvas: fakeCanvas() });
    await user.click(trigger());
    const entries = within(menu()).getAllByRole("button");
    expect(entries.map((entry) => entry.textContent)).toEqual([
      "Kennzahl",
      "Schrittkette",
      "Zeitstrahl",
      "Legende",
      "Callout",
      "Icon-Kachel",
      "Vergleich",
    ]);
    for (const entry of entries) {
      expect(entry.querySelector('svg[data-block-preview]')).not.toBeNull();
      expect(entry.getAttribute("title")).not.toBe("");
    }
    expect(screen.getByRole("button", { name: "Schrittkette" })).toHaveAttribute(
      "title",
      "Drei nummerierte Schritte mit Pfeilen",
    );
  });

  it("fügt per Klick den Baustein als eine Gruppe in die Mitte des sichtbaren Bereichs ein und schließt", async () => {
    const { user, config, update } = renderToolbarGroup(ToolbarBlocks, { canvas: fakeCanvas() });
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Schrittkette" }));
    expect(update).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("illustration-blocks-menu")).toBeNull();

    const items = newItems(config().layouts.desktop!.items);
    expect(items).toHaveLength(8);
    const [groupId] = items[0]!.groupIds!;
    expect(groupId).toMatch(/^group-/);
    expect(items.every((item) => item.groupIds?.length === 1 && item.groupIds[0] === groupId)).toBe(true);
    // Fläche 800 × 600 bei Zoom 1 ohne Verschiebung: Mitte (400, 300), ganz im Layout 1000 × 500.
    const left = Math.min(...items.map((item) => item.x));
    const right = Math.max(...items.map((item) => item.x + item.w));
    expect((left + right) / 2).toBeCloseTo(400, 0);
    expect(config().textStyles.Infografik_Head).toBeDefined();
  });

  it("wählt den Baustein als Gruppe, sobald der Host ihn in die Szene gespielt hat", async () => {
    const canvas = fakeCanvas();
    const { user, config } = renderToolbarGroup(ToolbarBlocks, { canvas });
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Kennzahl" }));
    const items = newItems(config().layouts.desktop!.items);
    const groupId = items[0]!.groupIds![0]!;
    expect(canvas.appState().selectedGroupIds).toBeUndefined();

    const scene = sceneFromModel(config(), "desktop").elements;
    act(() => canvas.change({}, scene as unknown as FakeElement[]));
    expect(canvas.appState().selectedGroupIds).toEqual({ [groupId]: true });
    expect(canvas.appState().selectedElementIds).toEqual(Object.fromEntries(items.map((item) => [item.id, true])));
    // Der Host liest den Baustein unverändert zurück.
    const back = modelFromScene(config(), "desktop", scene as never);
    expect(newItems(back.layouts.desktop!.items)).toEqual(items);
  });

  it("fügt in Mobil in das Mobil-Layout ein", async () => {
    const base = sampleConfig();
    const config = { ...base, layouts: { ...base.layouts, mobile: { width: 375, height: 700, items: [], hidden: [] } } };
    const harness = renderToolbarGroup(ToolbarBlocks, { canvas: fakeCanvas(), config, breakpoint: "mobile" });
    await harness.user.click(trigger());
    await harness.user.click(screen.getByRole("button", { name: "Zeitstrahl" }));
    expect(harness.config().layouts.mobile!.items).toHaveLength(13);
    expect(harness.config().layouts.desktop).toEqual(base.layouts.desktop);
  });
});
