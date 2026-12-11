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
import userEvent from "@testing-library/user-event";
import { MediaApiError, MediaClient, MediaItem } from "@shared/media/media-client";
import { mediaItem, stubMediaClient } from "@shared/media/media-client.testing";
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

const FILE_LABEL = "IDML-Datei und Bilder";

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

/** Lädt hoch wie die Mediathek: der Dateiname wird zur Kennung. */
const uploaded = async (file: File): Promise<MediaItem> =>
  mediaItem(file.name.replace(/\W+/g, "-"), { fileName: file.name });

function setup(
  options: {
    current?: IllustrationConfig;
    bytes?: Uint8Array;
    client?: MediaClient;
    readFile?: (file: File) => Promise<Uint8Array>;
  } = {},
) {
  const onImport = jest.fn<void, [IllustrationConfig]>();
  const onCancel = jest.fn();
  const pick = jest.fn<void, [string, (media: PickedMedia) => void]>();
  const client = options.client ?? stubMediaClient({ uploadMedia: jest.fn(uploaded) });
  render(
    <ImportPanel
      current={options.current ?? emptyConfig()}
      client={client}
      pick={pick}
      onImport={onImport}
      onCancel={onCancel}
      readFile={options.readFile ?? (async () => options.bytes ?? fixtureIdml())}
    />,
  );
  // Auch Dateien außerhalb von `accept` (etwa `.ai`) erreichen das Panel, wie über „Alle Dateien“.
  const user = userEvent.setup({ applyAccept: false });
  const choose = (...names: string[]): Promise<void> =>
    user.upload(screen.getByLabelText(FILE_LABEL), names.map((name) => new File(["x"], name, { type: "image/png" })));
  const upload = async (): Promise<void> => {
    await choose("grafik.idml");
    await screen.findByText("Schriftgrößen fürs Web");
  };
  return {
    onImport,
    onCancel,
    pick,
    user,
    upload,
    choose,
    uploadMedia: client.uploadMedia as jest.Mock,
    imported: () => onImport.mock.calls.at(-1)![0],
  };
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
    await user.upload(screen.getByLabelText(FILE_LABEL), new File(["x"], "kaputt.idml"));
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
    expect(screen.getByLabelText(FILE_LABEL)).toHaveValue("");
  });

  it("lädt passende Bilder zusammen mit der IDML hoch und ordnet sie zu", async () => {
    const { choose, user, uploadMedia, imported } = setup();
    await choose("grafik.idml", "eMob Laden.png", "Anderes.png", "Legende.png");
    expect(await screen.findByText("→ eMob Laden.png")).toBeInTheDocument();
    expect(await screen.findByText("→ Legende.png")).toBeInTheDocument();
    expect(uploadMedia.mock.calls.map(([file]: [File]) => file.name)).toEqual(["eMob Laden.png", "Legende.png"]);
    expect(screen.getByText("„Anderes.png“ passt zu keinem verknüpften Bild.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Importieren" }));
    expect(imported().elements.img).toEqual({
      type: "image",
      src: "https://cdn.example.test/eMob-Laden-png.png?token=1",
      alt: "eMob Laden",
    });
  });

  it("ordnet Bilder, die vor der IDML kommen, nach dem Laden zu", async () => {
    const { choose, uploadMedia } = setup();
    await choose("Legende.png");
    expect(uploadMedia).not.toHaveBeenCalled();
    await choose("grafik.idml");
    expect(await screen.findByText("→ Legende.png")).toBeInTheDocument();
    expect(uploadMedia).toHaveBeenCalledTimes(1);
  });

  it("ersetzt ein zugeordnetes Bild durch ein neu hochgeladenes", async () => {
    const { upload, choose, user, pick, uploadMedia } = setup();
    await upload();
    await user.click(screen.getByRole("button", { name: "Bild für „Legende.png“ wählen" }));
    act(() => pick.mock.calls[0][1](media("alt.png", "https://cdn.example/alt.png")));
    await choose("Legende.png");
    expect(await screen.findByText("→ Legende.png")).toBeInTheDocument();
    expect(screen.queryByText("→ alt.png")).toBeNull();
    expect(uploadMedia).toHaveBeenCalledTimes(1);
  });

  it("bittet bei Illustrator-, EPS- und PDF-Dateien um PNG oder SVG", async () => {
    const { upload, choose, uploadMedia } = setup();
    await upload();
    await choose("eMob Laden.ai");
    expect(
      screen.getByText("Bitte als PNG oder SVG exportieren (z. B. InDesign → Export → HTML liefert passende PNGs)."),
    ).toBeInTheDocument();
    expect(uploadMedia).not.toHaveBeenCalled();
  });

  it("sperrt Importieren, solange Bilder hochgeladen werden", async () => {
    let finish: (item: MediaItem) => void = () => undefined;
    const client = stubMediaClient({ uploadMedia: jest.fn(() => new Promise<MediaItem>((resolve) => (finish = resolve))) });
    const { upload, choose } = setup({ client });
    await upload();
    await choose("Legende.png");
    expect(screen.getByText("wird hochgeladen …")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Importieren" })).toBeDisabled();
    await act(async () => finish(mediaItem("legende", { fileName: "Legende.png" })));
    expect(await screen.findByText("→ Legende.png")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Importieren" })).toBeEnabled();
  });

  it("zeigt einen Fehler beim Hochladen an der Verknüpfung", async () => {
    const client = stubMediaClient({
      uploadMedia: jest.fn(async () => {
        throw new MediaApiError("Die Datei ist zu groß.", 413);
      }),
    });
    const { upload, choose } = setup({ client });
    await upload();
    await choose("Legende.png");
    expect(await screen.findByText("Die Datei ist zu groß.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Importieren" })).toBeEnabled();
  });

  it("nimmt IDML und Bilder per Ablegen vom Rechner", async () => {
    const { uploadMedia } = setup();
    const files = [new File(["x"], "grafik.idml"), new File(["x"], "Legende.png", { type: "image/png" })];
    fireEvent.drop(screen.getByTestId("illustration-import"), { dataTransfer: { types: ["Files"], files } });
    expect(await screen.findByText("→ Legende.png")).toBeInTheDocument();
    await waitFor(() => expect(uploadMedia).toHaveBeenCalledTimes(1));
  });

  it("verhindert für Dateien überall im Import das Öffnen im Browser, nicht nur in der Spalte", () => {
    setup();
    const area = screen.getByTestId("illustration-import");
    expect(area).not.toHaveClass("illustration-import");
    expect(area.querySelector(".illustration-import")).not.toBeNull();
    expect(fireEvent.dragOver(area, { dataTransfer: { types: ["Files"] } })).toBe(false);
    expect(fireEvent.drop(area, { dataTransfer: { types: ["Files"], files: [] } })).toBe(false);
  });

  it("lässt eine Mediathek-Ziehung am äußeren Ablegen vorbei", async () => {
    const { uploadMedia } = setup();
    const area = screen.getByTestId("illustration-import");
    const dataTransfer = { types: ["application/x-man-media"], files: [new File(["x"], "grafik.idml")] };
    expect(fireEvent.dragEnter(area, { dataTransfer })).toBe(true);
    expect(fireEvent.dragOver(area, { dataTransfer })).toBe(true);
    expect(fireEvent.drop(area, { dataTransfer })).toBe(true);
    expect(area).not.toHaveClass("illustration-import-area--over");
    await act(async () => undefined);
    expect(screen.queryByText("Schriftgrößen fürs Web")).toBeNull();
    expect(uploadMedia).not.toHaveBeenCalled();
  });

  it("zeigt gleiche Hinweise nur einmal", async () => {
    const { upload, choose } = setup();
    await upload();
    await choose("Anderes.png", "Anderes.png");
    expect(screen.getAllByText("„Anderes.png“ passt zu keinem verknüpften Bild.")).toHaveLength(1);
  });

  it("lässt Bilder, die während des Ladens einer neuen IDML kommen, auf diese warten", async () => {
    let finish: (bytes: Uint8Array) => void = () => undefined;
    let first = true;
    const readFile = (): Promise<Uint8Array> => {
      if (first) {
        first = false;
        return Promise.resolve(fixtureIdml());
      }
      return new Promise((resolve) => (finish = resolve));
    };
    const { upload, choose, uploadMedia } = setup({ readFile });
    await upload();
    await choose("neu.idml");
    await choose("Legende.png");
    expect(uploadMedia).not.toHaveBeenCalled();
    await act(async () => finish(fixtureIdml()));
    expect(await screen.findByText("→ Legende.png")).toBeInTheDocument();
    expect(uploadMedia).toHaveBeenCalledTimes(1);
  });

  it("weist darauf hin, dass nur die erste IDML importiert wird", async () => {
    const { choose } = setup();
    await choose("a.idml", "b.idml");
    await screen.findByText("Schriftgrößen fürs Web");
    expect(screen.getByText("Nur die erste IDML-Datei („a.idml“) wird importiert.")).toBeInTheDocument();
  });

  it("bricht ab", async () => {
    const { user, onCancel } = setup();
    await user.click(screen.getByRole("button", { name: "Abbrechen" }));
    expect(onCancel).toHaveBeenCalled();
  });
});
