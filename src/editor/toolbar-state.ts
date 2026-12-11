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
 * Zustand der Fläche für die Werkzeugleiste: aktives Werkzeug, Auswahl,
 * Zoom, Raster. Die Leiste liest ihn über Excalidraws API (`onChange`) und
 * ändert die Fläche über `setActiveTool`/`updateScene` oder das Modell
 * (`update`); Excalidraw selbst bleibt unverändert.
 *
 * `ToolbarGroupProps` bekommt jede Gruppe der Leiste (`toolbar-*.tsx`).
 */

import { ReactElement, useEffect, useState } from "react";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { AppState, ExcalidrawImperativeAPI, ToolType } from "@excalidraw/excalidraw/types";
import { PickedMedia } from "@shared/media/media-picker";

import { Breakpoint, IllustrationConfig } from "../model/types";
import { ConfigUpdate } from "./editor-ops";
import type { PickImage } from "./image-slot";

export interface CanvasState {
  /** Das aktive Werkzeug, auch wenn es per Tastenkürzel gewählt wurde. */
  tool: ToolType | "custom";
  /** „Werkzeug behalten“: nach dem Zeichnen nicht zurück zur Auswahl. */
  toolLocked: boolean;
  /** IDs der gewählten Elemente, sortiert. */
  selectedIds: readonly string[];
  /** Die gewählten Elemente in Ebenenreihenfolge (unterstes zuerst). */
  selected: readonly ExcalidrawElement[];
  /**
   * IDs und Versionen der Auswahl: ändert sich mit jeder Änderung an einem
   * gewählten Element, auch wenn Excalidraw es an Ort und Stelle ändert.
   */
  selectionKey: string;
  /** Zoomfaktor, 1 = 100 %. */
  zoom: number;
  /** Raster sichtbar, Elemente rasten daran ein (Excalidraw `gridModeEnabled`). */
  grid: boolean;
  /** Elemente rasten an anderen Elementen ein (`objectsSnapModeEnabled`). */
  snap: boolean;
}

/** Ohne Fläche: nichts gewählt, alles aus. */
export const IDLE_CANVAS: CanvasState = {
  tool: "selection",
  toolLocked: false,
  selectedIds: [],
  selected: [],
  selectionKey: "",
  zoom: 1,
  grid: false,
  snap: false,
};

/** Was die Leiste aus Excalidraws `AppState` liest. */
export type CanvasAppState = Pick<
  AppState,
  "activeTool" | "selectedElementIds" | "zoom" | "gridModeEnabled" | "objectsSnapModeEnabled"
>;

export function canvasStateOf(elements: readonly ExcalidrawElement[], appState: CanvasAppState): CanvasState {
  const chosen = appState.selectedElementIds;
  const selected = elements.filter((element) => !element.isDeleted && chosen[element.id] === true);
  return {
    tool: appState.activeTool.type,
    toolLocked: appState.activeTool.locked,
    selectedIds: selected.map((element) => element.id).sort(),
    selected,
    selectionKey: selected.map((element) => `${element.id}@${element.version}`).join(","),
    zoom: appState.zoom.value,
    grid: appState.gridModeEnabled,
    snap: appState.objectsSnapModeEnabled,
  };
}

/** Gleich für die Leiste: dann behält der Hook den alten Stand und nichts rendert neu. */
export function sameCanvasState(a: CanvasState, b: CanvasState): boolean {
  return (
    a.tool === b.tool &&
    a.toolLocked === b.toolLocked &&
    a.selectionKey === b.selectionKey &&
    a.zoom === b.zoom &&
    a.grid === b.grid &&
    a.snap === b.snap
  );
}

interface Held {
  api: ExcalidrawImperativeAPI | null;
  state: CanvasState;
}

/**
 * Der Zustand der Fläche `api`, laufend über `api.onChange`. Ohne Fläche
 * (oder bis sie sich meldet) `IDLE_CANVAS`.
 */
export function useCanvasState(api: ExcalidrawImperativeAPI | null): CanvasState {
  const [held, setHeld] = useState<Held>({ api: null, state: IDLE_CANVAS });
  useEffect(() => {
    if (api === null) return undefined;
    const read = (elements: readonly ExcalidrawElement[], appState: CanvasAppState): void =>
      setHeld((current) => {
        const next = canvasStateOf(elements, appState);
        return current.api === api && sameCanvasState(current.state, next) ? current : { api, state: next };
      });
    read(api.getSceneElementsIncludingDeleted(), api.getAppState());
    return api.onChange(read);
  }, [api]);
  return api !== null && held.api === api ? held.state : IDLE_CANVAS;
}

/** Was jede Gruppe der Werkzeugleiste bekommt. */
export interface ToolbarGroupProps {
  /** Die Fläche des Reiters; `null`, solange keine gezeigt wird oder sie noch lädt. */
  api: ExcalidrawImperativeAPI | null;
  /** Zustand der Fläche; `IDLE_CANVAS` ohne Fläche. */
  state: CanvasState;
  config: IllustrationConfig;
  /** Der Layout-Reiter, den die Fläche zeigt. */
  breakpoint: Breakpoint;
  /** Ändert das Modell, immer über den jüngsten Stand. */
  update: ConfigUpdate;
  /** Öffnet die Mediathek für ein Bild (wandelt .ai/.pdf um). */
  pickImage: PickImage;
  /** Legt ein gewähltes Medium als Bild in die Mitte des Layouts. */
  insertImage: (media: PickedMedia) => void;
}

/** Eine Gruppe der Werkzeugleiste (`toolbar-*.tsx`); `null`, wenn sie nichts zeigt. */
export type ToolbarGroupComponent = (props: ToolbarGroupProps) => ReactElement | null;
