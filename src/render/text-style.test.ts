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

import { paragraphStyle, runStyle } from "./text-style";

describe("paragraphStyle", () => {
  const head = { fontSize: 22, lineHeight: 26, fontWeight: 700 as const, color: "#ACB1B6", letterSpacing: 0.015 };

  it("setzt Größe, Zeilenabstand und Farbe in px", () => {
    expect(paragraphStyle(head, 1)).toEqual({
      fontSize: "22px",
      lineHeight: "26px",
      fontWeight: 700,
      color: "#ACB1B6",
      letterSpacing: "0.015em",
      textTransform: undefined,
    });
  });

  it("skaliert mit fontScale", () => {
    expect(paragraphStyle(head, 1.5)).toMatchObject({ fontSize: "33px", lineHeight: "39px" });
  });

  it("setzt Großschreibung", () => {
    expect(paragraphStyle({ ...head, uppercase: true }, 1).textTransform).toBe("uppercase");
  });

  it("liefert ohne Stil nichts", () => {
    expect(paragraphStyle(undefined, 1)).toEqual({});
  });
});

describe("runStyle", () => {
  it("setzt Farbe und Fett nur, wenn angegeben", () => {
    expect(runStyle({ text: "a" })).toEqual({ color: undefined, fontWeight: undefined });
    expect(runStyle({ text: "a", color: "#FFFFFF", bold: true })).toEqual({ color: "#FFFFFF", fontWeight: 700 });
  });
});

describe("Farben aus der Konfiguration", () => {
  it("lässt ungültige Farben weg, statt sie in den Stil zu schreiben", () => {
    const style = { fontSize: 14, lineHeight: 18, fontWeight: 400 as const, color: "url(https://evil.example/x)" };
    expect(paragraphStyle(style, 1).color).toBeUndefined();
    expect(runStyle({ text: "a", color: "expression(alert(1))" }).color).toBeUndefined();
    expect(runStyle({ text: "a", color: "#abc" }).color).toBe("#abc");
  });
});
