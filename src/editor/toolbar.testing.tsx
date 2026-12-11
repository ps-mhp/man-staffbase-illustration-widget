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
 * Rendert eine Gruppe der Werkzeugleiste mit einer nachgebauten Fläche
 * (`fakeCanvas`); Konfiguration und `update` verhalten sich wie im Editor.
 */

import React, { ReactElement, useCallback, useState } from "react";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { sampleConfig } from "../model/config.testing";
import { Breakpoint, IllustrationConfig } from "../model/types";
import { ConfigUpdate } from "./editor-ops";
import { ToolbarGroupComponent, useCanvasState } from "./toolbar-state";
import { FakeCanvas } from "./toolbar-state.testing";

export interface ToolbarGroupOptions {
  /** `null`: keine Fläche (etwa Mobil ohne eigenes Layout). */
  canvas?: FakeCanvas | null;
  config?: IllustrationConfig;
  breakpoint?: Breakpoint;
}

export interface ToolbarGroupHarness {
  update: jest.Mock;
  pickImage: jest.Mock;
  insertImage: jest.Mock;
  /** Die Konfiguration nach allen `update`-Aufrufen. */
  config: () => IllustrationConfig;
  user: ReturnType<typeof userEvent.setup>;
}

export function renderToolbarGroup(
  Group: ToolbarGroupComponent,
  { canvas = null, config = sampleConfig(), breakpoint = "desktop" }: ToolbarGroupOptions = {},
): ToolbarGroupHarness {
  const update = jest.fn();
  const pickImage = jest.fn();
  const insertImage = jest.fn();
  let latest = config;
  function Harness(): ReactElement {
    const [value, setValue] = useState(config);
    const api = canvas?.api ?? null;
    const state = useCanvasState(api);
    const change = useCallback<ConfigUpdate>((next) => {
      update(next);
      setValue((current) => {
        latest = next(current);
        return latest;
      });
    }, []);
    return (
      <Group
        api={api}
        state={state}
        config={value}
        breakpoint={breakpoint}
        update={change}
        pickImage={pickImage}
        insertImage={insertImage}
      />
    );
  }
  render(<Harness />);
  return { update, pickImage, insertImage, config: () => latest, user: userEvent.setup() };
}
