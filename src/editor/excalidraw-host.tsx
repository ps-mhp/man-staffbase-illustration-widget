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
 * Bindet Excalidraw an das Modell. Excalidraw zeigt genau ein Layout; nach
 * jeder Nutzeraktion liest `modelFromScene` die Szene zurück, Änderungen von
 * außen spielt `updateScene` ohne Undo-Eintrag ein.
 */

import React, { ReactElement, useCallback, useLayoutEffect, useRef, useState } from "react";
import {
  CaptureUpdateAction,
  Excalidraw,
  FONT_FAMILY,
  getSceneVersion,
  newElementWith,
  restoreElements,
} from "@excalidraw/excalidraw";
import excalidrawCss from "@excalidraw/excalidraw/index.css";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { AppState, BinaryFileData, ExcalidrawImperativeAPI, ExcalidrawProps } from "@excalidraw/excalidraw/types";

import { Breakpoint, IllustrationConfig } from "../model/types";
import { ColorTarget, ColorableElement, colorUpdates } from "./editor-ops";
import { SceneInput, collectSources, foreignImageIds, modelFromScene, sameConfig, stable } from "./model-from-scene";
import { Scene, filesFor, sceneFromModel } from "./scene-from-model";

export interface ExcalidrawCanvasProps {
  config: IllustrationConfig;
  breakpoint: Breakpoint;
  onChange: (config: IllustrationConfig) => void;
  onApi?: (api: ExcalidrawImperativeAPI) => void;
  onSelectionChange?: (ids: string[]) => void;
  /** Eingefügte Bilder ohne Medien-URL wurden entfernt. */
  onForeignImages?: (count: number) => void;
}

/** Elementarten, die das Modell abbildet; alles andere entfernt der Host. */
const SUPPORTED_TYPES = new Set(["text", "rectangle", "ellipse", "diamond", "line", "arrow", "image"]);

const UI_OPTIONS: ExcalidrawProps["UIOptions"] = {
  tools: { image: false },
  canvasActions: {
    export: false,
    loadScene: false,
    saveToActiveFile: false,
    saveAsImage: false,
    toggleTheme: null,
    clearCanvas: false,
    changeViewBackgroundColor: false,
  },
};

const INITIAL_APP_STATE: Partial<AppState> = {
  currentItemRoughness: 0,
  currentItemFontFamily: FONT_FAMILY.Helvetica,
  currentItemStrokeColor: "#000000",
  viewBackgroundColor: "#F1F5F9",
};

/** FNV-1a über den Inhalt ohne Versionsfelder; 31 Bit wie Excalidraws `randomInteger`, nie 0. */
function contentNonce(element: ExcalidrawElement): number {
  const text = stable({ ...element, version: 0, versionNonce: 0, updated: 0 });
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 1 || 1;
}

/**
 * Excalidraws Store übernimmt ein Element nur bei neuer `versionNonce` in
 * seinen Undo-Stand; `restoreElements` setzt sie auf 0. Die Nonce nach Inhalt
 * lässt unveränderte Elemente unverändert.
 */
const sceneElements = (scene: Scene): ExcalidrawElement[] =>
  restoreElements(scene.elements as unknown as ExcalidrawElement[], null, {
    refreshDimensions: true,
    repairBindings: true,
  }).map((element) => ({ ...element, versionNonce: contentNonce(element) }));

/** Die URL steht als dataURL; Excalidraw setzt sie nur als `img.src`. */
const sceneFiles = (scene: Scene): BinaryFileData[] => filesFor(scene.images) as unknown as BinaryFileData[];

const asInput = (elements: readonly ExcalidrawElement[]): SceneInput[] => elements as unknown as SceneInput[];

const isWrongFont = (element: ExcalidrawElement): boolean =>
  element.type === "text" && !element.isDeleted && element.fontFamily !== FONT_FAMILY.Helvetica;

/** Text an Linien und Pfeilen kennt das Modell nicht; er wird zu freiem Text. */
function linearLabels(elements: readonly ExcalidrawElement[]): Map<string, string> {
  const linear = new Set(
    elements
      .filter((element) => !element.isDeleted && (element.type === "arrow" || element.type === "line"))
      .map((element) => element.id),
  );
  const labels = new Map<string, string>();
  for (const element of elements) {
    if (element.type === "text" && !element.isDeleted && element.containerId !== null && linear.has(element.containerId)) {
      labels.set(element.id, element.containerId);
    }
  }
  return labels;
}

/** Entfernt `drop`, löst Text von Linien, stellt Text auf Helvetica; `null`, wenn nichts zu tun ist. */
function repaired(elements: readonly ExcalidrawElement[], drop: ReadonlySet<string>): ExcalidrawElement[] | null {
  const labels = linearLabels(elements);
  const unbound = new Set(labels.keys());
  const containers = new Set(labels.values());
  let dirty = false;
  const next = elements.map((element): ExcalidrawElement => {
    if (drop.has(element.id)) {
      dirty = true;
      return newElementWith(element, { isDeleted: true });
    }
    if (element.type === "text" && (unbound.has(element.id) || isWrongFont(element))) {
      dirty = true;
      return newElementWith(element, {
        ...(unbound.has(element.id) ? { containerId: null } : {}),
        fontFamily: FONT_FAMILY.Helvetica,
      });
    }
    if (containers.has(element.id)) {
      dirty = true;
      return newElementWith(element, {
        boundElements: (element.boundElements ?? []).filter((bound) => !unbound.has(bound.id)),
      });
    }
    return element;
  });
  return dirty ? next : null;
}

export function ExcalidrawCanvas({
  config,
  breakpoint,
  onChange,
  onApi,
  onSelectionChange,
  onForeignImages,
}: ExcalidrawCanvasProps): ReactElement {
  const callbacks = useRef({ onChange, onApi, onSelectionChange, onForeignImages });
  const apiRef = useRef<ExcalidrawImperativeAPI | null>(null);
  /**
   * Excalidraw lädt `initialData` erst nach dem Mount (asynchron) und
   * überschreibt dabei die Szene; das erste `onChange` kommt danach.
   */
  const loaded = useRef(false);
  const [, setLoaded] = useState(false);
  /** Das Modell, das die Szene gerade zeigt. */
  const shown = useRef(config);
  /** `shown`, wie `modelFromScene` es aus der Szene liest. */
  const normalized = useRef(config);
  const version = useRef(0);
  /** `sceneFromModel` des zuletzt eingespielten oder vom Nutzer erzeugten Modells, als `stable`. */
  const sceneKey = useRef("");
  const touched = useRef(false);
  const selection = useRef("");
  /** Alle in dieser Sitzung gesehenen Medien-URLs. */
  const knownSrcs = useRef<Set<string>>(new Set());

  useLayoutEffect(() => {
    callbacks.current = { onChange, onApi, onSelectionChange, onForeignImages };
  });

  const [initialData] = useState(() => {
    collectSources(config, knownSrcs.current);
    const scene = sceneFromModel(config, breakpoint);
    const elements = sceneElements(scene);
    sceneKey.current = stable(scene);
    normalized.current = modelFromScene(config, breakpoint, asInput(elements), knownSrcs.current);
    version.current = getSceneVersion(elements);
    return {
      elements,
      files: Object.fromEntries(sceneFiles(scene).map((file) => [file.id, file])),
      appState: INITIAL_APP_STATE,
      scrollToContent: true,
    };
  });

  const push = useCallback(
    (api: ExcalidrawImperativeAPI, next: IllustrationConfig) => {
      const scene = sceneFromModel(next, breakpoint);
      const key = stable(scene);
      const elements = sceneElements(scene);
      // Etwa Alternativtext, Darstellung oder Mobil-Schwelle: die Szene bleibt, wie sie ist.
      if (key !== sceneKey.current) {
        api.addFiles(sceneFiles(scene));
        api.updateScene({ elements, captureUpdate: CaptureUpdateAction.NEVER });
        version.current = getSceneVersion(elements);
        sceneKey.current = key;
      }
      shown.current = next;
      normalized.current = modelFromScene(next, breakpoint, asInput(elements), knownSrcs.current);
    },
    [breakpoint],
  );

  useLayoutEffect(() => {
    collectSources(config, knownSrcs.current);
    const api = apiRef.current;
    if (api !== null && loaded.current && config !== shown.current) push(api, config);
  });

  /** Läuft im Konstruktor von Excalidraw, also beim Rendern: nur merken, nichts einspielen. */
  const handleApi = useCallback((api: ExcalidrawImperativeAPI) => {
    apiRef.current = api;
    callbacks.current.onApi?.(api);
  }, []);

  const handleChange = useCallback(
    (elements: readonly ExcalidrawElement[], appState: AppState) => {
      if (!loaded.current) {
        loaded.current = true;
        // Rendert neu; der Layout-Effekt spielt ein zwischenzeitlich geändertes Modell nach.
        setLoaded(true);
      }
      const ids = Object.keys(appState.selectedElementIds)
        .filter((id) => appState.selectedElementIds[id])
        .sort();
      const key = ids.join(",");
      if (key !== selection.current) {
        selection.current = key;
        callbacks.current.onSelectionChange?.(ids);
      }
      if (!touched.current || appState.cursorButton === "down") return;
      if (appState.editingTextElement !== null || appState.newElement !== null) return;
      const current = getSceneVersion(elements);
      if (current === version.current) return;
      version.current = current;

      const foreign = foreignImageIds(shown.current, asInput(elements), knownSrcs.current);
      const unsupported = elements.filter((element) => !element.isDeleted && !SUPPORTED_TYPES.has(element.type));
      const fixed = repaired(elements, new Set([...foreign, ...unsupported.map((element) => element.id)]));
      const api = apiRef.current;
      if (fixed !== null && api !== null) {
        api.updateScene({ elements: fixed, captureUpdate: CaptureUpdateAction.NEVER });
        if (foreign.length > 0) callbacks.current.onForeignImages?.(foreign.length);
        return;
      }

      const next = modelFromScene(shown.current, breakpoint, asInput(elements), knownSrcs.current);
      if (sameConfig(next, normalized.current) || sameConfig(next, shown.current)) return;
      shown.current = next;
      normalized.current = next;
      sceneKey.current = stable(sceneFromModel(next, breakpoint));
      callbacks.current.onChange(next);
    },
    [breakpoint],
  );

  const touch = useCallback(() => {
    touched.current = true;
  }, []);

  return (
    <div
      className="illustration-editor__canvas"
      data-testid="illustration-canvas"
      onPointerDownCapture={touch}
      onKeyDownCapture={touch}
      onDropCapture={touch}
      onPasteCapture={touch}
    >
      <style>{excalidrawCss}</style>
      <Excalidraw
        excalidrawAPI={handleApi}
        initialData={initialData}
        onChange={handleChange}
        langCode="de-DE"
        handleKeyboardGlobally={false}
        UIOptions={UI_OPTIONS}
      />
    </div>
  );
}

/** CI-Farbleiste: färbt die Auswahl als ein Undo-Schritt. */
export function applySceneColor(api: ExcalidrawImperativeAPI, target: ColorTarget, color: string): void {
  const elements = api.getSceneElementsIncludingDeleted();
  const changes = colorUpdates(
    elements as unknown as ColorableElement[],
    api.getAppState().selectedElementIds,
    target,
    color,
  );
  if (changes.length === 0) return;
  const byId = new Map(changes.map((change) => [change.id, change.updates]));
  api.updateScene({
    elements: elements.map((element) => {
      const updates = byId.get(element.id);
      return updates === undefined ? element : newElementWith(element, updates);
    }),
    captureUpdate: CaptureUpdateAction.IMMEDIATELY,
  });
}
