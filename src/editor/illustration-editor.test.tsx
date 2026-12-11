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

import React, { useState } from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfigShellProvider, type ConfigShellState } from "@man/config-ui/shell/shell-context";
import { stubMediaClient } from "@shared/media/media-client.testing";
import { PickedMedia } from "@shared/media/media-picker";
import type { OpenMediaOptions } from "@shared/media/use-media-panel";

import { emptyConfig } from "../model/config";
import { sampleConfig } from "../model/config.testing";
import { IllustrationConfig } from "../model/types";
import { IllustrationEditor } from "./illustration-editor";
import type { FakeCanvas } from "./toolbar-state.testing";

interface MockCanvasProps {
  breakpoint: string;
  onChange: (config: IllustrationConfig) => void;
  onReady?: (api: unknown) => void;
  onForeignImages?: (count: number) => void;
}

const mockCanvas: { props: MockCanvasProps | null; mounts: number; fake: FakeCanvas | null } = {
  props: null,
  mounts: 0,
  fake: null,
};
const mockApplySceneColor = jest.fn();
const mockOpenMedia = jest.fn<void, [OpenMediaOptions]>();

jest.mock("./excalidraw-host", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return {
    ExcalidrawCanvas: (props: MockCanvasProps) => {
      mockCanvas.props = props;
      // Die Fläche meldet ihre API, sobald die Szene geladen ist; jede neue Fläche eine neue.
      mockReact.useEffect(() => {
        mockCanvas.mounts += 1;
        const { fakeCanvas: mockFakeCanvas } =
          jest.requireActual<typeof import("./toolbar-state.testing")>("./toolbar-state.testing");
        mockCanvas.fake = mockFakeCanvas();
        props.onReady?.(mockCanvas.fake.api);
      }, []);
      return mockReact.createElement("div", { "data-testid": "canvas", "data-breakpoint": props.breakpoint });
    },
    applySceneColor: (...args: unknown[]) => mockApplySceneColor(...args),
  };
});

jest.mock("@shared/media/use-media-panel", () => ({
  useMediaPanel: () => ({ openMedia: mockOpenMedia, closeMedia: jest.fn(), docked: false, overlay: null }),
}));

const mockImport: { props: { onImport: (config: IllustrationConfig) => void; onCancel: () => void } | null } = {
  props: null,
};

jest.mock("../import/import-panel", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return {
    ImportPanel: (props: { onImport: (config: IllustrationConfig) => void; onCancel: () => void }) => {
      mockImport.props = props;
      return mockReact.createElement("div", { "data-testid": "import-panel" });
    },
  };
});

jest.mock("../render/illustration", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return { Illustration: () => mockReact.createElement("div", { "data-testid": "illustration-preview" }) };
});

const MEDIA: PickedMedia = {
  id: "m1",
  url: "https://cdn.example/zelle.png",
  fileName: "zelle.png",
  kind: "image",
  width: 400,
  height: 200,
};

function setup(initial: IllustrationConfig) {
  const onChange = jest.fn<void, [IllustrationConfig]>();
  const client = stubMediaClient();
  const shell: ConfigShellState = { view: "editor", setView: () => undefined, preview: true, issuesVisible: false };
  function Harness(): React.ReactElement {
    const [value, setValue] = useState(initial);
    return (
      <ConfigShellProvider value={shell}>
        <IllustrationEditor
          value={value}
          onChange={(next) => {
            onChange(next);
            setValue(next);
          }}
          mediaClient={client}
        />
      </ConfigShellProvider>
    );
  }
  render(<Harness />);
  return { onChange, latest: () => onChange.mock.calls.at(-1)![0], user: userEvent.setup() };
}

beforeEach(() => {
  mockCanvas.props = null;
  mockCanvas.mounts = 0;
  mockCanvas.fake = null;
  mockApplySceneColor.mockReset();
  mockOpenMedia.mockReset();
  mockImport.props = null;
});

describe("IllustrationEditor", () => {
  it("beginnt ohne Grafik mit der Startauswahl und legt eine leere Fläche an", async () => {
    const { latest, user } = setup(emptyConfig());
    expect(screen.queryByTestId("canvas")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Leere Zeichenfläche" }));
    expect(latest().layouts.desktop).toMatchObject({ width: 1000, height: 600, items: [] });
    expect(screen.getByTestId("canvas")).toHaveAttribute("data-breakpoint", "desktop");
  });

  it("zeigt für Mobil ohne Layout die Vorschau und legt auf Wunsch eine eigene Version an", async () => {
    const { latest, user } = setup(sampleConfig());
    expect(screen.getByRole("tab", { name: "Desktop" })).toHaveAttribute("aria-selected", "true");
    await user.click(screen.getByRole("tab", { name: "Mobil" }));
    expect(screen.queryByTestId("canvas")).toBeNull();
    expect(screen.getAllByTestId("illustration-preview").length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "Eigene Mobil-Version erstellen" }));
    expect(latest().layouts.mobile).toEqual({ ...sampleConfig().layouts.desktop, hidden: [] });
    expect(screen.getByTestId("canvas")).toHaveAttribute("data-breakpoint", "mobile");
  });

  it("übernimmt Änderungen der Fläche", () => {
    const { latest } = setup(sampleConfig());
    const changed = { ...sampleConfig(), altText: "neu" };
    act(() => mockCanvas.props!.onChange(changed));
    expect(latest()).toEqual(changed);
  });

  it("fügt ein Bild aus der Mediathek in die Mitte des Layouts ein", async () => {
    const { latest, user } = setup(sampleConfig());
    await user.click(screen.getByRole("button", { name: "Bild einfügen" }));
    expect(mockOpenMedia).toHaveBeenCalledWith(expect.objectContaining({ title: "Bild einfügen" }));
    act(() => mockOpenMedia.mock.calls[0][0].onSelect(MEDIA));
    const items = latest().layouts.desktop!.items;
    const added = items[items.length - 1];
    expect(latest().elements[added.id]).toEqual({ type: "image", src: MEDIA.url, alt: "" });
    expect(added).toMatchObject({ w: 400, h: 200, x: 300, y: 150 });
  });

  it("wählt das eingefügte Bild, sobald es auf der Fläche steht", async () => {
    const { latest, user } = setup(sampleConfig());
    const fake = mockCanvas.fake!;
    act(() => fake.change({ activeTool: { type: "rectangle", locked: false } }));
    await user.click(screen.getByRole("button", { name: "Bild einfügen" }));
    act(() => mockOpenMedia.mock.calls[0][0].onSelect(MEDIA));
    const id = latest().layouts.desktop!.items.at(-1)!.id;
    expect(fake.appState().selectedElementIds).toEqual({});
    // Der Host spielt das neue Bild ein: danach ist es gewählt, mit dem Auswahlwerkzeug.
    const image = { id, type: "image", version: 1, isDeleted: false, locked: false, groupIds: [] };
    act(() => fake.change({}, [image]));
    expect(fake.appState().selectedElementIds).toEqual({ [id]: true });
    expect(fake.appState().activeTool.type).toBe("selection");
    expect(fake.updateScene).toHaveBeenLastCalledWith(expect.objectContaining({ captureUpdate: "NEVER" }));
  });

  it("färbt die Auswahl über die CI-Farbleiste", async () => {
    const { user } = setup(sampleConfig());
    expect(screen.getByTestId("illustration-stroke-options")).toBeDisabled();
    const box = { id: "box", type: "rectangle", version: 1, strokeColor: "#000000", backgroundColor: "#E40045" };
    act(() => mockCanvas.fake!.change({ selectedElementIds: { box: true } }, [box]));
    expect(screen.getByTestId("illustration-stroke-options")).toBeEnabled();
    await user.click(screen.getByTestId("illustration-stroke-options"));
    await user.click(screen.getByTestId("illustration-stroke-swatch-e40045"));
    expect(mockApplySceneColor).toHaveBeenCalledWith(mockCanvas.fake!.api, "stroke", "#e40045");
  });

  it("zeigt die Werkzeugleiste und wählt Werkzeuge auf der Fläche", async () => {
    const { user } = setup(sampleConfig());
    expect(screen.getByRole("toolbar", { name: "Zeichnen" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Rechteck" }));
    expect(mockCanvas.fake!.setActiveTool).toHaveBeenCalledWith({ type: "rectangle" });
    expect(screen.getByRole("button", { name: "Rechteck" })).toHaveAttribute("aria-pressed", "true");
  });

  it("sperrt die Leiste ohne Fläche und nimmt nach dem Reiterwechsel die neue Fläche", async () => {
    const config = { ...sampleConfig(), layouts: { ...sampleConfig().layouts, mobile: sampleConfig().layouts.desktop } };
    const { user } = setup(config);
    const desktop = mockCanvas.fake!;
    await user.click(screen.getByRole("tab", { name: "Mobil" }));
    const mobile = mockCanvas.fake!;
    expect(mobile).not.toBe(desktop);
    expect(desktop.listeners()).toBe(0);
    await user.click(screen.getByRole("button", { name: "Ellipse" }));
    expect(mobile.setActiveTool).toHaveBeenCalledWith({ type: "ellipse" });
    expect(desktop.setActiveTool).not.toHaveBeenCalled();
  });

  it("sperrt die Leiste, solange Mobil die Desktop-Grafik zeigt", async () => {
    const { user } = setup(sampleConfig());
    await user.click(screen.getByRole("tab", { name: "Mobil" }));
    expect(screen.getByRole("button", { name: "Rechteck" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Bild einfügen" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Vergrößern" })).toBeDisabled();
  });

  it("meldet entfernte Bilder ohne Mediathek-Datei", () => {
    setup(sampleConfig());
    act(() => mockCanvas.props!.onForeignImages!(2));
    expect(screen.getByText(/Eingefügte Bilder ohne Mediathek-Datei wurden entfernt/)).toBeInTheDocument();
  });

  it("zeigt die Seitenleiste für den gewählten Reiter", async () => {
    const { user } = setup(sampleConfig());
    expect(screen.getByText("Zeichenfläche Desktop")).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Mobil" }));
    expect(screen.queryByText("Zeichenfläche Desktop")).toBeNull();
  });

  it("öffnet den Import von der Startseite und baut danach die Fläche neu auf", async () => {
    const { latest, user } = setup(emptyConfig());
    await user.click(screen.getByRole("button", { name: "Aus InDesign importieren (.idml)" }));
    expect(screen.getByTestId("import-panel")).toBeInTheDocument();
    act(() => mockImport.props!.onImport(sampleConfig()));
    expect(latest()).toEqual(sampleConfig());
    expect(screen.queryByTestId("import-panel")).toBeNull();
    expect(screen.getByTestId("canvas")).toHaveAttribute("data-breakpoint", "desktop");
  });

  it("baut die Fläche nach einem Import neu auf und bricht ohne Änderung ab", async () => {
    const { onChange, user } = setup(sampleConfig());
    const mounts = mockCanvas.mounts;
    await user.click(screen.getByRole("button", { name: "Aus InDesign importieren (.idml)" }));
    act(() => mockImport.props!.onCancel());
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Aus InDesign importieren (.idml)" }));
    act(() => mockImport.props!.onImport({ ...sampleConfig(), altText: "importiert" }));
    expect(mockCanvas.mounts).toBe(mounts + 2);
  });
});
