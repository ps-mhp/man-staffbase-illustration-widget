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
 * Einfügen: Icon aus der Icon-Bibliothek, Gruppieren / Gruppe lösen und
 * Sperren. Gruppen und Sperre gehen wie Excalidraws Kürzel über die Fläche
 * (`insert-ops.ts`, ein Undo-Schritt); der Host liest sie ins Modell. Icons
 * gehen über das Modell (`addIcon`) und nehmen ihre Zeichnung mit; danach ist
 * das neue Icon gewählt. Ist genau ein Icon gewählt, ersetzt die Wahl im Icon
 * Explorer dieses Icon (`replaceIcon`), etwa das Icon der Icon-Kachel.
 */

import React, { CSSProperties, ReactElement, useEffect, useState } from "react";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { AppState, ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { Button } from "@man/config-ui/primitives/button";
import { ToolButton } from "@man/config-ui/toolbar/tool-button";
import { ToolMenu } from "@man/config-ui/toolbar/tool-menu";
import { IconExplorer } from "@shared/icons/icon-explorer";
import { rememberIcon } from "@shared/icons/recent-icons";
import { Group, LockKeyhole, LockKeyholeOpen, Plus, Replace, Shapes, Ungroup } from "lucide-react";

import { IconContent } from "../model/types";
import { addIcon, newElementId } from "./editor-ops";
import { iconContentFor } from "./icon-drawing";
import {
  GroupableElement,
  LockState,
  SelectedIds,
  groupStateOf,
  groupedScene,
  iconColorOf,
  insertCenter,
  lockStateOf,
  lockedScene,
  newGroupId,
  replaceIcon,
  replaceableIcon,
  selectWhenInScene,
  ungroupedScene,
  unlockAllScene,
  userLockedCount,
} from "./insert-ops";
import { ToolbarGroup } from "./toolbar-group";
import { ToolbarGroupProps } from "./toolbar-state";

/** Was die Gruppe außer `CanvasState` von der Fläche braucht. */
interface SceneExtras {
  /** Excalidraws gewählte Gruppen. */
  selectedGroupIds: SelectedIds;
  /** Vom Nutzer gesperrte Elemente; sie lassen sich auf der Fläche nicht mehr anklicken. */
  userLocked: number;
  key: string;
}

const NO_EXTRAS: SceneExtras = { selectedGroupIds: {}, userLocked: 0, key: "" };

const asGroupable = (elements: readonly ExcalidrawElement[]): readonly GroupableElement[] =>
  elements as unknown as readonly GroupableElement[];

function extrasOf(elements: readonly ExcalidrawElement[], appState: Pick<AppState, "selectedGroupIds">): SceneExtras {
  const groups = appState.selectedGroupIds ?? {};
  const chosen = Object.keys(groups).filter((groupId) => groups[groupId] === true).sort();
  const userLocked = userLockedCount(asGroupable(elements));
  return {
    selectedGroupIds: Object.fromEntries(chosen.map((groupId) => [groupId, true])),
    userLocked,
    key: `${chosen.join(",")}|${userLocked}`,
  };
}

/** Gewählte Gruppen und Gesperrtes, laufend über `api.onChange` wie `useCanvasState`. */
function useSceneExtras(api: ExcalidrawImperativeAPI | null): SceneExtras {
  const [held, setHeld] = useState<{ api: ExcalidrawImperativeAPI | null; extras: SceneExtras }>({
    api: null,
    extras: NO_EXTRAS,
  });
  useEffect(() => {
    if (api === null) return undefined;
    const read = (elements: readonly ExcalidrawElement[], appState: Pick<AppState, "selectedGroupIds">): void =>
      setHeld((current) => {
        const next = extrasOf(elements, appState);
        return current.api === api && current.extras.key === next.key ? current : { api, extras: next };
      });
    read(api.getSceneElementsIncludingDeleted(), api.getAppState());
    return api.onChange(read);
  }, [api]);
  return api !== null && held.api === api ? held.extras : NO_EXTRAS;
}

/** Spielt geänderte Elemente als ein Undo-Schritt ein, wie Excalidraws Aktionen. */
function applyScene(
  api: ExcalidrawImperativeAPI,
  elements: readonly GroupableElement[],
  appState?: Partial<Pick<AppState, "selectedGroupIds" | "selectedElementIds">>,
): void {
  api.updateScene({
    elements: elements as unknown as ExcalidrawElement[],
    ...(appState === undefined ? {} : { appState: appState as AppState }),
    captureUpdate: "IMMEDIATELY",
  });
}

const sceneOf = (api: ExcalidrawImperativeAPI): readonly GroupableElement[] =>
  asGroupable(api.getSceneElementsIncludingDeleted());

function group(api: ExcalidrawImperativeAPI): void {
  const appState = api.getAppState();
  const result = groupedScene(sceneOf(api), appState.selectedElementIds, newGroupId(), appState.editingGroupId);
  if (result !== null) applyScene(api, result.elements, { selectedGroupIds: result.selectedGroupIds });
}

function ungroup(api: ExcalidrawImperativeAPI): void {
  const appState = api.getAppState();
  const result = ungroupedScene(sceneOf(api), appState.selectedElementIds, appState.selectedGroupIds ?? {});
  if (result !== null) applyScene(api, result.elements, { selectedGroupIds: result.selectedGroupIds });
}

/** Breite und Höhe des Icon Explorers im Aufklappfenster; „Einfügen“ klebt unten. */
const PICKER_STYLE: CSSProperties = { width: 360, maxHeight: "min(480px, 70vh)", overflowY: "auto" };

interface IconPickerProps {
  onPick: (id: string) => void;
  /** Ersetzen statt Einfügen: Knopf und Hinweis sagen es, das bisherige Icon ist vorgewählt. */
  replacing?: string;
}

/** Der Icon Explorer im Aufklappfenster: Klick wählt, Doppelklick oder der Knopf fügt ein bzw. ersetzt. */
function IconPicker({ onPick, replacing }: IconPickerProps): ReactElement {
  const [selected, setSelected] = useState<string | undefined>(replacing);
  const ActionIcon = replacing === undefined ? Plus : Replace;
  return (
    <div style={PICKER_STYLE} data-testid="illustration-icon-picker">
      <IconExplorer
        selected={selected}
        onSelect={setSelected}
        onActivate={onPick}
        hint={replacing === undefined ? "Klick wählt · Doppelklick fügt ein" : "Klick wählt · Doppelklick ersetzt"}
        bottom={
          <Button size="sm" className="w-full" disabled={selected === undefined} onClick={() => selected !== undefined && onPick(selected)}>
            <ActionIcon aria-hidden />
            {replacing === undefined ? "Einfügen" : "Ersetzen"}
          </Button>
        }
      />
    </div>
  );
}

interface IconActions {
  /** Neues Icon in der Mitte des sichtbaren Bereichs (sonst des Layouts), in der zuletzt gewählten Linienfarbe. */
  insertIcon: (iconId: string) => void;
  /** Ersetzt das gewählte Icon; Farbe, Mitte, Höhe, Gruppen, Ebene und Sperre bleiben (`replaceIcon`). */
  swapIcon: (iconId: string) => void;
}

function iconActions(
  { api, config, breakpoint, update }: Pick<ToolbarGroupProps, "api" | "config" | "breakpoint" | "update">,
  target: string | undefined,
  current: IconContent | undefined,
): IconActions {
  const insertIcon = (iconId: string): void => {
    const layout = config.layouts[breakpoint];
    if (api === null || layout === undefined) return;
    const appState = api.getAppState();
    const content = iconContentFor(iconId, iconColorOf(appState.currentItemStrokeColor));
    if (content === null) return;
    rememberIcon(iconId);
    const id = newElementId();
    const center = insertCenter(appState, layout);
    // Vor dem `update` anmelden: der Host spielt das Modell gleich danach in die Szene.
    selectWhenInScene(api, { id });
    update((latest) => addIcon(latest, breakpoint, content, id, center));
  };
  const swapIcon = (iconId: string): void => {
    if (target === undefined || current === undefined) return;
    const content = iconContentFor(iconId, current.color);
    if (content === null) return;
    rememberIcon(iconId);
    update((latest) => replaceIcon(latest, target, content));
  };
  return { insertIcon, swapIcon };
}

interface IconMenuProps {
  disabled: boolean;
  /** Das gewählte Icon, das die Wahl ersetzt; sonst fügt sie ein neues ein. */
  current: IconContent | undefined;
  actions: IconActions;
}

function IconMenu({ disabled, current, actions }: IconMenuProps): ReactElement {
  return (
    <ToolMenu
      label={current === undefined ? "Icon einfügen" : "Icon ersetzen"}
      title={
        current === undefined
          ? "Icon aus der Icon-Bibliothek einfügen"
          : "Icon ersetzen: das gewählte Icon durch ein anderes aus der Icon-Bibliothek"
      }
      icon={current === undefined ? Shapes : Replace}
      disabled={disabled}
      testId="illustration-icon-insert"
    >
      {(close) => (
        <IconPicker
          replacing={current?.icon}
          onPick={(id) => {
            if (current === undefined) actions.insertIcon(id);
            else actions.swapIcon(id);
            close();
          }}
        />
      )}
    </ToolMenu>
  );
}

interface LockButtonsProps {
  api: ExcalidrawImperativeAPI | null;
  lock: LockState;
  userLocked: number;
}

/** Sperren der Auswahl und „Alle entsperren“, je ein Undo-Schritt. */
function LockButtons({ api, lock, userLocked }: LockButtonsProps): ReactElement {
  const off = api === null;
  const toggleLock = (): void => {
    if (api === null) return;
    applyScene(api, lockedScene(sceneOf(api), api.getAppState().selectedElementIds, !lock.locked));
  };
  const unlockAll = (): void => {
    if (api === null) return;
    const result = unlockAllScene(sceneOf(api));
    applyScene(api, result.elements, { selectedElementIds: result.selectedElementIds });
  };
  return (
    <>
      <ToolButton
        label="Sperren"
        title={
          lock.locked
            ? "Gesperrt: zum Entsperren klicken (Strg+Umschalt+L)"
            : "Sperren: Elemente lassen sich nicht mehr wählen und verschieben (Strg+Umschalt+L)"
        }
        icon={lock.locked ? LockKeyhole : LockKeyholeOpen}
        pressed={lock.locked}
        disabled={off || !lock.available}
        onClick={toggleLock}
      />
      <ToolButton
        label="Alle entsperren"
        title="Alle gesperrten Elemente entsperren und wählen"
        icon={LockKeyholeOpen}
        disabled={off || lock.available || userLocked === 0}
        onClick={unlockAll}
      />
    </>
  );
}

export function ToolbarInsert(props: ToolbarGroupProps): ReactElement {
  const { api, state, config } = props;
  const extras = useSceneExtras(api);
  const off = api === null;
  const selected = asGroupable(state.selected);
  const groups = groupStateOf(selected, extras.selectedGroupIds);
  /** Genau ein gewähltes Icon: die Wahl im Icon Explorer ersetzt es. */
  const target = replaceableIcon(config, state.selectedIds);
  const targetContent = target === undefined ? undefined : config.elements[target];
  const current = targetContent?.type === "icon" ? targetContent : undefined;

  return (
    <ToolbarGroup label="Einfügen">
      <IconMenu disabled={off} current={current} actions={iconActions(props, target, current)} />
      <ToolButton
        label="Gruppieren"
        title="Gruppieren (Strg+G)"
        icon={Group}
        pressed={groups.grouped}
        disabled={off || !groups.canGroup}
        onClick={() => api !== null && group(api)}
      />
      <ToolButton
        label="Gruppe lösen"
        title="Gruppe lösen (Strg+Umschalt+G)"
        icon={Ungroup}
        disabled={off || !groups.canUngroup}
        onClick={() => api !== null && ungroup(api)}
      />
      <LockButtons api={api} lock={lockStateOf(selected)} userLocked={extras.userLocked} />
    </ToolbarGroup>
  );
}
