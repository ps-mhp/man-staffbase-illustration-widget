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
 * Die Werkzeugleiste über der Fläche, eine Zeile unter den Reitern
 * Desktop | Mobil: Werkzeuge, Stil, Anordnen, Einfügen, Bausteine und rechts
 * die Ansicht. Jede Gruppe liegt in ihrer eigenen Datei (`toolbar-*.tsx`)
 * und bekommt dieselben `ToolbarGroupProps`.
 */

import React, { ReactElement } from "react";
import { Toolbar } from "@man/config-ui/toolbar/toolbar";

import { ToolbarArrange } from "./toolbar-arrange";
import { ToolbarBlocks } from "./toolbar-blocks";
import { ToolbarInsert } from "./toolbar-insert";
import { ToolbarGroupProps, useCanvasState } from "./toolbar-state";
import { ToolbarStyle } from "./toolbar-style";
import { ToolbarTools, ToolbarView } from "./toolbar-tools";

export type EditorToolbarProps = Omit<ToolbarGroupProps, "state">;

export function EditorToolbar(props: EditorToolbarProps): ReactElement {
  const state = useCanvasState(props.api);
  const group: ToolbarGroupProps = { ...props, state };
  return (
    <Toolbar aria-label="Zeichnen" className="illustration-toolbar">
      <ToolbarTools {...group} />
      <ToolbarStyle {...group} />
      <ToolbarArrange {...group} />
      <ToolbarInsert {...group} />
      <ToolbarBlocks {...group} />
      <ToolbarView {...group} />
    </Toolbar>
  );
}
