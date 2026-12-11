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
 * Anordnen: Ebenen, Ausrichten, Verteilen, gleiche Größe, Drehen,
 * Duplizieren, Löschen. Die Leiste ändert die Szene (`updateScene`, ein
 * Undo-Schritt wie die CI-Farbleiste); der Host liest sie danach wie jede
 * Nutzeraktion ins Modell zurück. So bleibt Strg+Z auf der Fläche stimmig.
 * Die Rechnung steckt in `arrange-ops.ts`.
 */

import React, { ReactElement } from "react";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { AppState, ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { ToolButton } from "@man/config-ui/toolbar/tool-button";
import { ToolMenu, ToolMenuItem } from "@man/config-ui/toolbar/tool-menu";
import type { IconComponent } from "@man/config-ui/form/segmented";
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalDistributeCenter,
  ArrowDown,
  ArrowUp,
  BringToFront,
  Copy,
  Layers,
  RotateCw,
  SendToBack,
  Trash,
  UnfoldHorizontal,
  UnfoldVertical,
} from "lucide-react";

import {
  AlignEdge,
  ArrangeAvailability,
  ArrangeElement,
  ArrangeOptions,
  Frame,
  LayerMove,
  SelectedIds,
  alignSelection,
  arrangeAvailability,
  canvasFrame,
  deleteSelection,
  distributeSelection,
  duplicateSelection,
  lineBindings,
  matchSizeSelection,
  reorderSelection,
  rotateSelection,
} from "./arrange-ops";
import { newElementId } from "./editor-ops";
import { ToolbarGroup } from "./toolbar-group";
import { ToolbarGroupProps } from "./toolbar-state";

/** Ein Befehl im Aufklappmenü. */
interface MenuCommand {
  label: string;
  icon: IconComponent;
  /** Excalidraws Tastenkürzel auf der Fläche, falls es dasselbe tut. */
  keys?: string;
  /** Ab hier eine neue Abteilung im Menü. */
  section?: boolean;
  enabled: (available: ArrangeAvailability) => boolean;
  run: ArrangeChange;
}

/** Eine Änderung der Szene; dieselbe Szene zurück heißt: nichts zu tun. */
type ArrangeChange = (elements: readonly ArrangeElement[], selected: SelectedIds, context: ArrangeContext) => readonly ArrangeElement[];

interface ArrangeContext {
  frame: Frame | undefined;
  options: ArrangeOptions;
}

const layer =
  (move: LayerMove): ArrangeChange =>
  (elements, selected, { options }) =>
    reorderSelection(elements, selected, move, options);

const align =
  (edge: AlignEdge): ArrangeChange =>
  (elements, selected, { frame, options }) =>
    alignSelection(elements, selected, edge, frame, options);

/**
 * Excalidraws Kürzel für Ebenen hängen an der Taste `[`/`]` und am System
 * (auf dem Mac mit Wahltaste); die Tooltips nennen sie darum nicht.
 */
const LAYER_COMMANDS: readonly MenuCommand[] = [
  { label: "Ganz nach vorn", icon: BringToFront, enabled: (a) => a.front, run: layer("front") },
  { label: "Eine Ebene nach vorn", icon: ArrowUp, enabled: (a) => a.forward, run: layer("forward") },
  { label: "Eine Ebene zurück", icon: ArrowDown, enabled: (a) => a.backward, run: layer("backward") },
  { label: "Ganz nach hinten", icon: SendToBack, enabled: (a) => a.back, run: layer("back") },
];

const ALIGN_COMMANDS: readonly MenuCommand[] = [
  { label: "Links ausrichten", icon: AlignStartVertical, keys: "Strg+Umschalt+←", enabled: (a) => a.align, run: align("left") },
  { label: "Waagerecht mittig ausrichten", icon: AlignCenterVertical, enabled: (a) => a.align, run: align("hcenter") },
  { label: "Rechts ausrichten", icon: AlignEndVertical, keys: "Strg+Umschalt+→", enabled: (a) => a.align, run: align("right") },
  { label: "Oben ausrichten", icon: AlignStartHorizontal, keys: "Strg+Umschalt+↑", enabled: (a) => a.align, run: align("top") },
  { label: "Senkrecht mittig ausrichten", icon: AlignCenterHorizontal, enabled: (a) => a.align, run: align("vcenter") },
  { label: "Unten ausrichten", icon: AlignEndHorizontal, keys: "Strg+Umschalt+↓", enabled: (a) => a.align, run: align("bottom") },
  {
    label: "Waagerecht verteilen",
    icon: AlignHorizontalDistributeCenter,
    keys: "Alt+H",
    section: true,
    enabled: (a) => a.distribute,
    run: (elements, selected, { options }) => distributeSelection(elements, selected, "x", options),
  },
  {
    label: "Senkrecht verteilen",
    icon: AlignVerticalDistributeCenter,
    keys: "Alt+V",
    enabled: (a) => a.distribute,
    run: (elements, selected, { options }) => distributeSelection(elements, selected, "y", options),
  },
  {
    label: "Gleiche Breite",
    icon: UnfoldHorizontal,
    section: true,
    enabled: (a) => a.size,
    run: (elements, selected, { options }) => matchSizeSelection(elements, selected, "width", options),
  },
  {
    label: "Gleiche Höhe",
    icon: UnfoldVertical,
    enabled: (a) => a.size,
    run: (elements, selected, { options }) => matchSizeSelection(elements, selected, "height", options),
  },
];

/** Was die Tooltips der Menüeinträge sagen. */
const ALIGN_HINT: Readonly<Record<string, string>> = {
  "Gleiche Breite": "Gleiche Breite: alle gewählten Formen, Bilder und Texte so breit wie das breiteste",
  "Gleiche Höhe": "Gleiche Höhe: alle gewählten Formen, Bilder und Texte so hoch wie das höchste",
  "Waagerecht verteilen": "Waagerecht verteilen: gleiche Abstände, ab drei Elementen",
  "Senkrecht verteilen": "Senkrecht verteilen: gleiche Abstände, ab drei Elementen",
};

const sceneOf = (api: ExcalidrawImperativeAPI): readonly ArrangeElement[] =>
  api.getSceneElementsIncludingDeleted() as unknown as readonly ArrangeElement[];

/** Spielt die geänderte Szene als einen Undo-Schritt ein; ohne Änderung nichts. */
function commit(api: ExcalidrawImperativeAPI, elements: readonly ArrangeElement[], selection?: Record<string, true>): void {
  api.updateScene({
    elements: elements as unknown as ExcalidrawElement[],
    ...(selection !== undefined ? { appState: { selectedElementIds: selection } as AppState } : {}),
    captureUpdate: "IMMEDIATELY",
  });
}

function MenuEntries({ commands, available, onRun }: MenuEntriesProps): ReactElement {
  return (
    <>
      {commands.map((command) => (
        <React.Fragment key={command.label}>
          {command.section === true && <div role="separator" className="my-1 h-px bg-border" />}
          <ToolMenuItem
            icon={command.icon}
            title={hintOf(command)}
            disabled={!command.enabled(available)}
            onClick={() => onRun(command.run)}
          >
            {command.label}
            {command.keys !== undefined && (
              <span aria-hidden className="ml-auto pl-4 text-xs text-muted-foreground">
                {command.keys}
              </span>
            )}
          </ToolMenuItem>
        </React.Fragment>
      ))}
    </>
  );
}

interface MenuEntriesProps {
  commands: readonly MenuCommand[];
  available: ArrangeAvailability;
  onRun: (change: ArrangeChange) => void;
}

const hintOf = (command: MenuCommand): string => {
  const hint = ALIGN_HINT[command.label] ?? command.label;
  return command.keys === undefined ? hint : `${hint} (${command.keys})`;
};

const NOTHING: ArrangeAvailability = {
  front: false,
  forward: false,
  backward: false,
  back: false,
  align: false,
  distribute: false,
  size: false,
  rotate: false,
  duplicate: false,
  remove: false,
};

const anyOf = (available: ArrangeAvailability, commands: readonly MenuCommand[]): boolean =>
  commands.some((command) => command.enabled(available));

export function ToolbarArrange({ api, state, config, breakpoint }: ToolbarGroupProps): ReactElement {
  const frame = canvasFrame(config, breakpoint);
  const selected: SelectedIds = Object.fromEntries(state.selectedIds.map((id) => [id, true]));
  // Liest die Szene bei jeder Änderung an der Auswahl neu (`state` kommt aus `api.onChange`).
  const available = api === null ? NOTHING : arrangeAvailability(sceneOf(api), selected, frame);
  const context = (): ArrangeContext => ({ frame, options: { bindings: lineBindings(config, breakpoint) } });

  const run = (change: ArrangeChange): void => {
    if (api === null) return;
    const elements = sceneOf(api);
    const next = change(elements, api.getAppState().selectedElementIds, context());
    if (next !== elements) commit(api, next);
  };
  const duplicate = (): void => {
    if (api === null) return;
    const result = duplicateSelection(sceneOf(api), api.getAppState().selectedElementIds, () => newElementId());
    if (result !== null) commit(api, result.elements, result.selectedIds);
  };
  const remove = (): void => {
    if (api === null) return;
    const elements = sceneOf(api);
    const next = deleteSelection(elements, api.getAppState().selectedElementIds);
    if (next !== elements) commit(api, next, {});
  };

  return (
    <ToolbarGroup label="Anordnen">
      <ToolMenu label="Ebene" icon={Layers} title="Ebene: nach vorn oder hinten" disabled={!anyOf(available, LAYER_COMMANDS)}>
        {(close) => (
          <MenuEntries
            commands={LAYER_COMMANDS}
            available={available}
            onRun={(change) => {
              run(change);
              close();
            }}
          />
        )}
      </ToolMenu>
      <ToolMenu
        label="Ausrichten"
        icon={AlignStartVertical}
        title="Ausrichten, verteilen, gleiche Größe"
        disabled={!anyOf(available, ALIGN_COMMANDS)}
      >
        {(close) => (
          <MenuEntries
            commands={ALIGN_COMMANDS}
            available={available}
            onRun={(change) => {
              run(change);
              close();
            }}
          />
        )}
      </ToolMenu>
      <ToolButton
        label="Um 90° drehen"
        title="Um 90° im Uhrzeigersinn drehen; mehrere Elemente gemeinsam um ihre Mitte"
        icon={RotateCw}
        disabled={!available.rotate}
        onClick={() => run((elements, chosen, { options }) => rotateSelection(elements, chosen, options))}
      />
      <ToolButton
        label="Duplizieren"
        title="Duplizieren (Strg+D)"
        icon={Copy}
        disabled={!available.duplicate}
        onClick={duplicate}
      />
      <ToolButton label="Löschen" title="Löschen (Entf)" icon={Trash} disabled={!available.remove} onClick={remove} />
    </ToolbarGroup>
  );
}
