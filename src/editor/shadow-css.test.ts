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

import { readFileSync } from "fs";
import { join } from "path";

import { hostScopedCss } from "./shadow-css";

describe("hostScopedCss", () => {
  it("setzt die Variablen von :root an den Shadow Host", () => {
    expect(hostScopedCss(":root{--zIndex-layerUI: 4;--zIndex-wysiwyg: 3}")).toBe(
      ":host{--zIndex-layerUI: 4;--zIndex-wysiwyg: 3}",
    );
  });

  it("wendet Regeln für links-nach-rechts an, solange der Host nicht rtl ist", () => {
    expect(hostScopedCss(":root[dir=ltr] .excalidraw .color-picker{left:0}")).toBe(
      ":host(:not([dir=rtl])) .excalidraw .color-picker{left:0}",
    );
  });

  it("wendet Regeln für rechts-nach-links nur bei einem rtl-Host an", () => {
    expect(hostScopedCss(":root[dir=rtl] .excalidraw .picker{right:0}")).toBe(
      ":host([dir=rtl]) .excalidraw .picker{right:0}",
    );
  });

  it("erkennt die Schreibrichtung auch in Anführungszeichen", () => {
    expect(hostScopedCss(':root[dir="ltr"] .a{left:0}:root[dir=\'rtl\'] .b{right:0}')).toBe(
      ":host(:not([dir=rtl])) .a{left:0}:host([dir=rtl]) .b{right:0}",
    );
  });

  it("schreibt jedes Vorkommen um, auch in Selektorlisten", () => {
    expect(hostScopedCss(":root{--a: 1}\n.x,:root .y{color:red}:root[dir=ltr] .z{top:0}")).toBe(
      ":host{--a: 1}\n.x,:host .y{color:red}:host(:not([dir=rtl])) .z{top:0}",
    );
  });

  it("lässt alles ohne :root unverändert", () => {
    const css = ".excalidraw{--root-color: red}.root:hover{color:var(--root-color)}";
    expect(hostScopedCss(css)).toBe(css);
  });

  it.each(["dev", "prod"])("lässt in Excalidraws Stylesheet (%s) kein :root übrig", (build) => {
    const css = readFileSync(join(process.cwd(), `node_modules/@excalidraw/excalidraw/dist/${build}/index.css`), "utf8");
    const scoped = hostScopedCss(css);
    expect(scoped).not.toMatch(/:root/);
    expect(scoped).toMatch(/:host\s*\{\s*--zIndex-canvas:/);
  });
});
