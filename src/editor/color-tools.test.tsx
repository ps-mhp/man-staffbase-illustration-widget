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
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { iconSampleConfig, sampleConfig } from "../model/config.testing";
import { ColorBar, ILLUSTRATION_PALETTE, usedColors } from "./color-tools";

describe("Farbwerkzeuge", () => {
  it("bietet die CI-Farben des Widgets als Palette", () => {
    expect(ILLUSTRATION_PALETTE.map((color) => color.hex)).toEqual([
      "#303c49",
      "#e40045",
      "#ffcd00",
      "#91b900",
      "#4b96d2",
      "#8f8f8f",
      "#ffffff",
      "#000000",
    ]);
  });

  it("sammelt die Farben der Grafik", () => {
    expect(usedColors(sampleConfig())).toEqual(["#ACB1B6", "#000000", "#FFFFFF", "#E40045", "#303C49"]);
    expect(usedColors(iconSampleConfig())).toContain("#4B96D2");
  });

  it("färbt Linie/Text und Füllung der Auswahl", async () => {
    const onApply = jest.fn();
    const user = userEvent.setup();
    render(<ColorBar disabled={false} fill="transparent" recent={[]} onApply={onApply} />);
    await user.click(screen.getByTestId("illustration-stroke-options"));
    await user.click(screen.getByTestId("illustration-stroke-swatch-e40045"));
    expect(onApply).toHaveBeenLastCalledWith("stroke", "#e40045");
    await user.click(screen.getByTestId("illustration-fill-options"));
    await user.click(screen.getByTestId("illustration-fill-reset"));
    expect(onApply).toHaveBeenLastCalledWith("background", "transparent");
  });
});
