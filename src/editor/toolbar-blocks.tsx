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
 * Bausteine: fertige Infografik-Vorlagen (`block-ops.ts`) im Menü
 * „Bausteine ▾“, je Eintrag mit Vorschau-Kachel und Namen. Ein Klick fügt den
 * Baustein über das Modell ein (`addBlock`, wie Icons und Bilder) – in die
 * Mitte des sichtbaren Bereichs, als eine Gruppe, die danach gewählt ist.
 */

import React, { ReactElement } from "react";
import { ToolMenu, ToolMenuItem } from "@man/config-ui/toolbar/tool-menu";
import { LayoutTemplate } from "lucide-react";

import { BLOCKS, BlockKind, addBlock } from "./block-ops";
import { BlockPreview } from "./block-preview";
import { newElementId } from "./editor-ops";
import { insertCenter, newGroupId, selectWhenInScene } from "./insert-ops";
import { ToolbarGroup } from "./toolbar-group";
import { ToolbarGroupProps } from "./toolbar-state";

export function ToolbarBlocks({ api, config, breakpoint, update }: ToolbarGroupProps): ReactElement {
  const layout = config.layouts[breakpoint];
  const off = api === null || layout === undefined;

  const insert = (kind: BlockKind): void => {
    if (api === null || layout === undefined) return;
    const center = insertCenter(api.getAppState(), layout);
    const groupId = newGroupId();
    const idBase = newElementId();
    // Vor dem `update` anmelden: der Host spielt das Modell gleich danach in die Szene.
    selectWhenInScene(api, { groupId });
    update((current) => addBlock(current, breakpoint, kind, { idBase, groupId, center }));
  };

  return (
    <ToolbarGroup label="Bausteine">
      <ToolMenu
        label="Baustein einfügen"
        text="Bausteine"
        title="Infografik-Baustein einfügen"
        icon={LayoutTemplate}
        disabled={off}
        testId="illustration-blocks"
      >
        {(close) =>
          BLOCKS.map((block) => (
            <ToolMenuItem
              key={block.kind}
              title={block.description}
              onClick={() => {
                insert(block.kind);
                close();
              }}
            >
              <BlockPreview kind={block.kind} />
              {block.label}
            </ToolMenuItem>
          ))
        }
      </ToolMenu>
    </ToolbarGroup>
  );
}
