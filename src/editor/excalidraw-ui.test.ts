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

/**
 * Excalidraws eigene Oberfläche ist ausgeblendet (die Werkzeugleiste ersetzt
 * sie), Zeichenfläche, Texteingabe und Kontextmenü bleiben. Geprüft am
 * kompilierten `editor.scss` mit Excalidraws Klassen (0.18.1).
 */

import editorCss from "../styles/editor.scss";

/** Das Gerüst von Excalidraws Oberfläche, wie Excalidraw 0.18.1 es rendert. */
const EXCALIDRAW_DOM = `
  <div class="excalidraw excalidraw-container">
    <div class="layer-ui__wrapper">
      <div class="FixedSideContainer FixedSideContainer_side_top">
        <div class="App-menu App-menu_top" data-hidden="Werkzeuginsel, Eigenschaften, Hauptmenü">
          <div class="App-menu_top__left"><button class="main-menu-trigger"></button></div>
          <section class="shapes-section"><div class="App-toolbar"></div></section>
          <div class="layer-ui__wrapper__top-right"><button class="default-sidebar-trigger"></button></div>
        </div>
      </div>
      <footer class="layer-ui__wrapper__footer App-menu App-menu_bottom" data-hidden="Fußleiste"></footer>
      <button class="scroll-back-to-content" data-shown="Zurück zum Inhalt"></button>
      <div class="welcome-screen-center" data-hidden="Willkommen"></div>
      <div class="excalifont welcome-screen-decor welcome-screen-decor-hint" data-hidden="Willkommen-Hinweis"></div>
    </div>
    <div class="FixedSideContainer App-top-bar" data-hidden="mobile Kopfleiste"></div>
    <div class="App-bottom-bar" data-hidden="mobile Fußleiste"></div>
    <canvas class="excalidraw__canvas interactive" data-shown="Zeichenfläche"></canvas>
    <div class="excalidraw-textEditorContainer" data-shown="Texteingabe-Rahmen">
      <textarea class="excalidraw-wysiwyg" data-shown="Texteingabe"></textarea>
    </div>
    <div class="excalidraw-contextMenuContainer">
      <div class="context-menu-popover"><ul class="context-menu" data-shown="Kontextmenü"></ul></div>
    </div>
  </div>
`;

// Schon beim Sammeln der Tests: `it.each` liest die Elemente daraus.
document.head.innerHTML = `<style>${editorCss}</style>`;
document.body.innerHTML = `
  <div class="illustration-editor__canvas">${EXCALIDRAW_DOM}</div>
  <div class="anderswo">${EXCALIDRAW_DOM}</div>
`;

const inCanvas = (attribute: string): HTMLElement[] =>
  Array.from(document.querySelectorAll<HTMLElement>(`.illustration-editor__canvas [${attribute}]`));

describe("Excalidraws Oberfläche im Editor", () => {
  it.each(inCanvas("data-hidden").map((element) => [element.dataset.hidden, element]))(
    "blendet %s aus",
    (_name, element) => {
      expect(getComputedStyle(element as HTMLElement).display).toBe("none");
    },
  );

  it.each(inCanvas("data-shown").map((element) => [element.dataset.shown, element]))(
    "lässt %s stehen",
    (_name, element) => {
      expect(getComputedStyle(element as HTMLElement).display).not.toBe("none");
    },
  );

  it("gilt nur auf der Fläche des Editors", () => {
    for (const element of document.querySelectorAll<HTMLElement>(".anderswo [data-hidden]")) {
      expect(getComputedStyle(element).display).not.toBe("none");
    }
  });
});
