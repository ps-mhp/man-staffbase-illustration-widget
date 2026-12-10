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

import { strToU8, zipSync } from "fflate";

import { fixtureFiles, fixtureIdml, zipIdml } from "./fixture.testing";
import { readIdml } from "./package";
import { IdmlError } from "./xml";

describe("readIdml", () => {
  it("liest Layer, Spreads, Stories und Ressourcen", () => {
    const pkg = readIdml(fixtureIdml());
    expect(pkg.layers.map((layer) => layer.name)).toEqual(["HG", "Bilder", "Texte", "Hilfslinien", "NEUERUNGEN"]);
    expect(pkg.layers[4]).toEqual({ id: "L5", name: "NEUERUNGEN", visible: false });
    expect(pkg.spreads.map((spread) => spread.getAttribute("Self"))).toEqual(["s1"]);
    expect([...pkg.stories.keys()]).toEqual(["st1", "st2", "st3", "st4", "st5", "st6"]);
    expect(pkg.styles).not.toBeNull();
    expect(pkg.graphic).not.toBeNull();
  });

  it("meldet eine Datei, die kein ZIP ist", () => {
    expect(() => readIdml(strToU8("kein zip"))).toThrow(IdmlError);
    expect(() => readIdml(strToU8("kein zip"))).toThrow(/ZIP/);
  });

  it("meldet ein ZIP ohne designmap.xml", () => {
    expect(() => readIdml(zipSync({ "a.txt": strToU8("x") }))).toThrow(/designmap\.xml/);
  });

  it("meldet kaputtes XML", () => {
    const files = { ...fixtureFiles(), "designmap.xml": "<Document><kaputt></Document>" };
    expect(() => readIdml(zipIdml(files))).toThrow(/designmap\.xml ist kein gültiges XML/);
  });
});
