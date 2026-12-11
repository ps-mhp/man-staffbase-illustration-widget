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

describe("EditorToolbar", () => {
  it("ist eine benannte Werkzeugleiste mit den Gruppen in der Reihenfolge der Spec", () => {
    setup();
    const toolbar = screen.getByRole("toolbar", { name: "Zeichnen" });
    const groups = within(toolbar)
      .getAllByRole("group")
      .filter((group) => group.parentElement === toolbar)
      .map((group) => group.getAttribute("aria-label"));
    // Anordnen, Einfügen und Bausteine folgen in späteren Phasen.
    expect(groups).toEqual(["Werkzeuge", "Stil", "Ansicht"]);
  });

  it("trennt die Gruppen und rückt die Ansicht nach rechts", () => {
    const { container } = setup();
    const toolbar = screen.getByRole("toolbar", { name: "Zeichnen" });
    const separators = Array.from(container.querySelectorAll(".illustration-toolbar__separator"));
    expect(separators).toHaveLength(3);
    expect(separators.every((separator) => separator.parentElement === toolbar)).toBe(true);
    expect(separators[0]).toBe(toolbar.firstElementChild);
    expect(separators[2]).toHaveClass("illustration-toolbar__separator--end");
    expect(separators[2].nextElementSibling).toHaveAttribute("aria-label", "Ansicht");
  });

  it("liest den Zustand der Fläche selbst", () => {
    setup(fakeCanvas([], { activeTool: { type: "text", locked: false } }));
    expect(screen.getByRole("button", { name: "Text" })).toHaveAttribute("aria-pressed", "true");
  });
});
