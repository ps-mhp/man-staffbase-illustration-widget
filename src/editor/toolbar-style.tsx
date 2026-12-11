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
 * Stil der Auswahl. Vorerst die bisherige CI-Farbleiste (Linie und Text,
 * Füllung); Strichstärke, Strichart, Ecken, Pfeilspitzen und Text folgen.
 */

import React, { ReactElement, useMemo } from "react";

import { ColorBar, usedColors } from "./color-tools";
import { applySceneColor } from "./excalidraw-host";
import { ToolbarGroup } from "./toolbar-group";
import { ToolbarGroupProps } from "./toolbar-state";

export function ToolbarStyle({ api, state, config }: ToolbarGroupProps): ReactElement {
  const recent = useMemo(() => usedColors(config), [config]);
  /** Die Farben zeigt das unterste gewählte Element. */
  const first = state.selected[0];
  return (
    <ToolbarGroup label="Stil">
      <ColorBar
        disabled={api === null || first === undefined}
        stroke={first?.strokeColor}
        fill={first?.backgroundColor}
        recent={recent}
        onApply={(target, color) => {
          if (api !== null) applySceneColor(api, target, color);
        }}
      />
    </ToolbarGroup>
  );
}
