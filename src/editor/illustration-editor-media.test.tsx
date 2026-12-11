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

/**
 * Die Mediathek im echten Rahmen: auch auf der Startseite und im Import
 * erscheint sie als angedockte Leiste, nicht als Overlay.
 */

import React, { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfigShell } from "@man/config-ui/shell/config-shell";
import { fakeDataTransfer } from "@man/config-ui/drop/drag-testing";
import { MediaClient } from "@shared/media/media-client";
import { mediaItem, stubMediaClient } from "@shared/media/media-client.testing";

import { fixtureIdml } from "../idml/fixture.testing";
import { emptyConfig } from "../model/config";
import { IllustrationConfig } from "../model/types";
import { IllustrationEditor } from "./illustration-editor";

jest.mock("../import/vector-image", () => ({
  ...jest.requireActual<typeof import("../import/vector-image")>("../import/vector-image"),
  vectorToPng: jest.fn(async (file: File) => new File(["png"], file.name.replace(/\.[^.]+$/, ".png"), { type: "image/png" })),
}));

jest.mock("./excalidraw-host", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return { ExcalidrawCanvas: () => mockReact.createElement("div"), applySceneColor: jest.fn() };
});

function Harness({ client = stubMediaClient() }: { client?: MediaClient }): React.ReactElement {
  const [value, setValue] = useState<IllustrationConfig>(emptyConfig());
  return (
    <ConfigShell widgetName="Illustration" title="Grafik" dirty={false} onApply={jest.fn()} onDiscard={jest.fn()} onClose={jest.fn()}>
      <IllustrationEditor value={value} onChange={setValue} mediaClient={client} />
    </ConfigShell>
  );
}

it("öffnet „Aus Mediathek“ im Import als Leiste im Rahmen", async () => {
  const user = userEvent.setup();
  render(<Harness />);
  await user.click(screen.getByRole("button", { name: "Aus InDesign importieren (.idml)" }));
  await user.upload(screen.getByLabelText("IDML-Datei und Grafiken"), new File([new Uint8Array(fixtureIdml())], "grafik.idml"));
  await user.click(await screen.findByRole("button", { name: "Bild für „Legende.png“ aus der Mediathek wählen" }));
  const panel = screen.getByRole("complementary", { name: "Bild für „Legende.png“" });
  expect(panel.querySelector("[data-layout='panel']")).not.toBeNull();
  expect(screen.queryByRole("dialog", { name: "Staffbase Medien" })).toBeNull();
});

it("wählt eine .ai aus der Mediathek, wandelt sie um und ordnet das PNG zu", async () => {
  const ai = mediaItem("ai1", {
    url: "https://www.mti.man/api/media/secure/external/v2/raw/upload/abc123.ai",
    previewUrl: "https://www.mti.man/api/media/secure/external/v2/raw/upload/abc123.ai",
    fileName: "eMob Laden.ai",
    type: "raw",
  });
  const uploadMedia = jest.fn(async (file: File) => mediaItem("png1", { fileName: file.name }));
  const client = stubMediaClient({ listMedia: jest.fn(async () => ({ items: [ai], total: 1, nextOffset: null })), uploadMedia });
  const fetchMock = jest.fn(async () => ({ ok: true, status: 200, blob: async () => new Blob(["%PDF-1.6"]) }));
  const originalFetch = global.fetch;
  global.fetch = fetchMock as unknown as typeof fetch;
  try {
    const user = userEvent.setup();
    render(<Harness client={client} />);
    await user.click(screen.getByRole("button", { name: "Aus InDesign importieren (.idml)" }));
    await user.upload(screen.getByLabelText("IDML-Datei und Grafiken"), new File([new Uint8Array(fixtureIdml())], "grafik.idml"));
    await user.click(await screen.findByRole("button", { name: "Bild für „eMob Laden.ai“ aus der Mediathek wählen" }));
    const panel = screen.getByRole("complementary", { name: "Bild für „eMob Laden.ai“" });
    await user.click(await within(panel).findByRole("button", { name: "eMob Laden.ai" }));
    expect(await screen.findByText("→ eMob Laden.png")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(ai.url, { credentials: "same-origin" });
    expect(uploadMedia.mock.calls.map(([file]: [File]) => file.name)).toEqual(["eMob Laden.png"]);
    expect(client.ensurePublicImageUrl).toHaveBeenCalledTimes(1);
  } finally {
    global.fetch = originalFetch;
  }
});

it("nimmt eine .ai auch beim Ablegen auf die Liste der Verknüpfungen", async () => {
  const ai = mediaItem("ai1", {
    url: "https://www.mti.man/api/media/secure/external/v2/image/upload/abc123.ai",
    fileName: "eMob Laden.ai",
    type: "image",
  });
  const uploadMedia = jest.fn(async (file: File) => mediaItem("png1", { fileName: file.name }));
  const client = stubMediaClient({ listMedia: jest.fn(async () => ({ items: [ai], total: 1, nextOffset: null })), uploadMedia });
  const fetchMock = jest.fn(async () => ({ ok: true, status: 200, blob: async () => new Blob(["%PDF-1.6"]) }));
  const originalFetch = global.fetch;
  global.fetch = fetchMock as unknown as typeof fetch;
  try {
    const user = userEvent.setup();
    render(<Harness client={client} />);
    await user.click(screen.getByRole("button", { name: "Aus InDesign importieren (.idml)" }));
    await user.upload(screen.getByLabelText("IDML-Datei und Grafiken"), new File([new Uint8Array(fixtureIdml())], "grafik.idml"));
    await user.click(await screen.findByRole("button", { name: "Bild für „Legende.png“ aus der Mediathek wählen" }));
    const panel = screen.getByRole("complementary", { name: "Bild für „Legende.png“" });
    const dataTransfer = fakeDataTransfer();
    fireEvent.dragStart(await within(panel).findByRole("button", { name: "eMob Laden.ai" }), { dataTransfer });
    fireEvent.drop(screen.getByTestId("illustration-import-links"), { dataTransfer });

    expect(await screen.findByText("→ eMob Laden.png")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(ai.url, { credentials: "same-origin" });
  } finally {
    global.fetch = originalFetch;
  }
});
