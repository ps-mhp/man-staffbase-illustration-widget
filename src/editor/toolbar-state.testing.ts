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
 * Eine nachgebaute Excalidraw-API für Tests der Werkzeugleiste: hält
 * Elemente und Zustand, meldet Änderungen wie Excalidraw über `onChange` und
 * spielt `setActiveTool` und `updateScene` so ein, wie Excalidraw es täte.
 */

import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";

/** Die Felder eines Elements, die Tests brauchen. */
export interface FakeElement {
  id: string;
  type?: string;
  version?: number;
  isDeleted?: boolean;
  strokeColor?: string;
  backgroundColor?: string;
  [field: string]: unknown;
}

/** Der Teil von Excalidraws `AppState`, den die Leiste liest oder setzt. */
export interface FakeAppState {
  activeTool: { type: string; locked: boolean };
  selectedElementIds: Record<string, true>;
  zoom: { value: number };
  scrollX: number;
  scrollY: number;
  width: number;
  height: number;
  gridModeEnabled: boolean;
  objectsSnapModeEnabled: boolean;
  [field: string]: unknown;
}

type Listener = (elements: readonly ExcalidrawElement[], appState: never, files: object) => void;

export interface FakeCanvas {
  api: ExcalidrawImperativeAPI;
  /** Wie eine Änderung auf der Fläche (Tastenkürzel, Klick): setzt und meldet. */
  change: (appState?: Partial<FakeAppState>, elements?: readonly FakeElement[]) => void;
  setActiveTool: jest.Mock;
  updateScene: jest.Mock;
  scrollToContent: jest.Mock;
  /** Angemeldete `onChange`-Rückrufe. */
  listeners: () => number;
  appState: () => FakeAppState;
  elements: () => readonly FakeElement[];
}

const BASE_STATE: FakeAppState = {
  activeTool: { type: "selection", locked: false },
  selectedElementIds: {},
  zoom: { value: 1 },
  scrollX: 0,
  scrollY: 0,
  width: 800,
  height: 600,
  gridModeEnabled: false,
  objectsSnapModeEnabled: false,
};

export function fakeCanvas(elements: readonly FakeElement[] = [], appState: Partial<FakeAppState> = {}): FakeCanvas {
  let state: FakeAppState = { ...BASE_STATE, ...appState };
  let scene: readonly FakeElement[] = elements;
  const subscribers = new Set<Listener>();
  const emit = (): void => {
    for (const listener of [...subscribers]) {
      listener(scene as unknown as ExcalidrawElement[], state as never, {});
    }
  };
  const change = (next: Partial<FakeAppState> = {}, nextElements: readonly FakeElement[] = scene): void => {
    state = { ...state, ...next };
    scene = nextElements;
    emit();
  };
  const setActiveTool = jest.fn((tool: { type: string; locked?: boolean }) =>
    change({
      activeTool: { type: tool.type, locked: tool.locked ?? state.activeTool.locked },
      // Excalidraw hebt die Auswahl auf, sobald ein Zeichenwerkzeug kommt.
      ...(tool.type === "selection" ? {} : { selectedElementIds: {} }),
    }),
  );
  const updateScene = jest.fn((data: { elements?: readonly FakeElement[]; appState?: Partial<FakeAppState> }) =>
    change(data.appState ?? {}, data.elements ?? scene),
  );
  const scrollToContent = jest.fn();
  const api = {
    getAppState: () => state,
    getSceneElements: () => scene.filter((element) => !element.isDeleted),
    getSceneElementsIncludingDeleted: () => scene,
    onChange: (listener: Listener) => {
      subscribers.add(listener);
      return () => subscribers.delete(listener);
    },
    setActiveTool,
    updateScene,
    scrollToContent,
  } as unknown as ExcalidrawImperativeAPI;
  return {
    api,
    change,
    setActiveTool,
    updateScene,
    scrollToContent,
    listeners: () => subscribers.size,
    appState: () => state,
    elements: () => scene,
  };
}
