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
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfigShell } from "@man/config-ui/shell/config-shell";
import { stubMediaClient } from "@shared/media/media-client.testing";

import { fixtureIdml } from "../idml/fixture.testing";
import { emptyConfig } from "../model/config";
import { IllustrationConfig } from "../model/types";
import { IllustrationEditor } from "./illustration-editor";

jest.mock("./excalidraw-host", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return { ExcalidrawCanvas: () => mockReact.createElement("div"), applySceneColor: jest.fn() };
});

function Harness(): React.ReactElement {
  const [value, setValue] = useState<IllustrationConfig>(emptyConfig());
  return (
    <ConfigShell widgetName="Illustration" title="Grafik" dirty={false} onApply={jest.fn()} onDiscard={jest.fn()} onClose={jest.fn()}>
      <IllustrationEditor value={value} onChange={setValue} mediaClient={stubMediaClient()} />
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
