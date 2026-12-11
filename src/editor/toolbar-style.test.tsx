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

import { act, screen } from "@testing-library/react";

import { sampleConfig } from "../model/config.testing";
import { ToolbarStyle } from "./toolbar-style";
import { fakeCanvas } from "./toolbar-state.testing";
import { renderToolbarGroup } from "./toolbar.testing";

const mockApplySceneColor = jest.fn();

jest.mock("./excalidraw-host", () => ({
  applySceneColor: (...args: unknown[]) => mockApplySceneColor(...args),
}));

const BOX = { id: "box", type: "rectangle", version: 1, strokeColor: "#000000", backgroundColor: "#E40045" };

beforeEach(() => mockApplySceneColor.mockReset());

describe("ToolbarStyle (vorerst die CI-Farbleiste)", () => {
  it("ist nur bei Auswahl aktiv", () => {
    const canvas = fakeCanvas([BOX]);
    renderToolbarGroup(ToolbarStyle, { canvas });
    expect(screen.getByRole("group", { name: "Farbe der Auswahl" })).toBeInTheDocument();
    expect(screen.getByTestId("illustration-stroke-options")).toBeDisabled();
    act(() => canvas.change({ selectedElementIds: { box: true } }));
    expect(screen.getByTestId("illustration-stroke-options")).toBeEnabled();
    expect(screen.getByTestId("illustration-fill-options")).toBeEnabled();
  });

  it("färbt Linie/Text und Füllung der Auswahl auf der Fläche", async () => {
    const canvas = fakeCanvas([BOX], { selectedElementIds: { box: true } });
    const { user } = renderToolbarGroup(ToolbarStyle, { canvas });
    await user.click(screen.getByTestId("illustration-stroke-options"));
    await user.click(screen.getByTestId("illustration-stroke-swatch-e40045"));
    expect(mockApplySceneColor).toHaveBeenLastCalledWith(canvas.api, "stroke", "#e40045");
    await user.click(screen.getByTestId("illustration-fill-options"));
    await user.click(screen.getByTestId("illustration-fill-reset"));
    expect(mockApplySceneColor).toHaveBeenLastCalledWith(canvas.api, "background", "transparent");
  });

  it("bietet die Farben der Grafik als eigene Farben an", async () => {
    const canvas = fakeCanvas([BOX], { selectedElementIds: { box: true } });
    const { user } = renderToolbarGroup(ToolbarStyle, { canvas, config: sampleConfig() });
    await user.click(screen.getByTestId("illustration-stroke-options"));
    expect(screen.getByTestId("illustration-stroke-swatch-acb1b6")).toBeInTheDocument();
  });

  it("ist ohne Fläche gesperrt", () => {
    renderToolbarGroup(ToolbarStyle, { canvas: null });
    expect(screen.getByTestId("illustration-stroke-options")).toBeDisabled();
    expect(screen.getByTestId("illustration-fill-options")).toBeDisabled();
  });
});
