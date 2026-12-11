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

import { CI_COLORS, CI_PALETTE, cmykToHex, mixWithWhite, rgbToHex, safeColor } from "./colors";

describe("Farben", () => {
  it("enthält die CI-Tabelle aus man-theme", () => {
    expect(CI_COLORS["MAN-Anthrazit"]).toBe("#303C49");
    expect(CI_COLORS.Paper).toBe("#FFFFFF");
    expect(CI_PALETTE).toHaveLength(8);
  });

  it("rechnet RGB und CMYK naiv um", () => {
    expect(rgbToHex(255, 128, 0)).toBe("#FF8000");
    expect(cmykToHex(0, 0, 0, 0)).toBe("#FFFFFF");
    expect(cmykToHex(0, 0, 0, 100)).toBe("#000000");
    expect(cmykToHex(100, 0, 0, 0)).toBe("#00FFFF");
    expect(cmykToHex(0, 50, 100, 0)).toBe("#FF8000");
  });

  it("mischt eine Tönung mit Weiß", () => {
    expect(mixWithWhite("#303C49", 40)).toBe("#ACB1B6");
    expect(mixWithWhite("#303C49", 100)).toBe("#303C49");
    expect(mixWithWhite("#303C49", 0)).toBe("#FFFFFF");
  });

  it("lässt beim Zeichnen nur #RGB, #RRGGBB und transparent durch", () => {
    expect(safeColor("#E40045")).toBe("#E40045");
    expect(safeColor("#fff")).toBe("#fff");
    expect(safeColor("transparent")).toBe("transparent");
    for (const hostile of ["url(https://evil.example/x)", "url(#p)", "red", "#E40045;fill:red", " #E40045", "#E4004", "#E40045FF", "", 0, null, undefined, {}]) {
      expect(safeColor(hostile)).toBeUndefined();
    }
  });
});
