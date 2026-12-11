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
import { render, screen, within } from "@testing-library/react";

import { sampleConfig } from "../model/config.testing";
import { EditorToolbar } from "./toolbar";
import { fakeCanvas } from "./toolbar-state.testing";

jest.mock("./excalidraw-host", () => ({ applySceneColor: jest.fn() }));

function setup(canvas = fakeCanvas()) {
  return render(
    <EditorToolbar
      api={canvas.api}
      config={sampleConfig()}
      breakpoint="desktop"
      update={jest.fn()}
      pickImage={jest.fn()}
      insertImage={jest.fn()}
    />,
  );
}

/** Die Gruppen der Leiste in der Reihenfolge der Spec. */
const SPEC_ORDER = ["Werkzeuge", "Stil", "Anordnen", "Einfügen", "Bausteine", "Ansicht"];

/** Die Gruppen, die die Leiste direkt enthält, in DOM-Reihenfolge. */
function topGroups(toolbar: HTMLElement): string[] {
  return within(toolbar)
    .getAllByRole("group")
    .filter((group) => group.parentElement === toolbar)
    .map((group) => group.getAttribute("aria-label") ?? "");
}

describe("EditorToolbar", () => {
  it("ist eine benannte Werkzeugleiste mit den Gruppen in der Reihenfolge der Spec", () => {
    setup();
    const groups = topGroups(screen.getByRole("toolbar", { name: "Zeichnen" }));
    // Gruppen, die (noch) nichts zeigen, fehlen; die übrigen stehen in der Reihenfolge der Spec.
    expect(groups).toEqual(SPEC_ORDER.filter((name) => groups.includes(name)));
    expect(groups).toEqual(expect.arrayContaining(["Werkzeuge", "Stil", "Anordnen", "Ansicht"]));
  });

  it("trennt die Gruppen und rückt die Ansicht nach rechts", () => {
    const { container } = setup();
    const toolbar = screen.getByRole("toolbar", { name: "Zeichnen" });
    const separators = Array.from(container.querySelectorAll(".illustration-toolbar__separator"));
    // Ein Trennstrich vor jeder Gruppe; der letzte, vor der Ansicht, rückt nach rechts.
    expect(separators).toHaveLength(topGroups(toolbar).length);
    expect(separators.every((separator) => separator.parentElement === toolbar)).toBe(true);
    expect(separators[0]).toBe(toolbar.firstElementChild);
    const last = separators[separators.length - 1]!;
    expect(last).toHaveClass("illustration-toolbar__separator--end");
    expect(last.nextElementSibling).toHaveAttribute("aria-label", "Ansicht");
    expect(separators.filter((separator) => separator.classList.contains("illustration-toolbar__separator--end"))).toHaveLength(1);
  });

  it("liest den Zustand der Fläche selbst", () => {
    setup(fakeCanvas([], { activeTool: { type: "text", locked: false } }));
    expect(screen.getByRole("button", { name: "Text" })).toHaveAttribute("aria-pressed", "true");
  });
});
