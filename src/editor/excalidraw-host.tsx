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
import type { ExcalidrawElement, ExcalidrawTextElement } from "@excalidraw/excalidraw/element/types";
import type { AppState, BinaryFileData, ExcalidrawImperativeAPI, ExcalidrawProps } from "@excalidraw/excalidraw/types";

import { Breakpoint, IllustrationConfig } from "../model/types";
import { ConnectElement, repairedElbow } from "./connect-ops";
import { ColorTarget, ColorableElement, colorUpdates } from "./editor-ops";
import { SceneInput, collectSources, foreignImageIds, modelFromScene, sameConfig, stable } from "./model-from-scene";
import { BG_IMAGE_ID, CANVAS_ID, Scene, filesFor, sceneFromModel } from "./scene-from-model";
import { IconFile, IconSceneElement, iconFileFixes } from "./scene-icon";
import { hostScopedCss } from "./shadow-css";

export interface ExcalidrawCanvasProps {
  config: IllustrationConfig;
  breakpoint: Breakpoint;
  onChange: (config: IllustrationConfig) => void;
  /** Kommt im Konstruktor von Excalidraw, also beim Rendern: nur merken. */
  onApi?: (api: ExcalidrawImperativeAPI) => void;
  /** Einmal, sobald die Szene geladen ist; ab dann darf der Aufrufer Zustand setzen und `api.onChange` abonnieren. */
  onReady?: (api: ExcalidrawImperativeAPI) => void;
  onSelectionChange?: (ids: string[]) => void;
  /** Eingefügte Bilder ohne Medien-URL wurden entfernt. */
  onForeignImages?: (count: number) => void;
}

/** Excalidraws Stylesheet, `:root` auf den Shadow Host umgeschrieben (siehe `shadow-css.ts`). */
const EXCALIDRAW_CSS = hostScopedCss(excalidrawCss);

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

/** Die Pfeilspitze, die die Seite zeichnet (`arrowHead` in `render/arrow.ts`): ein gefülltes Dreieck. */
const ARROWHEAD = "triangle";

const INITIAL_APP_STATE: Partial<AppState> = {
  currentItemRoughness: 0,
  currentItemRoundness: "sharp",
  currentItemArrowType: "sharp",
  currentItemEndArrowhead: ARROWHEAD,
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
const asIconInput = (elements: readonly ExcalidrawElement[]): IconSceneElement[] => elements as unknown as IconSceneElement[];
const iconFiles = (files: readonly IconFile[]): BinaryFileData[] => filesFor(files) as unknown as BinaryFileData[];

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

/**
 * Fläche und Hintergrundbild sperrt der Host selbst, auch nach Excalidraws
 * „Alle entsperren“; sie gehören nie zu einer Gruppe.
 */
const LOCKED_BY_HOST: ReadonlySet<string> = new Set([CANVAS_ID, BG_IMAGE_ID]);

/**
 * Was Excalidraws Eigenschaften erlauben, das Modell aber nicht speichert,
 * zurück auf das, was die Seite zeichnet. Ecken nur an Rechtecken,
 * gestrichelt nur an Linien und Pfeilen (gepunktet zeichnet die Seite gestrichelt).
 * Gruppen und Sperre speichert das Modell (`LayoutItem`), rechtwinklige
 * Pfeile (`elbowed`) `LineContent.routing`.
 */
function unsupportedUpdates(element: ExcalidrawElement): Record<string, unknown> {
  const updates: Record<string, unknown> = {};
  if (element.opacity !== 100) updates.opacity = 100;
  if (element.fillStyle !== "solid") updates.fillStyle = "solid";
  if (element.roughness !== 0) updates.roughness = 0;
  if (element.link !== null) updates.link = null;
  if (LOCKED_BY_HOST.has(element.id)) {
    if (!element.locked) updates.locked = true;
    if (element.groupIds.length > 0) updates.groupIds = [];
  }
  if (element.roundness !== null && element.type !== "rectangle") updates.roundness = null;
  if (element.type === "image" && element.crop !== null) updates.crop = null;
  if (element.type === "line" || element.type === "arrow") {
    if (element.strokeStyle === "dotted") updates.strokeStyle = "dashed";
    if (element.startArrowhead !== null && element.startArrowhead !== ARROWHEAD) updates.startArrowhead = ARROWHEAD;
    if (element.endArrowhead !== null && element.endArrowhead !== ARROWHEAD) updates.endArrowhead = ARROWHEAD;
  } else if (element.strokeStyle !== "solid") {
    updates.strokeStyle = "solid";
  }
  return updates;
}

/**
 * Entfernt `drop`, löst Text von Linien, stellt Text auf Helvetica, setzt
 * nicht speicherbare Eigenschaften zurück, gibt umgefärbten Icons die
 * Datei `iconFileIds` ihrer Farbe und führt rechtwinklige Pfeile mit
 * schiefen Strecken neu; `null`, wenn nichts zu tun ist. Das Anordnen der
 * Leiste führt solche Pfeile schon selbst (`arrange-ops-geometry.ts`); hier
 * bleibt es das Sicherheitsnetz für alles andere.
 */
function repaired(
  elements: readonly ExcalidrawElement[],
  drop: ReadonlySet<string>,
  iconFileIds: ReadonlyMap<string, string>,
): ExcalidrawElement[] | null {
  const labels = linearLabels(elements);
  const unbound = new Set(labels.keys());
  const containers = new Set(labels.values());
  let dirty = false;
  const next = elements.map((element): ExcalidrawElement => {
    if (drop.has(element.id)) {
      dirty = true;
      return newElementWith(element, { isDeleted: true });
    }
    const updates = element.isDeleted ? {} : unsupportedUpdates(element);
    if (element.type === "text" && (unbound.has(element.id) || isWrongFont(element))) {
      Object.assign(updates, unbound.has(element.id) ? { containerId: null } : {}, { fontFamily: FONT_FAMILY.Helvetica });
    }
    if (containers.has(element.id)) {
      updates.boundElements = (element.boundElements ?? []).filter((bound) => !unbound.has(bound.id));
    }
    const iconFileId = iconFileIds.get(element.id);
    if (iconFileId !== undefined) updates.fileId = iconFileId;
    const elbow = element.isDeleted ? undefined : repairedElbow(element as unknown as ConnectElement, elements as unknown as ConnectElement[]);
    if (elbow !== undefined) Object.assign(updates, elbow);
    if (Object.keys(updates).length === 0) return element;
    dirty = true;
    return newElementWith(element, updates);
  });
  return dirty ? next : null;
}

export function ExcalidrawCanvas({
  config,
  breakpoint,
  onChange,
  onApi,
  onReady,
  onSelectionChange,
  onForeignImages,
}: ExcalidrawCanvasProps): ReactElement {
  const callbacks = useRef({ onChange, onApi, onReady, onSelectionChange, onForeignImages });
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
    callbacks.current = { onChange, onApi, onReady, onSelectionChange, onForeignImages };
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
        api.updateScene({ elements, captureUpdate: CaptureUpdateAction.NEVER });
        // Nach der Szene: `addFiles` lädt sofort, was schon ein Element zeigt (etwa ein neues Icon).
        api.addFiles(sceneFiles(scene));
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
        // Excalidraw meldet sich aus `componentDidUpdate`: hier darf der Aufrufer Zustand setzen.
        if (apiRef.current !== null) callbacks.current.onReady?.(apiRef.current);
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
      const iconFixes = iconFileFixes(asIconInput(elements));
      const fixed = repaired(
        elements,
        new Set([...foreign, ...unsupported.map((element) => element.id)]),
        new Map(iconFixes.map((fix) => [fix.id, fix.file.fileId])),
      );
      const api = apiRef.current;
      if (fixed !== null && api !== null) {
        api.updateScene({ elements: fixed, captureUpdate: CaptureUpdateAction.NEVER });
        if (iconFixes.length > 0) api.addFiles(iconFiles(iconFixes.map((fix) => fix.file)));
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
      <style>{EXCALIDRAW_CSS}</style>
      <Excalidraw
        excalidrawAPI={handleApi}
        initialData={initialData}
        onChange={handleChange}
        langCode="de-DE"
        handleKeyboardGlobally={false}
        UIOptions={UI_OPTIONS}
        // Excalidraws UI ist ausgeblendet (`editor.scss`): Ansichts- und
        // Zen-Modus (Alt+R, Alt+Z) ließen sich nicht mehr sichtbar verlassen.
        viewModeEnabled={false}
        zenModeEnabled={false}
      />
    </div>
  );
}

/**
 * CI-Farbleiste: färbt die Auswahl als ein Undo-Schritt; Icons bekommen im
 * selben Schritt die Datei ihrer neuen Farbe. Die Linienfarbe gilt wie in
 * Excalidraw danach auch für neue Elemente (`currentItemStrokeColor`), neue
 * Icons nehmen sie ebenfalls.
 */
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
  const recolored = elements.flatMap((element) => {
    const updates = byId.get(element.id);
    return updates === undefined ? [] : [{ ...element, ...updates }];
  });
  const icons = new Map(iconFileFixes(asIconInput(recolored)).map((fix) => [fix.id, fix.file]));
  api.updateScene({
    elements: elements.map((element) => {
      const updates = byId.get(element.id);
      if (updates === undefined) return element;
      const icon = icons.get(element.id);
      const merged: Record<string, unknown> = icon === undefined ? updates : { ...updates, fileId: icon.fileId };
      return newElementWith(element, merged);
    }),
    ...(target === "stroke" ? { appState: { currentItemStrokeColor: color } } : {}),
    captureUpdate: CaptureUpdateAction.IMMEDIATELY,
  });
  if (icons.size > 0) api.addFiles(iconFiles([...icons.values()]));
}

const isLiveText = <T extends ExcalidrawElement>(element: T): element is T & ExcalidrawTextElement =>
  element.type === "text" && !element.isDeleted;

/**
 * Neu umgebrochen. Freier Text behält den Rahmen, den die Leiste gesetzt hat:
 * Ein importierter Rahmen ist bewusst höher als sein Text (`vAlign`), und eine
 * neue Höhe verschöbe ihn gedreht auf der Seite; neu ist nur der Umbruch, die
 * Breite gilt ab jetzt fest. Eine Beschriftung bekommt Excalidraws Maße und
 * behält ihre Mitte in der Form.
 */
function rewrapped(element: ExcalidrawTextElement, fresh: ExcalidrawTextElement): Partial<ExcalidrawTextElement> {
  const { text, width, height } = fresh;
  if (element.containerId === null) return { text, autoResize: false };
  return { text, width, height, x: element.x + (element.width - width) / 2, y: element.y + (element.height - height) / 2 };
}

/** Der ganze Text zum Umbrechen; freier Text in seiner Breite, auch wenn er bisher frei wuchs (`autoResize`). */
const unwrapped = (text: ExcalidrawTextElement): ExcalidrawTextElement =>
  text.containerId === null ? { ...text, text: text.originalText, autoResize: false } : { ...text, text: text.originalText };

const changes = (element: ExcalidrawTextElement, updates: Partial<ExcalidrawTextElement>): boolean =>
  (Object.keys(updates) as (keyof ExcalidrawTextElement)[]).some((key) => updates[key] !== element[key]);

/**
 * Bricht die Texte `ids` neu um, wie Excalidraw beim Laden
 * (`restoreElements` mit `refreshDimensions`, so wie `sceneElements`): freier
 * Text in seiner Breite und in seinem Rahmen, Beschriftungen in ihrer Form,
 * immer aus dem ganzen Text (`originalText`). Für die Leiste, nachdem sie Größen geändert hat;
 * Excalidraw selbst bräche erst beim nächsten Laden um. Ohne Änderung kommt
 * `elements` selbst zurück.
 */
export function refreshTexts<E extends { readonly id: string }>(elements: readonly E[], ids: Iterable<string>): readonly E[] {
  const wanted = new Set(ids);
  const scene = elements as unknown as readonly ExcalidrawElement[];
  const texts = scene.filter((element): element is ExcalidrawTextElement => wanted.has(element.id) && isLiveText(element));
  if (texts.length === 0) return elements;
  const byId = new Map(scene.map((element) => [element.id, element]));
  const containers = texts.flatMap((text) => {
    const container = text.containerId === null ? undefined : byId.get(text.containerId);
    return container === undefined ? [] : [container];
  });
  const restored = restoreElements([...containers, ...texts.map(unwrapped)], null, {
    refreshDimensions: true,
    repairBindings: true,
  });
  const fresh = new Map(restored.filter(isLiveText).map((text) => [text.id, text]));
  let dirty = false;
  const next = scene.map((element) => {
    const refreshed = fresh.get(element.id);
    if (refreshed === undefined || !isLiveText(element) || !wanted.has(element.id)) return element;
    const updates = rewrapped(element, refreshed);
    if (!changes(element, updates)) return element;
    dirty = true;
    return newElementWith(element, updates);
  });
  return dirty ? (next as unknown as readonly E[]) : elements;
}

