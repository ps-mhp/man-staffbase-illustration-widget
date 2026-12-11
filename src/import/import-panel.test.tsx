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
import { stubMediaClient } from "@shared/media/media-client.testing";
import { PickedMedia } from "@shared/media/media-picker";

import { FIXTURE_SPREAD_PATH, fixtureFiles, fixtureIdml, geometry, zipIdml } from "../idml/fixture.testing";
import { emptyConfig } from "../model/config";
import { sampleConfig } from "../model/config.testing";
import { IllustrationConfig } from "../model/types";
import { ImportPanel } from "./import-panel";

const mockDrop: { onPick: ((media: PickedMedia) => void) | null } = { onPick: null };

jest.mock("@shared/media/use-media-drop", () => ({
  useMediaDrop: (options: { onPick: (media: PickedMedia) => void }) => {
    mockDrop.onPick = options.onPick;
    return { dropProps: {}, isOver: false, canDrop: false, announcement: "", busy: false, error: null };
  },
}));

/** Lässt `importIdml` mit Optionen (Fläche wählen, Importieren) werfen; das Lesen der Vorschau bleibt echt. */
const mockImportFailure: { error: Error | null } = { error: null };

jest.mock("../idml/import", () => {
  const actual = jest.requireActual<typeof import("../idml/import")>("../idml/import");
  return {
    ...actual,
    importIdml: (...args: Parameters<typeof actual.importIdml>) => {
      if (mockImportFailure.error !== null && args[1] !== undefined) throw mockImportFailure.error;
      return actual.importIdml(...args);
    },
  };
});

const media = (fileName: string, url: string): PickedMedia => ({ id: fileName, url, fileName, kind: "image" });

/** Zwei mögliche Zeichenflächen auf demselben Druckbogen: `canvas` (1000 × 500) und `inner` (400 × 200). */
function twoCanvases(): Uint8Array {
  const files = fixtureFiles();
  files[FIXTURE_SPREAD_PATH] = files[FIXTURE_SPREAD_PATH]!.replace(
    "</Spread>",
    `<Rectangle Self="inner" ItemLayer="L1" FillColor="Color/Paper" StrokeColor="Swatch/None" ItemTransform="1 0 0 1 -400 -200">${geometry([[0, 0], [0, 200], [400, 200], [400, 0]])}</Rectangle></Spread>`,
  );
  return zipIdml(files);
}

function setup(options: { current?: IllustrationConfig; bytes?: Uint8Array } = {}) {
  const onImport = jest.fn<void, [IllustrationConfig]>();
  const onCancel = jest.fn();
  const pick = jest.fn<void, [string, (media: PickedMedia) => void]>();
  render(
    <ImportPanel
      current={options.current ?? emptyConfig()}
      client={stubMediaClient()}
      pick={pick}
      onImport={onImport}
      onCancel={onCancel}
      readFile={async () => options.bytes ?? fixtureIdml()}
    />,
  );
  const user = userEvent.setup();
  const upload = async (): Promise<void> => {
    await user.upload(screen.getByLabelText("IDML-Datei"), new File(["idml"], "grafik.idml"));
    await screen.findByText("Schriftgrößen fürs Web");
  };
  return { onImport, onCancel, pick, user, upload, imported: () => onImport.mock.calls.at(-1)![0] };
}

beforeEach(() => {
  mockDrop.onPick = null;
  mockImportFailure.error = null;
});

describe("ImportPanel", () => {
  it("zeigt Webgrößen, verknüpfte Bilder und Warnungen der Datei", async () => {
    const { upload } = setup();
    await upload();
    expect(screen.getByLabelText("Head: Webgröße (px)")).toHaveValue("22");
    expect(screen.getByLabelText("Text: Webgröße (px)")).toHaveValue("9");
    expect(screen.getByText("eMob Laden.ai")).toBeInTheDocument();
    expect(screen.getByText("Als SVG oder PNG exportieren")).toBeInTheDocument();
    expect(screen.getByText("1 Polygon wurde als Rechteck vereinfacht.")).toBeInTheDocument();
    expect(screen.queryByLabelText("Zeichenfläche")).toBeNull();
  });

  it("importiert mit den eingestellten Webgrößen und gewählten Bildern", async () => {
    const { upload, user, pick, imported } = setup();
    await upload();
    await user.clear(screen.getByLabelText("Text: Webgröße (px)"));
    await user.type(screen.getByLabelText("Text: Webgröße (px)"), "14");
    await user.click(screen.getByRole("button", { name: "Bild für „Legende.png“ wählen" }));
    expect(pick).toHaveBeenCalledWith("Bild für „Legende.png“", expect.any(Function));
    act(() => pick.mock.calls[0][1](media("legende-web.png", "https://cdn.example/legende.png")));
    expect(screen.getByText("→ legende-web.png")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Importieren" }));
    expect(imported().elements.crop).toEqual({ type: "image", src: "https://cdn.example/legende.png", alt: "Legende" });
    expect(imported().textStyles.Text).toMatchObject({ fontSize: 14, lineHeight: 18.67 });
    expect(imported().textStyles.Head?.fontSize).toBe(22);
  });

  it("ordnet ein abgelegtes Bild über den Dateinamen zu", async () => {
    const { upload, user, imported } = setup();
    await upload();
    act(() => mockDrop.onPick!(media("eMob Laden.svg", "https://cdn.example/emob.svg")));
    expect(screen.getByText("→ eMob Laden.svg")).toBeInTheDocument();
    expect(screen.queryByText("Als SVG oder PNG exportieren")).toBeNull();
    act(() => mockDrop.onPick!(media("Anderes.png", "https://cdn.example/anderes.png")));
    expect(screen.getByText("„Anderes.png“ passt zu keinem verknüpften Bild.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Importieren" }));
    expect(imported().elements.img).toEqual({ type: "image", src: "https://cdn.example/emob.svg", alt: "eMob Laden" });
  });

  it("lässt bei mehreren Kandidaten die Zeichenfläche wählen", async () => {
    const { upload, user, imported } = setup({ bytes: twoCanvases() });
    await upload();
    const select = screen.getByLabelText("Zeichenfläche");
    expect(Array.from(select.querySelectorAll("option")).map((option) => option.textContent)).toEqual([
      "Fläche 1 (größte)",
      "Fläche 2",
    ]);
    await user.selectOptions(select, "inner");
    await user.click(screen.getByRole("button", { name: "Importieren" }));
    expect(imported().layouts.desktop).toMatchObject({ width: 400, height: 200 });
  });

  it("fragt vor dem Ersetzen einer vorhandenen Grafik nach", async () => {
    const { upload, user, onImport, imported } = setup({ current: sampleConfig() });
    await upload();
    await user.click(screen.getByRole("button", { name: "Importieren" }));
    expect(onImport).not.toHaveBeenCalled();
    expect(screen.getByText(/werden ersetzt/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Ersetzen" }));
    expect(imported().altText).toBe("Aufbau einer Batterie");
    expect(imported().layouts.desktop).toMatchObject({ width: 1000, height: 500 });
  });

  it("meldet eine Datei, die keine IDML ist", async () => {
    const { user } = setup({ bytes: new Uint8Array([1, 2, 3]) });
    await user.upload(screen.getByLabelText("IDML-Datei"), new File(["x"], "kaputt.idml"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Die Datei ist kein IDML-Paket (ZIP nicht lesbar).");
    expect(screen.getByRole("button", { name: "Importieren" })).toBeDisabled();
  });

  it("meldet einen Fehler beim Importieren, statt still nichts zu tun", async () => {
    const { upload, user, onImport } = setup();
    await upload();
    mockImportFailure.error = new Error("kaputt");
    await user.click(screen.getByRole("button", { name: "Importieren" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Die Datei ließ sich nicht lesen.");
    expect(onImport).not.toHaveBeenCalled();
  });

  it("meldet einen Fehler beim Wechsel der Zeichenfläche", async () => {
    const { upload, user } = setup({ bytes: twoCanvases() });
    await upload();
    mockImportFailure.error = new Error("kaputt");
    await user.selectOptions(screen.getByLabelText("Zeichenfläche"), "inner");
    expect(screen.getByRole("alert")).toHaveTextContent("Die Datei ließ sich nicht lesen.");
  });

  it("liest dieselbe Datei beim erneuten Wählen noch einmal", async () => {
    const { upload } = setup();
    await upload();
    expect(screen.getByLabelText("IDML-Datei")).toHaveValue("");
  });

  it("bricht ab", async () => {
    const { user, onCancel } = setup();
    await user.click(screen.getByRole("button", { name: "Abbrechen" }));
    expect(onCancel).toHaveBeenCalled();
  });
});
