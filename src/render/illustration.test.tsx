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
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";

import { sampleConfig } from "../model/config.testing";
import { IllustrationConfig } from "../model/types";
import { FONT_STYLE_ID } from "./font-face";
import { Illustration } from "./illustration";

type Resize = (entries: { contentRect: { width: number } }[]) => void;
let resize: Resize | null = null;

class FakeResizeObserver {
  constructor(callback: Resize) {
    resize = callback;
  }
  observe(): void {}
  disconnect(): void {}
}

const originalResizeObserver = globalThis.ResizeObserver;

beforeEach(() => {
  resize = null;
  Object.defineProperty(globalThis, "ResizeObserver", { value: FakeResizeObserver, configurable: true, writable: true });
});

afterEach(() => {
  Object.defineProperty(globalThis, "ResizeObserver", { value: originalResizeObserver, configurable: true, writable: true });
});

function setWidth(width: number): void {
  act(() => resize?.([{ contentRect: { width } }]));
}

function withMobile(): IllustrationConfig {
  const config = sampleConfig();
  const desktop = config.layouts.desktop!;
  return { ...config, layouts: { desktop, mobile: { ...desktop, width: 400, height: 900 } } };
}

describe("Illustration", () => {
  it("zeigt ohne Grafik einen Hinweis", () => {
    render(<Illustration config={null} />);
    expect(screen.getByText("Noch keine Grafik angelegt.")).toBeInTheDocument();
  });

  it("zeigt die Grafik und lädt die Schrift ins Dokument", async () => {
    render(<Illustration config={sampleConfig()} />);
    expect(screen.getByRole("img", { name: "Aufbau einer Batterie" })).toBeInTheDocument();
    await waitFor(() => expect(document.getElementById(FONT_STYLE_ID)).not.toBeNull());
  });

  it("wechselt nach der eigenen Breite auf Mobil", () => {
    render(<Illustration config={withMobile()} />);
    expect(screen.getByRole("img")).toHaveAttribute("viewBox", "0 0 1000 500");
    setWidth(400);
    expect(screen.getByRole("img")).toHaveAttribute("viewBox", "0 0 400 900");
  });

  describe("Fallback Link", () => {
    const config = { ...sampleConfig(), fallback: "link" as const };

    it("zeigt bei zu schmaler Breite eine Kachel, die das Vollbild öffnet", () => {
      render(<Illustration config={config} />);
      setWidth(500);
      expect(screen.queryByRole("img")).toBeNull();

      fireEvent.click(screen.getByRole("button", { name: "Infografik anzeigen" }));
      const dialog = screen.getByRole("dialog", { name: "Aufbau einer Batterie" });
      expect(dialog.parentElement).toBe(document.body);
      expect(screen.getByRole("button", { name: "Schließen" })).toHaveFocus();
      expect(screen.getByRole("img")).toHaveStyle({ width: "1000px" });
    });

    it("schließt mit Escape und gibt den Fokus an die Kachel zurück", () => {
      render(<Illustration config={config} />);
      setWidth(500);
      const teaser = screen.getByRole("button", { name: "Infografik anzeigen" });
      fireEvent.click(teaser);
      fireEvent.keyDown(document, { key: "Escape" });
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(teaser).toHaveFocus();
    });

    it("sperrt das Scrollen der Seite, solange das Overlay offen ist", () => {
      document.body.style.overflow = "auto";
      render(<Illustration config={config} />);
      setWidth(500);
      fireEvent.click(screen.getByRole("button", { name: "Infografik anzeigen" }));
      expect(document.body.style.overflow).toBe("hidden");
      fireEvent.click(screen.getByRole("button", { name: "Schließen" }));
      expect(document.body.style.overflow).toBe("auto");
      document.body.style.overflow = "";
    });

    it("hält den Fokus mit Tab im Overlay", () => {
      render(<Illustration config={config} />);
      setWidth(500);
      fireEvent.click(screen.getByRole("button", { name: "Infografik anzeigen" }));
      const close = screen.getByRole("button", { name: "Schließen" });
      // `false` heißt: Der Standard (Fokus verlässt das Overlay) wurde verhindert.
      expect(fireEvent.keyDown(close, { key: "Tab" })).toBe(false);
      expect(close).toHaveFocus();
    });

    it("gibt die Inhaltssprache an Kachel und Vollbild weiter", () => {
      render(<Illustration config={config} lang="de-DE" />);
      setWidth(500);
      fireEvent.click(screen.getByRole("button", { name: "Infografik anzeigen" }));
      const boxes = Array.from(document.querySelectorAll(".illustration__text"));
      expect(boxes).toHaveLength(4);
      for (const box of boxes) expect(box).toHaveAttribute("lang", "de-DE");
    });

    it("schließt mit dem Knopf", () => {
      render(<Illustration config={config} />);
      setWidth(500);
      fireEvent.click(screen.getByRole("button", { name: "Infografik anzeigen" }));
      fireEvent.click(screen.getByRole("button", { name: "Schließen" }));
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });
});
