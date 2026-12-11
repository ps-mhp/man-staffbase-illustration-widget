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
 * Werkzeuge und Ansicht der Werkzeugleiste. Die Knöpfe stellen Excalidraws
 * Werkzeuge ein (`setActiveTool`) und zeigen das aktive auch dann, wenn es
 * per Tastenkürzel auf der Fläche gewählt wurde. Die Kürzel sind Excalidraws
 * eigene; die Tooltips nennen sie.
 */

import React, { ReactElement } from "react";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { AppState, ExcalidrawImperativeAPI, NormalizedZoomValue, ToolType } from "@excalidraw/excalidraw/types";
import { ToolButton } from "@man/config-ui/toolbar/tool-button";
import type { IconComponent } from "@man/config-ui/form/segmented";
import {
  Circle,
  Diamond,
  Grid3x3,
  Hand,
  ImagePlus,
  Lock,
  LockOpen,
  Magnet,
  Maximize,
  Minus,
  MousePointer2,
  MoveUpRight,
  Square,
  Type,
  Workflow,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import { ConnectElement, connectShapes, connectionPair, connectorStyleOf } from "./connect-ops";
import { ToolbarGroup } from "./toolbar-group";
import { CanvasState, ToolbarGroupProps } from "./toolbar-state";

/** Die Zeichenwerkzeuge, die das Modell abbildet. */
type DrawingTool = Extract<ToolType, "selection" | "hand" | "rectangle" | "ellipse" | "diamond" | "line" | "arrow" | "text">;

interface ToolDefinition {
  type: DrawingTool;
  label: string;
  /** Tooltip ohne Kürzel. */
  hint: string;
  /** Excalidraws Tastenkürzel. */
  key: string;
  icon: IconComponent;
}

const TOOLS: readonly ToolDefinition[] = [
  { type: "selection", label: "Auswahl", hint: "Auswahl: Elemente wählen und verschieben", key: "V", icon: MousePointer2 },
  { type: "hand", label: "Hand", hint: "Hand: Ansicht verschieben", key: "H", icon: Hand },
  { type: "rectangle", label: "Rechteck", hint: "Rechteck zeichnen", key: "R", icon: Square },
  { type: "ellipse", label: "Ellipse", hint: "Ellipse zeichnen", key: "O", icon: Circle },
  { type: "diamond", label: "Raute", hint: "Raute zeichnen", key: "D", icon: Diamond },
  { type: "line", label: "Linie", hint: "Linie zeichnen", key: "L", icon: Minus },
  { type: "arrow", label: "Pfeil", hint: "Pfeil zeichnen", key: "A", icon: MoveUpRight },
  { type: "text", label: "Text", hint: "Text schreiben", key: "T", icon: Type },
];

/** Wie Excalidraw (`ZOOM_STEP`, `MIN_ZOOM`, `MAX_ZOOM`). */
const ZOOM_STEP = 0.1;
const MIN_ZOOM = 0.1;
const MAX_ZOOM = 30;

/** Was `zoomedView` vom Zustand der Fläche braucht. */
export type ViewState = Pick<AppState, "scrollX" | "scrollY" | "width" | "height"> & { zoom: { value: number } };

/** Was `zoomedView` an `updateScene` gibt. */
export type ViewChange = Pick<AppState, "scrollX" | "scrollY" | "zoom">;

/**
 * Zoom um die Mitte der Fläche, wie Excalidraws Zoom-Knöpfe
 * (`getStateForZoom` mit gerundetem und begrenztem Faktor).
 */
export function zoomedView(view: ViewState, zoom: number): ViewChange {
  const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(zoom * 1e6) / 1e6));
  const current = view.zoom.value;
  const centerX = view.width / 2;
  const centerY = view.height / 2;
  return {
    scrollX: view.scrollX - centerX / current + centerX / next,
    scrollY: view.scrollY - centerY / current + centerY / next,
    zoom: { value: next as NormalizedZoomValue },
  };
}

/** Ändert nur die Ansicht, ohne Undo-Schritt. */
function setView(api: ExcalidrawImperativeAPI, appState: Partial<AppState>): void {
  api.updateScene({ appState: appState as AppState, captureUpdate: "EVENTUALLY" });
}

function zoomTo(api: ExcalidrawImperativeAPI, zoom: number): void {
  setView(api, zoomedView(api.getAppState(), zoom));
}

/**
 * „Werkzeug behalten“ wie Excalidraws Schloss (Q): sperrt das aktive
 * Werkzeug; Freigeben führt zurück zur Auswahl.
 */
function toggleToolLock(api: ExcalidrawImperativeAPI, state: CanvasState): void {
  if (state.toolLocked) {
    api.setActiveTool({ type: "selection", locked: false });
    return;
  }
  const type = state.tool === "custom" || state.tool === "image" ? "selection" : state.tool;
  api.setActiveTool({ type, locked: true });
}

/**
 * „Verbinden“: ein angedockter Pfeil von der zuerst gewählten zur zweiten
 * Form (Reihenfolge von Excalidraws `selectedElementIds`, also des
 * Anklickens; bei einer Rahmenauswahl von unten nach oben), im Stil der
 * Vorgaben für Pfeile. Ein Undo-Schritt; danach ist der Pfeil gewählt.
 */
function connectSelection(api: ExcalidrawImperativeAPI): void {
  const elements = api.getSceneElementsIncludingDeleted() as unknown as readonly ConnectElement[];
  const appState = api.getAppState();
  const order = Object.keys(appState.selectedElementIds).filter((id) => appState.selectedElementIds[id] === true);
  const pair = connectionPair(elements, order);
  if (pair === undefined) return;
  const { elements: next, arrowId } = connectShapes(elements, ...pair, connectorStyleOf(appState));
  api.updateScene({
    elements: next as unknown as ExcalidrawElement[],
    appState: { selectedElementIds: { [arrowId]: true }, selectedGroupIds: {} } as unknown as AppState,
    captureUpdate: "IMMEDIATELY",
  });
}

/** Werkzeuge: Auswahl, Hand, Formen, Verbinden, Text, Bild aus der Mediathek, „Werkzeug behalten“. */
export function ToolbarTools({ api, state, pickImage, insertImage }: ToolbarGroupProps): ReactElement {
  const off = api === null;
  const selected = state.selected as unknown as readonly ConnectElement[];
  const connectable = connectionPair(selected, selected.map((element) => element.id)) !== undefined;
  const toolButton = (tool: ToolDefinition): ReactElement => (
    <ToolButton
      key={tool.type}
      label={tool.label}
      title={`${tool.hint} (${tool.key})`}
      icon={tool.icon}
      pressed={state.tool === tool.type}
      disabled={off}
      onClick={() => api?.setActiveTool({ type: tool.type })}
    />
  );
  const arrowIndex = TOOLS.findIndex((tool) => tool.type === "arrow") + 1;
  return (
    <ToolbarGroup label="Werkzeuge">
      {TOOLS.slice(0, arrowIndex).map(toolButton)}
      <ToolButton
        label="Verbinden"
        title="Verbinden: Wählen Sie zwei Formen; der Pfeil führt von der zuerst gewählten zur zweiten"
        icon={Workflow}
        disabled={off || !connectable}
        onClick={() => api !== null && connectSelection(api)}
      />
      {TOOLS.slice(arrowIndex).map(toolButton)}
      <ToolButton
        label="Bild einfügen"
        title="Bild aus der Mediathek einfügen"
        icon={ImagePlus}
        disabled={off}
        onClick={() => pickImage("Bild einfügen", insertImage)}
      />
      <ToolButton
        label="Werkzeug behalten"
        title="Werkzeug behalten: Sie zeichnen mehrere Formen nacheinander, ohne das Werkzeug neu zu wählen (Q)"
        icon={state.toolLocked ? Lock : LockOpen}
        pressed={state.toolLocked}
        disabled={off}
        onClick={() => api !== null && toggleToolLock(api, state)}
      />
    </ToolbarGroup>
  );
}

/** Zoom −, 100 % und + um die Mitte der Fläche. */
function ZoomButtons({ api, state }: Pick<ToolbarGroupProps, "api" | "state">): ReactElement {
  const off = api === null;
  return (
    <>
      <ToolButton
        label="Verkleinern"
        title="Verkleinern (Strg+−)"
        icon={ZoomOut}
        disabled={off || state.zoom <= MIN_ZOOM}
        onClick={() => api !== null && zoomTo(api, state.zoom - ZOOM_STEP)}
      />
      <ToolButton
        label="Zoom auf 100 % zurücksetzen"
        title="Zoom auf 100 % zurücksetzen (Strg+0)"
        className="illustration-toolbar__zoom"
        disabled={off}
        onClick={() => api !== null && zoomTo(api, 1)}
      >
        {`${Math.round(state.zoom * 100)} %`}
      </ToolButton>
      <ToolButton
        label="Vergrößern"
        title="Vergrößern (Strg++)"
        icon={ZoomIn}
        disabled={off || state.zoom >= MAX_ZOOM}
        onClick={() => api !== null && zoomTo(api, state.zoom + ZOOM_STEP)}
      />
    </>
  );
}

/** Ansicht, rechts in der Leiste: Zoom, Einpassen, Raster und Einrasten. */
export function ToolbarView({ api, state }: ToolbarGroupProps): ReactElement {
  const off = api === null;
  return (
    <ToolbarGroup label="Ansicht" end>
      <ZoomButtons api={api} state={state} />
      <ToolButton
        label="Alles einpassen"
        title="Alles einpassen (Umschalt+1)"
        icon={Maximize}
        disabled={off}
        onClick={() => api?.scrollToContent(undefined, { fitToContent: true, animate: true })}
      />
      <ToolButton
        label="Raster"
        title="Raster ein- oder ausblenden; Elemente rasten daran ein (Strg+')"
        icon={Grid3x3}
        pressed={state.grid}
        disabled={off}
        // Wie in Excalidraw schließen sich Raster und Einrasten aus.
        onClick={() => api !== null && setView(api, { gridModeEnabled: !state.grid, objectsSnapModeEnabled: false })}
      />
      <ToolButton
        label="Einrasten"
        title="An anderen Elementen einrasten (Alt+S)"
        icon={Magnet}
        pressed={state.snap}
        disabled={off}
        onClick={() => api !== null && setView(api, { objectsSnapModeEnabled: !state.snap, gridModeEnabled: false })}
      />
    </ToolbarGroup>
  );
}
