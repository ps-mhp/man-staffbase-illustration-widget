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

import { IllustrationEditorHelp } from "./illustration-editor-help";

function renderHelp(): HTMLElement {
  render(<IllustrationEditorHelp />);
  return screen.getByTestId("illustration-editor-help");
}

/** Die Zeilen der Tastentabelle als „Tasten → Aktion“. */
function shortcutRows(): Record<string, string> {
  const table = screen.getByRole("table", { name: "Tasten auf der Fläche" });
  return Object.fromEntries(
    within(table)
      .getAllByRole("row")
      .map((row) => {
        const keys = Array.from(row.querySelectorAll("kbd"), (kbd) => kbd.textContent).join("+");
        const action = row.querySelectorAll("td")[1]?.textContent ?? "";
        return [keys, action];
      }),
  );
}

describe("IllustrationEditorHelp", () => {
  it("nennt die Gruppen der Werkzeugleiste in ihrer Reihenfolge", () => {
    const text = renderHelp().textContent ?? "";
    const groups = ["Werkzeuge", "Stil", "Anordnen", "Einfügen", "Bausteine", "Ansicht"];
    const positions = groups.map((group) => text.indexOf(group));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  it("spricht nicht mehr von der alten Farbleiste", () => {
    expect(renderHelp().textContent).not.toMatch(/Farbleiste/);
  });

  it("erklärt Layouts, Verbinden, Sperre und das Rückgängig im Kopf", () => {
    const text = renderHelp().textContent ?? "";
    expect(text).toMatch(/Eigene Mobil-Version erstellen/);
    expect(text).toMatch(/Verbinden/);
    expect(text).toMatch(/Alle entsperren/);
    expect(text).toMatch(/Rückgängig/);
    expect(text).toMatch(/Mediathek/);
  });

  it("listet die Kürzel der Werkzeuge wie die Tooltips der Leiste", () => {
    renderHelp();
    expect(shortcutRows()).toMatchObject({
      V: "Auswahl",
      H: "Hand",
      R: "Rechteck",
      O: "Ellipse",
      D: "Raute",
      L: "Linie",
      A: "Pfeil",
      T: "Text",
      Q: "Werkzeug behalten",
    });
  });

  it("listet die Kürzel zum Anordnen und Einfügen", () => {
    renderHelp();
    expect(shortcutRows()).toMatchObject({
      "⌘/Strg+D": "Duplizieren",
      Entf: "Löschen",
      "⌘/Strg+G": "Gruppieren",
      "⇧+⌘/Strg+G": "Gruppe lösen",
      "⇧+⌘/Strg+L": "Sperren",
      "⇧+1": "Alles einpassen",
    });
  });
});
