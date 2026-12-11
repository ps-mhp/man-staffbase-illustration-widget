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
 * Reine Operationen der Stil-Gruppe (`toolbar-style.tsx`), ohne React und
 * ohne Laufzeit-Import aus Excalidraw.
 *
 * Zwei Wege, je nachdem, was `modelFromScene` zurückliest:
 * - Über die Fläche: Strichstärke, Strichart, Ecken, Pfeilspitzen und die
 *   waagerechte Ausrichtung freier Texte stehen im Excalidraw-Element und
 *   werden vom Host zurückgelesen. Die Leiste ändert die Elemente als ein
 *   Undo-Schritt; Strg+Z auf der Fläche nimmt ihn zurück.
 * - Über das Modell: Textformat, Fett und die senkrechte Ausrichtung kennt
 *   Excalidraw nicht oder liest der Host nicht zurück (Absätze kommen aus dem
 *   Modell, `vAlign` bleibt beim Zurücklesen stehen). Die Leiste ändert das
 *   Modell, der Host spielt es ein.
 */

import type { AppState } from "@excalidraw/excalidraw/types";

import { Breakpoint, ElementContent, HAlign, IllustrationConfig, Paragraph, Run, TextStyle, VAlign } from "../model/types";
import { ADAPTIVE_RADIUS, isReservedId } from "./scene-from-model";

/** Die gewählten Elemente haben verschiedene Werte. */
export const MIXED = "mixed";

/** Gemeinsamer Wert oder `MIXED`; `undefined` heißt: passt zu keinem gewählten Element. */
export type Shared<T> = T | typeof MIXED;

export function sharedOf<T>(values: readonly T[]): Shared<T> | undefined {
  const [first] = values;
  if (values.length === 0) return undefined;
  return values.every((value) => value === first) ? first : MIXED;
}

/** Die Felder eines Excalidraw-Elements, die die Stil-Gruppe liest oder setzt. */
export interface StyleElement {
  id: string;
  type: string;
  version?: number;
  versionNonce?: number;
  updated?: number;
  locked?: boolean;
  isDeleted?: boolean;
  containerId?: string | null;
  strokeColor?: string;
  backgroundColor?: string;
  strokeWidth?: number;
  strokeStyle?: string;
  roundness?: { type: number; value?: number } | null;
  startArrowhead?: string | null;
  endArrowhead?: string | null;
  textAlign?: string;
}

/** Wofür eine Eigenschaft gilt: ein Element oder, ohne Auswahl, die Art des Zeichenwerkzeugs. */
export type StyleShape = Pick<StyleElement, "type" | "containerId" | "strokeColor">;

export interface StyleChange {
  id: string;
  updates: Partial<StyleElement>;
}

/** Was die Leiste aus Excalidraws `AppState` für neue Elemente liest. */
export type StyleAppState = Pick<
  AppState,
  | "currentItemStrokeWidth"
  | "currentItemStrokeStyle"
  | "currentItemRoundness"
  | "currentItemStartArrowhead"
  | "currentItemEndArrowhead"
  | "currentItemTextAlign"
  | "currentItemStrokeColor"
  | "currentItemBackgroundColor"
  | "editingTextElement"
>;

/** Vorgaben für neue Elemente (Excalidraw `currentItem*`) und ob gerade ein Text bearbeitet wird. */
export interface StyleDefaults {
  strokeWidth: number | undefined;
  strokeStyle: string | undefined;
  roundness: string | undefined;
  startArrowhead: string | null | undefined;
  endArrowhead: string | null | undefined;
  textAlign: string | undefined;
  strokeColor: string | undefined;
  backgroundColor: string | undefined;
  editingText: boolean;
}

export function defaultsOf(appState: Partial<StyleAppState>): StyleDefaults {
  return {
    strokeWidth: appState.currentItemStrokeWidth,
    strokeStyle: appState.currentItemStrokeStyle,
    roundness: appState.currentItemRoundness,
    startArrowhead: appState.currentItemStartArrowhead,
    endArrowhead: appState.currentItemEndArrowhead,
    textAlign: appState.currentItemTextAlign,
    strokeColor: appState.currentItemStrokeColor,
    backgroundColor: appState.currentItemBackgroundColor,
    editingText: appState.editingTextElement != null,
  };
}

export const sameDefaults = (a: StyleDefaults, b: StyleDefaults): boolean =>
  (Object.keys(a) as (keyof StyleDefaults)[]).every((key) => a[key] === b[key]);

/** Eine Eigenschaft, die im Excalidraw-Element steht und die der Host zurückliest. */
export interface SceneStyle<T> {
  applies: (shape: StyleShape) => boolean;
  read: (element: StyleElement) => T;
  updates: (value: T) => Partial<StyleElement>;
  /** Vorgabe für neue Elemente. */
  appState: (value: T) => Partial<AppState>;
  fromDefaults: (defaults: StyleDefaults) => T | undefined;
}

const SHAPES: ReadonlySet<string> = new Set(["rectangle", "ellipse", "diamond"]);
const LINES: ReadonlySet<string> = new Set(["line", "arrow"]);
/** Die Pfeilspitze, die die Seite zeichnet (`render/arrow.ts`); andere setzt der Host zurück. */
const ARROWHEAD = "triangle" as const;

/** Excalidraws `STROKE_WIDTH`: dünn, mittel (bold), dick (extraBold). */
export const STROKE_WIDTHS = { thin: 1, medium: 2, thick: 4 } as const;

export const STROKE_WIDTH: SceneStyle<number> = {
  // Ohne Linie speichert das Modell keine Strichstärke (`shapeFrom`).
  applies: ({ type, strokeColor }) => LINES.has(type) || (SHAPES.has(type) && strokeColor !== "transparent"),
  read: (element) => element.strokeWidth ?? STROKE_WIDTHS.thin,
  updates: (strokeWidth) => ({ strokeWidth }),
  appState: (strokeWidth) => ({ currentItemStrokeWidth: strokeWidth }),
  fromDefaults: (defaults) => defaults.strokeWidth,
};

/** Gestrichelt; gepunktet zeichnet die Seite gestrichelt. Formen zeichnet die Seite immer durchgezogen. */
export const DASHED: SceneStyle<boolean> = {
  applies: ({ type }) => LINES.has(type),
  read: (element) => element.strokeStyle !== undefined && element.strokeStyle !== "solid",
  updates: (dashed) => ({ strokeStyle: dashed ? "dashed" : "solid" }),
  appState: (dashed) => ({ currentItemStrokeStyle: dashed ? "dashed" : "solid" }),
  fromDefaults: (defaults) => (defaults.strokeStyle === undefined ? undefined : defaults.strokeStyle !== "solid"),
};

/**
 * Runde Ecken, nur an Rechtecken. Wie Excalidraws „rund“ ohne festen Wert:
 * ein Viertel der kürzeren Seite, höchstens 32 px. `modelFromScene` legt
 * genau diesen Radius als `radius` ab; die Seite zeichnet ihn als `rx`.
 */
export const ROUNDED: SceneStyle<boolean> = {
  applies: ({ type }) => type === "rectangle",
  read: (element) => element.roundness != null,
  updates: (rounded) => ({ roundness: rounded ? { type: ADAPTIVE_RADIUS } : null }),
  appState: (rounded) => ({ currentItemRoundness: rounded ? "round" : "sharp" }),
  fromDefaults: (defaults) => (defaults.roundness === undefined ? undefined : defaults.roundness === "round"),
};

/** Excalidraw zeichnet Pfeilspitzen nur an Pfeilen; der Import macht Linien mit Spitzen zu Pfeilen. */
function arrowhead(end: "start" | "end"): SceneStyle<boolean> {
  const field = end === "start" ? "startArrowhead" : "endArrowhead";
  const head = (on: boolean): typeof ARROWHEAD | null => (on ? ARROWHEAD : null);
  return {
    applies: ({ type }) => type === "arrow",
    read: (element) => element[field] != null,
    updates: (on) => (end === "start" ? { startArrowhead: head(on) } : { endArrowhead: head(on) }),
    appState: (on) =>
      end === "start" ? { currentItemStartArrowhead: head(on) } : { currentItemEndArrowhead: head(on) },
    fromDefaults: (defaults) => (defaults[field] === undefined ? undefined : defaults[field] !== null),
  };
}

export const START_ARROW = arrowhead("start");
export const END_ARROW = arrowhead("end");

const H_ALIGNS: readonly HAlign[] = ["left", "center", "right"];
const hAlignOf = (value: string | undefined): HAlign | undefined => H_ALIGNS.find((align) => align === value);

/** Nur freie Texte: Beschriftungen zeichnet die Seite immer mittig. */
export const TEXT_ALIGN: SceneStyle<HAlign> = {
  applies: ({ type, containerId }) => type === "text" && containerId == null,
  read: (element) => hAlignOf(element.textAlign) ?? "left",
  updates: (textAlign) => ({ textAlign }),
  appState: (textAlign) => ({ currentItemTextAlign: textAlign }),
  fromDefaults: (defaults) => hAlignOf(defaults.textAlign),
};

/** Was die Leiste ändern darf: ohne Zeichenfläche, Hintergrundbild, gesperrte und Beschriftungen. */
export function styleTargets<E extends StyleElement>(elements: readonly E[]): E[] {
  return elements.filter(
    (element) => element.isDeleted !== true && element.locked !== true && !isReservedId(element.id) && element.containerId == null,
  );
}

const DRAWING_TOOLS: ReadonlySet<string> = new Set(["rectangle", "ellipse", "diamond", "line", "arrow", "text"]);

/** Ohne Auswahl gilt der Stil für das, was das aktive Werkzeug zeichnet. */
export const toolTarget = (tool: string): StyleShape | undefined =>
  DRAWING_TOOLS.has(tool) ? { type: tool, containerId: null } : undefined;

export function sceneValue<T>(style: SceneStyle<T>, targets: readonly StyleElement[]): Shared<T> | undefined {
  return sharedOf(targets.filter(style.applies).map(style.read));
}

/** Die Änderungen für alle passenden Elemente, deren Wert abweicht. */
export function sceneChanges<T>(style: SceneStyle<T>, targets: readonly StyleElement[], value: T): StyleChange[] {
  return targets
    .filter((element) => style.applies(element) && style.read(element) !== value)
    .map((element) => ({ id: element.id, updates: style.updates(value) }));
}

/** 31 Bit wie Excalidraws `randomInteger`. */
const randomNonce = (): number => Math.floor(Math.random() * 2 ** 31);

/**
 * Wie Excalidraws `newElementWith`: neue Objekte mit höherer Version und
 * neuer Nonce, damit Excalidraws Store die Änderung als Undo-Schritt nimmt.
 */
export function withChanges<E extends StyleElement>(
  elements: readonly E[],
  changes: readonly StyleChange[],
  nonce: () => number = randomNonce,
  now: () => number = Date.now,
): readonly E[] {
  if (changes.length === 0) return elements;
  const byId = new Map(changes.map((change) => [change.id, change.updates]));
  return elements.map((element) => {
    const updates = byId.get(element.id);
    if (updates === undefined) return element;
    return { ...element, ...updates, version: (element.version ?? 0) + 1, versionNonce: nonce(), updated: now() };
  });
}

// ——— Text im Modell ———

/** Die Absätze, die die Text-Werkzeuge an einem Element ändern: freier Text oder Beschriftung einer Form. */
function paragraphsAt(content: ElementContent | undefined): readonly Paragraph[] | undefined {
  if (content?.type === "text") return content.paragraphs;
  if (content?.type === "rect" || content?.type === "ellipse" || content?.type === "diamond") {
    return content.label !== undefined && content.label.length > 0 ? content.label : undefined;
  }
  return undefined;
}

function withParagraphs(content: ElementContent, paragraphs: Paragraph[]): ElementContent {
  if (content.type === "text") return { ...content, paragraphs };
  if (content.type === "rect" || content.type === "ellipse" || content.type === "diamond") {
    return { ...content, label: paragraphs };
  }
  return content;
}

/** Ändert die Absätze der passenden `ids`; ohne Änderung bleibt `config` dasselbe Objekt. */
function mapParagraphs(
  config: IllustrationConfig,
  ids: readonly string[],
  change: (paragraph: Paragraph) => Paragraph,
): IllustrationConfig {
  let elements: IllustrationConfig["elements"] | undefined;
  for (const id of ids) {
    const content = config.elements[id];
    const paragraphs = paragraphsAt(content);
    if (content === undefined || paragraphs === undefined) continue;
    const next = paragraphs.map(change);
    if (next.every((paragraph, index) => paragraph === paragraphs[index])) continue;
    elements = { ...(elements ?? config.elements), [id]: withParagraphs(content, next) };
  }
  return elements === undefined ? config : { ...config, elements };
}

export function textStyleValue(config: IllustrationConfig, ids: readonly string[]): Shared<string> | undefined {
  return sharedOf(ids.flatMap((id) => (paragraphsAt(config.elements[id]) ?? []).map((paragraph) => paragraph.style)));
}

/**
 * Alle Absätze der Texte und Beschriftungen in `style`. Die Schrift folgt
 * dem Format: eine Skalierung aus dem Ziehen der Textgröße (`fontScale`)
 * entfällt im Layout `breakpoint`.
 */
export function setTextStyle(
  config: IllustrationConfig,
  breakpoint: Breakpoint,
  ids: readonly string[],
  style: string,
): IllustrationConfig {
  if (config.textStyles[style] === undefined) return config;
  const restyled = mapParagraphs(config, ids, (paragraph) =>
    paragraph.style === style ? paragraph : { ...paragraph, style },
  );
  const layout = restyled.layouts[breakpoint];
  const scaled = new Set(ids.filter((id) => paragraphsAt(config.elements[id]) !== undefined));
  if (layout === undefined || !layout.items.some((item) => scaled.has(item.id) && item.fontScale !== undefined)) {
    return restyled;
  }
  const items = layout.items.map((item) => {
    if (!scaled.has(item.id) || item.fontScale === undefined) return item;
    const rest = { ...item };
    delete rest.fontScale;
    return rest;
  });
  return { ...restyled, layouts: { ...restyled.layouts, [breakpoint]: { ...layout, items } } };
}

const isBoldStyle = (style: TextStyle | undefined): boolean => style?.fontWeight === 700;

/** Runs, an denen „fett“ etwas ändert: mit Text, in Absätzen mit nicht fettem Format. */
function boldRuns(config: IllustrationConfig, ids: readonly string[]): Run[] {
  return ids.flatMap((id) =>
    (paragraphsAt(config.elements[id]) ?? [])
      .filter((paragraph) => !isBoldStyle(config.textStyles[paragraph.style]))
      .flatMap((paragraph) => paragraph.runs.filter((run) => run.text !== "")),
  );
}

/** `undefined`, wenn „fett“ nichts ändern kann (kein Text oder nur fette Formate). */
export function boldValue(config: IllustrationConfig, ids: readonly string[]): Shared<boolean> | undefined {
  return sharedOf(boldRuns(config, ids).map((run) => run.bold === true));
}

function runWithBold(run: Run, bold: boolean): Run {
  if ((run.bold === true) === bold) return run;
  if (bold) return { ...run, bold: true };
  const rest: Run = { ...run };
  delete rest.bold;
  return rest;
}

/** Fett an oder aus für alle Runs in nicht fetten Formaten; fette Formate bleiben, wie sie sind. */
export function setBold(config: IllustrationConfig, ids: readonly string[], bold: boolean): IllustrationConfig {
  return mapParagraphs(config, ids, (paragraph) => {
    if (isBoldStyle(config.textStyles[paragraph.style])) return paragraph;
    const runs = paragraph.runs.map((run) => runWithBold(run, bold));
    return runs.every((run, index) => run === paragraph.runs[index]) ? paragraph : { ...paragraph, runs };
  });
}

/** Nur freie Texte: Beschriftungen zeichnet die Seite immer mittig. */
export function vAlignValue(config: IllustrationConfig, ids: readonly string[]): Shared<VAlign> | undefined {
  return sharedOf(
    ids.flatMap((id) => {
      const content = config.elements[id];
      return content?.type === "text" ? [content.vAlign] : [];
    }),
  );
}

export function setVAlign(config: IllustrationConfig, ids: readonly string[], vAlign: VAlign): IllustrationConfig {
  let elements: IllustrationConfig["elements"] | undefined;
  for (const id of ids) {
    const content = config.elements[id];
    if (content?.type !== "text" || content.vAlign === vAlign) continue;
    elements = { ...(elements ?? config.elements), [id]: { ...content, vAlign } };
  }
  return elements === undefined ? config : { ...config, elements };
}
