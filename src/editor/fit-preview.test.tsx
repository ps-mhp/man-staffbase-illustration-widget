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
import { act, render, screen } from "@testing-library/react";

import { sampleConfig } from "../model/config.testing";
import type { FitSummary } from "../render/illustration-svg";
import { FitPreview, fitNotice } from "./fit-preview";

let mockReport: ((summary: FitSummary) => void) | undefined;

jest.mock("../render/illustration", () => {
  const mockReact = jest.requireActual("react");
  return {
    Illustration: ({ onFitChange }: { onFitChange?: (summary: FitSummary) => void }) => {
      mockReport = onFitChange;
      return mockReact.createElement("div", { "data-testid": "illustration" });
    },
  };
});

describe("fitNotice", () => {
  it("schweigt, wenn alles passt", () => {
    expect(fitNotice({ shrunk: 0, overflowing: 0 })).toBeNull();
  });

  it("nennt Einzahl und Mehrzahl", () => {
    expect(fitNotice({ shrunk: 1, overflowing: 0 })).toBe("1 Text wurde verkleinert.");
    expect(fitNotice({ shrunk: 0, overflowing: 1 })).toBe("1 Text passt nicht vollständig.");
    expect(fitNotice({ shrunk: 3, overflowing: 2 })).toBe("2 Texte passen nicht vollständig · 3 Texte wurden verkleinert.");
  });
});

describe("FitPreview", () => {
  it("zeigt die Grafik im markierenden Rahmen und den Hinweis aus dem Einpassen", () => {
    render(<FitPreview config={sampleConfig()} />);
    expect(screen.getByTestId("illustration").parentElement).toHaveClass("illustration-editor__fit-preview");
    expect(screen.queryByTestId("illustration-fit-notice")).toBeNull();

    act(() => mockReport?.({ shrunk: 1, overflowing: 1 }));
    expect(screen.getByTestId("illustration-fit-notice")).toHaveTextContent(
      "1 Text passt nicht vollständig · 1 Text wurde verkleinert.",
    );

    act(() => mockReport?.({ shrunk: 0, overflowing: 0 }));
    expect(screen.queryByTestId("illustration-fit-notice")).toBeNull();
  });
});
