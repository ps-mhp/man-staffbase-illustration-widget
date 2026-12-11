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
import userEvent from "@testing-library/user-event";
import { PickedMedia } from "@shared/media/media-picker";

import { sampleConfig } from "../model/config.testing";
import { createLayoutFrom, removeInLayout } from "../model/layout-ops";
import { Breakpoint, IllustrationConfig } from "../model/types";
import { ConfigUpdate } from "./editor-ops";
import { SettingsPanel } from "./settings-panel";

const picked = (url: string): PickedMedia => ({ url, id: "m1", fileName: "bild.png", kind: "image" });

function setup(initial: IllustrationConfig, breakpoint: Breakpoint = "desktop") {
  let current = initial;
  const pickImage = jest.fn<void, [string, (media: PickedMedia) => void]>();
  function Harness(): React.ReactElement {
    const [config, setConfig] = React.useState(initial);
    const update: ConfigUpdate = (change) => {
      current = change(current);
      setConfig(current);
    };
    return <SettingsPanel config={config} breakpoint={breakpoint} update={update} pickImage={pickImage} />;
  }
  render(<Harness />);
  const pick = (index: number, url: string) => act(() => pickImage.mock.calls[index]![1](picked(url)));
  return { latest: () => current, pickImage, pick, user: userEvent.setup() };
}

describe("SettingsPanel", () => {
  it("ändert die Größe der Zeichenfläche beim Verlassen des Feldes", async () => {
    const { latest, user } = setup(sampleConfig());
    // Das Feld wird nach dem Übernehmen neu aufgebaut (key = Wert), deshalb jedes Mal neu suchen.
    const width = () => screen.getByLabelText("Breite (px)");
    await user.clear(width());
    await user.type(width(), "800{Enter}");
    expect(latest().layouts.desktop).toMatchObject({ width: 800, height: 500 });
    await user.clear(width());
    await user.type(width(), "0");
    await user.tab();
    expect(latest().layouts.desktop!.width).toBe(800);
    expect(width()).toHaveValue("800");
  });

  it("setzt und entfernt Hintergrundfarbe und -bild", async () => {
    const { latest, pickImage, pick, user } = setup(sampleConfig());
    await user.click(screen.getByTestId("illustration-background-options"));
    await user.click(screen.getByTestId("illustration-background-swatch-e40045"));
    expect(latest().layouts.desktop!.background).toEqual({ color: "#e40045" });
    await user.click(screen.getByRole("button", { name: "Hintergrundbild wählen" }));
    expect(pickImage.mock.calls[0]![0]).toBe("Hintergrundbild");
    pick(0, "https://cdn.example/bg.png");
    expect(latest().layouts.desktop!.background).toEqual({ color: "#e40045", image: "https://cdn.example/bg.png" });
    await user.click(screen.getByRole("button", { name: "Hintergrundbild entfernen" }));
    await user.click(screen.getByTestId("illustration-background-options"));
    await user.click(screen.getByTestId("illustration-background-reset"));
    expect(latest().layouts.desktop!.background).toBeUndefined();
  });

  it("ändert Schriftgrößen je Textformat", async () => {
    const { latest, user } = setup(sampleConfig());
    await user.clear(screen.getByLabelText("Head: Schriftgröße (px)"));
    await user.type(screen.getByLabelText("Head: Schriftgröße (px)"), "28{Enter}");
    expect(latest().textStyles.Head).toMatchObject({ fontSize: 28, lineHeight: 33.09 });
  });

  it("ordnet Bildern ohne Datei eine zu", async () => {
    const config = sampleConfig();
    const { latest, pickImage, pick, user } = setup({
      ...config,
      elements: { ...config.elements, legende: { type: "image", src: "", alt: "Legende" } },
    });
    await user.click(screen.getByRole("button", { name: "Bild „Legende“: Datei wählen" }));
    expect(pickImage.mock.calls[0]![0]).toBe("Bild „Legende“");
    pick(0, "https://cdn.example/legende.png");
    expect(latest().elements.legende).toEqual({ type: "image", src: "https://cdn.example/legende.png", alt: "Legende" });
    expect(screen.queryByRole("button", { name: "Bild „Legende“: Datei wählen" })).not.toBeInTheDocument();
  });

  it("stellt Ersatz, Mobil-Schwelle und Alternativtext ein", async () => {
    const { latest, user } = setup(sampleConfig());
    await user.click(screen.getByRole("radio", { name: "Link „Infografik anzeigen“" }));
    expect(latest().fallback).toBe("link");
    await user.clear(screen.getByLabelText("Mobil-Layout unter (px)"));
    await user.type(screen.getByLabelText("Mobil-Layout unter (px)"), "480{Enter}");
    expect(latest().mobileBelow).toBe(480);
    const alt = screen.getByLabelText("Alternativtext");
    await user.clear(alt);
    await user.type(alt, "Neu");
    expect(latest().altText).toBe("Neu");
  });

  it("zeigt im Mobil-Layout ausgeblendete und neue Basis-Elemente", async () => {
    const withMobile = removeInLayout(createLayoutFrom(sampleConfig(), "mobile"), "mobile", "photo");
    const base = withMobile.layouts.desktop!;
    const config: IllustrationConfig = {
      ...withMobile,
      elements: { ...withMobile.elements, neu: { type: "ellipse", fill: "#FFCD00" } },
      layouts: { ...withMobile.layouts, desktop: { ...base, items: [...base.items, { id: "neu", x: 0, y: 0, w: 10, h: 10, rotation: 0 }] } },
    };
    const { latest, user } = setup(config, "mobile");
    expect(screen.getByText("1 neues Element aus Desktop übernehmen?")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Übernehmen" }));
    expect(latest().layouts.mobile!.items.map((item) => item.id)).toContain("neu");
    await user.click(screen.getByRole("button", { name: "Bild „Zellchemie“: wieder einblenden" }));
    expect(latest().layouts.mobile!.hidden).toEqual([]);
    expect(latest().layouts.mobile!.items.map((item) => item.id)).toContain("photo");
  });

  it("zeigt im Basis-Layout keinen Mobil-Abschnitt", () => {
    setup(sampleConfig());
    expect(screen.queryByText("Auf Mobil ausgeblendet")).not.toBeInTheDocument();
  });
});
