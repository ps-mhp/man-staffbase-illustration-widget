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
 * Stil der Auswahl: CI-Farben, Strichstärke, Strichart, Ecken, Pfeilspitzen,
 * Verlauf von Pfeilen (gerade/rechtwinklig) und Text (Format, Fett,
 * Ausrichtung). Die Leiste zeigt nur, was zur Auswahl passt; ohne Auswahl,
 * was zum aktiven Zeichenwerkzeug passt, und stellt dann Excalidraws
 * Vorgaben für das nächste Element ein (`currentItem*`). Welche Eigenschaft
 * über die Fläche und welche über das Modell geht, steht in `style-ops.ts`;
 * den Verlauf ändert `connect-ops.ts`.
 */

import React, { ReactElement, useEffect, useMemo, useRef, useState } from "react";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { AppState, ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import type { IconComponent } from "@man/config-ui/form/segmented";
import { ToolButton, ToolSelect } from "@man/config-ui/toolbar/tool-button";
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Bold,
  FoldVertical,
  MoveLeft,
  MoveRight,
  Square,
  SquareRoundCorner,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignStart,
} from "lucide-react";

import { HAlign, IllustrationConfig, VAlign } from "../model/types";
import { ColorBar, usedColors } from "./color-tools";
import { ConnectElement, Routing, routingValue, setRouting } from "./connect-ops";
import { ColorTarget } from "./editor-ops";
import { applySceneColor } from "./excalidraw-host";
import {
  DASHED,
  END_ARROW,
  MIXED,
  ROUNDED,
  START_ARROW,
  STROKE_WIDTH,
  STROKE_WIDTHS,
  SceneStyle,
  Shared,
  StyleDefaults,
  StyleElement,
  StyleShape,
  TEXT_ALIGN,
  boldValue,
  defaultsOf,
  sameDefaults,
  sceneChanges,
  sceneValue,
  setBold,
  setTextStyle,
  setVAlign,
  styleTargets,
  textStyleValue,
  toolTarget,
  vAlignValue,
  withChanges,
} from "./style-ops";
import { ToolbarGroup } from "./toolbar-group";
import { ToolbarGroupProps } from "./toolbar-state";

/** Strich als Icon, für Strichstärke und Strichart. */
function strokeIcon(width: number, dash?: string): IconComponent {
  return function StrokeIcon({ className }) {
    return (
      <svg viewBox="0 0 18 18" className={className} aria-hidden fill="none" stroke="currentColor" strokeLinecap="round">
        <line x1="3" y1="9" x2="15" y2="9" strokeWidth={width} strokeDasharray={dash} />
      </svg>
    );
  };
}

interface Choice<T> {
  value: T;
  label: string;
  icon: IconComponent;
}

const STROKE_WIDTH_CHOICES: readonly Choice<number>[] = [
  { value: STROKE_WIDTHS.thin, label: "Dünn", icon: strokeIcon(1) },
  { value: STROKE_WIDTHS.medium, label: "Mittel", icon: strokeIcon(2) },
  { value: STROKE_WIDTHS.thick, label: "Dick", icon: strokeIcon(3.5) },
];

/**
 * Die Strichstärke-Knöpfe, zu denen ein Wert gehört: Zwischenwerte (etwa
 * 0,75 aus InDesign) zählen zum im Verhältnis nächstliegenden Knopf.
 */
export function nearestStrokeWidth(width: number): number {
  if (!(width > 0)) return STROKE_WIDTHS.thin;
  const distance = (choice: Choice<number>): number => Math.abs(Math.log(width / choice.value));
  return STROKE_WIDTH_CHOICES.reduce((best, choice) => (distance(choice) < distance(best) ? choice : best)).value;
}

/** Zeigt die Strichstärke nach Knöpfen; gesetzt wird der genaue Wert (`STROKE_WIDTH`). */
const STROKE_WIDTH_SHOWN: SceneStyle<number> = {
  ...STROKE_WIDTH,
  read: (element) => nearestStrokeWidth(STROKE_WIDTH.read(element)),
  fromDefaults: (defaults) => (defaults.strokeWidth === undefined ? undefined : nearestStrokeWidth(defaults.strokeWidth)),
};

/** Verlauf als Icon: gerade Strecke oder rechtwinklig. */
function routingIcon(elbow: boolean): IconComponent {
  return function RoutingIcon({ className }) {
    return (
      <svg
        viewBox="0 0 18 18"
        className={className}
        aria-hidden
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={elbow ? "M3 14H9V4H15" : "M3 15L15 3"} />
      </svg>
    );
  };
}

const ROUTING_CHOICES: readonly Choice<Routing>[] = [
  { value: "straight", label: "Gerade", icon: routingIcon(false) },
  { value: "elbow", label: "Rechtwinklig", icon: routingIcon(true) },
];

const DASHED_CHOICES: readonly Choice<boolean>[] = [
  { value: false, label: "Durchgezogen", icon: strokeIcon(2) },
  { value: true, label: "Gestrichelt", icon: strokeIcon(2, "3 3") },
];

const CORNER_CHOICES: readonly Choice<boolean>[] = [
  { value: false, label: "Eckig", icon: Square },
  { value: true, label: "Abgerundet", icon: SquareRoundCorner },
];

const H_ALIGN_CHOICES: readonly Choice<HAlign>[] = [
  { value: "left", label: "Linksbündig", icon: TextAlignStart },
  { value: "center", label: "Zentriert", icon: TextAlignCenter },
  { value: "right", label: "Rechtsbündig", icon: TextAlignEnd },
];

const V_ALIGN_CHOICES: readonly Choice<VAlign>[] = [
  { value: "top", label: "Oben", icon: ArrowUpToLine },
  { value: "middle", label: "Mittig", icon: FoldVertical },
  { value: "bottom", label: "Unten", icon: ArrowDownToLine },
];

const mixedLabel = (label: string, value: unknown): string => (value === MIXED ? `${label} (gemischt)` : label);

interface ChoicesProps<T> {
  label: string;
  value: Shared<T> | undefined;
  choices: readonly Choice<T>[];
  disabled: boolean;
  onChange: (value: T) => void;
}

/** Knöpfe für einen Wert aus wenigen; bei „gemischt“ ist keiner gedrückt. */
function Choices<T extends string | number | boolean>({
  label,
  value,
  choices,
  disabled,
  onChange,
}: ChoicesProps<T>): ReactElement {
  return (
    <div role="group" aria-label={mixedLabel(label, value)} className="inline-flex items-center gap-0.5">
      {choices.map((choice) => (
        <ToolButton
          key={String(choice.value)}
          label={choice.label}
          title={`${label}: ${choice.label}`}
          icon={choice.icon}
          pressed={value === choice.value}
          disabled={disabled}
          onClick={() => onChange(choice.value)}
        />
      ))}
    </div>
  );
}

interface ToggleProps {
  label: string;
  title: string;
  icon: IconComponent;
  value: Shared<boolean> | undefined;
  disabled: boolean;
  onChange: (value: boolean) => void;
}

/** An/aus; „gemischt“ zeigt den Knopf nicht gedrückt, ein Klick schaltet alle an. */
function Toggle({ label, title, icon, value, disabled, onChange }: ToggleProps): ReactElement {
  return (
    <ToolButton
      label={mixedLabel(label, value)}
      title={value === MIXED ? `${title} – gemischt` : title}
      icon={icon}
      pressed={value === true}
      disabled={disabled}
      onClick={() => onChange(value !== true)}
    />
  );
}

/** Die Vorgaben der Stil-Gruppe, dazu die Art neuer Pfeile (`currentItemArrowType`). */
interface ToolbarDefaults extends StyleDefaults {
  arrowType: string | undefined;
}

const toolbarDefaultsOf = (appState: Partial<AppState>): ToolbarDefaults => ({
  ...defaultsOf(appState),
  arrowType: appState.currentItemArrowType,
});

const sameToolbarDefaults = (a: ToolbarDefaults, b: ToolbarDefaults): boolean =>
  sameDefaults(a, b) && a.arrowType === b.arrowType;

const NO_DEFAULTS = toolbarDefaultsOf({});

interface HeldDefaults {
  api: ExcalidrawImperativeAPI | null;
  defaults: ToolbarDefaults;
}

/**
 * Vorgaben für neue Elemente und ob ein Text bearbeitet wird. `useCanvasState`
 * rendert dafür nicht neu, deshalb ein eigenes Abo auf `api.onChange`.
 */
function useStyleDefaults(api: ExcalidrawImperativeAPI | null): ToolbarDefaults {
  const [held, setHeld] = useState<HeldDefaults>({ api: null, defaults: NO_DEFAULTS });
  useEffect(() => {
    if (api === null) return undefined;
    const read = (_elements: readonly ExcalidrawElement[], appState: AppState): void =>
      setHeld((current) => {
        const next = toolbarDefaultsOf(appState);
        return current.api === api && sameToolbarDefaults(current.defaults, next) ? current : { api, defaults: next };
      });
    read([], api.getAppState());
    return api.onChange(read);
  }, [api]);
  return api !== null && held.api === api ? held.defaults : NO_DEFAULTS;
}

/** Nur Excalidraws Vorgaben für das nächste Element, ohne Undo-Schritt. */
function setDefaults(api: ExcalidrawImperativeAPI, appState: Partial<AppState>): void {
  api.updateScene({ appState: appState as AppState, captureUpdate: "EVENTUALLY" });
}

/** Was die Leiste über `currentItemRoundness` weiß: zuletzt gesehen und die Wahl für Rechtecke. */
export interface RoundnessMemory {
  tool: string;
  roundness: string;
  preferred: "round" | "sharp";
}

const asRoundness = (value: string): "round" | "sharp" => (value === "round" ? "round" : "sharp");

/**
 * `currentItemRoundness: "round"` gilt in Excalidraw für jede neue Form:
 * Rauten und mehrteilige Linien zeichnet es beim Ziehen rund, bevor der
 * Host sie zurücksetzt. Die Vorgabe ist deshalb nur mit dem
 * Rechteck-Werkzeug rund; die Wahl dafür bleibt gemerkt. Ändert sich der
 * Wert ohne Werkzeugwechsel, hat ihn der Nutzer gewählt.
 * @returns das neue Gedächtnis und, falls nötig, der Wert, den die Leiste setzt
 */
export function nextRoundness(
  memory: RoundnessMemory | undefined,
  tool: string,
  roundness: string | undefined,
): { memory: RoundnessMemory | undefined; set?: "round" | "sharp" } {
  if (roundness === undefined) return { memory };
  const chosen = memory === undefined || (roundness !== memory.roundness && tool === memory.tool);
  const preferred = chosen ? asRoundness(roundness) : memory.preferred;
  const wanted = tool === "rectangle" ? preferred : "sharp";
  if (wanted === roundness) return { memory: { tool, roundness, preferred } };
  return { memory: { tool, roundness: wanted, preferred }, set: wanted };
}

/** Hält `currentItemRoundness` auf eckig, außer das Rechteck-Werkzeug ist aktiv (`nextRoundness`). */
function useRectangleRoundness(api: ExcalidrawImperativeAPI | null, tool: string, roundness: string | undefined): void {
  const memory = useRef<RoundnessMemory | undefined>(undefined);
  useEffect(() => {
    if (api === null) return;
    const next = nextRoundness(memory.current, tool, roundness);
    memory.current = next.memory;
    if (next.set !== undefined) setDefaults(api, { currentItemRoundness: next.set });
  }, [api, tool, roundness]);
}

/**
 * Verlauf der gewählten Pfeile als ein Undo-Schritt, dazu die Vorgabe für
 * neue Pfeile; ohne passende Auswahl nur die Vorgabe.
 */
function applyRouting(api: ExcalidrawImperativeAPI, routing: Routing): void {
  const elements = api.getSceneElementsIncludingDeleted() as unknown as readonly ConnectElement[];
  const appState: Partial<AppState> = { currentItemArrowType: routing === "elbow" ? "elbow" : "sharp" };
  const next = setRouting(elements, api.getAppState().selectedElementIds, routing);
  if (next === elements) {
    setDefaults(api, appState);
    return;
  }
  api.updateScene({
    elements: next as unknown as ExcalidrawElement[],
    appState: appState as AppState,
    captureUpdate: "IMMEDIATELY",
  });
}

/**
 * Setzt `value` an allen passenden gewählten Elementen als einen Undo-Schritt
 * und als Vorgabe für neue Elemente. Liest Auswahl und Elemente frisch von
 * der Fläche; die Auswahl bleibt.
 */
function applySceneStyle<T>(api: ExcalidrawImperativeAPI, style: SceneStyle<T>, value: T): void {
  const elements = api.getSceneElementsIncludingDeleted() as unknown as readonly StyleElement[];
  const chosen = api.getAppState().selectedElementIds;
  const changes = sceneChanges(style, styleTargets(elements.filter((element) => chosen[element.id] === true)), value);
  if (changes.length === 0) {
    setDefaults(api, style.appState(value));
    return;
  }
  api.updateScene({
    elements: withChanges(elements, changes) as unknown as ExcalidrawElement[],
    appState: style.appState(value) as AppState,
    captureUpdate: "IMMEDIATELY",
  });
}

const SHAPE_TYPES: ReadonlySet<string> = new Set(["rectangle", "ellipse", "diamond"]);

const colorDefault = (target: ColorTarget, color: string): Partial<AppState> =>
  target === "stroke" ? { currentItemStrokeColor: color } : { currentItemBackgroundColor: color };

interface Context {
  api: ExcalidrawImperativeAPI | null;
  /** Die änderbaren gewählten Elemente. */
  targets: readonly StyleElement[];
  /** Ohne Auswahl: was das aktive Werkzeug zeichnet. */
  tool: StyleShape | undefined;
  defaults: ToolbarDefaults;
}

interface SceneControl<T> {
  shown: boolean;
  value: Shared<T> | undefined;
  set: (value: T) => void;
}

function sceneControl<T>(style: SceneStyle<T>, { api, targets, tool, defaults }: Context): SceneControl<T> {
  const selection = targets.length > 0;
  return {
    shown: selection ? targets.some(style.applies) : tool !== undefined && style.applies(tool),
    value: selection ? sceneValue(style, targets) : style.fromDefaults(defaults),
    set: (value) => {
      if (api !== null) applySceneStyle(api, style, value);
    },
  };
}

/** Verlauf: bei gewählten Pfeilen deren Wert, ohne Auswahl mit dem Pfeil-Werkzeug die Vorgabe. */
function routingControl({ api, targets, tool, defaults }: Context): SceneControl<Routing> {
  const selection = targets.length > 0;
  const value = selection
    ? routingValue(targets as unknown as readonly ConnectElement[])
    : defaults.arrowType === "elbow"
      ? "elbow"
      : "straight";
  return {
    shown: selection ? value !== undefined : tool?.type === "arrow",
    value,
    set: (routing) => {
      if (api !== null) applyRouting(api, routing);
    },
  };
}

function Colors({ context, config }: { context: Context; config: IllustrationConfig }): ReactElement {
  const { api, targets, tool, defaults } = context;
  const recent = useMemo(() => usedColors(config), [config]);
  // Bilder haben keine Linie; ein Icon ist aber ein Bild-Element in der Linienfarbe. Deshalb bleibt
  // die Linienfarbe bei jeder Auswahl offen und zeigt ein Bild nur, wenn nichts anderes gewählt ist.
  const lines = targets.filter((element) => element.type !== "image");
  const shapes = targets.filter((element) => SHAPE_TYPES.has(element.type));
  const selection = targets.length > 0;
  return (
    <ColorBar
      disabled={api === null || (!selection && tool === undefined)}
      fillDisabled={selection ? shapes.length === 0 : tool === undefined || !SHAPE_TYPES.has(tool.type)}
      // Die Farben zeigt das unterste passende gewählte Element.
      stroke={selection ? (lines[0] ?? targets[0])?.strokeColor : defaults.strokeColor}
      fill={selection ? shapes[0]?.backgroundColor : defaults.backgroundColor}
      recent={recent}
      onApply={(target, color) => {
        if (api === null) return;
        if (selection) applySceneColor(api, target, color);
        setDefaults(api, colorDefault(target, color));
      }}
    />
  );
}

function SceneStyles({ context }: { context: Context }): ReactElement {
  const off = context.api === null;
  const width = sceneControl(STROKE_WIDTH, context);
  const widthShown = sceneControl(STROKE_WIDTH_SHOWN, context);
  const dashed = sceneControl(DASHED, context);
  const rounded = sceneControl(ROUNDED, context);
  const start = sceneControl(START_ARROW, context);
  const end = sceneControl(END_ARROW, context);
  const routing = routingControl(context);
  return (
    <>
      {width.shown && (
        <Choices label="Strichstärke" value={widthShown.value} choices={STROKE_WIDTH_CHOICES} disabled={off} onChange={width.set} />
      )}
      {dashed.shown && (
        <Choices label="Strichart" value={dashed.value} choices={DASHED_CHOICES} disabled={off} onChange={dashed.set} />
      )}
      {rounded.shown && (
        <Choices label="Ecken" value={rounded.value} choices={CORNER_CHOICES} disabled={off} onChange={rounded.set} />
      )}
      {start.shown && (
        <Toggle
          label="Pfeilspitze am Anfang"
          title="Pfeilspitze am Anfang der Linie"
          icon={MoveLeft}
          value={start.value}
          disabled={off}
          onChange={start.set}
        />
      )}
      {end.shown && (
        <Toggle
          label="Pfeilspitze am Ende"
          title="Pfeilspitze am Ende der Linie"
          icon={MoveRight}
          value={end.value}
          disabled={off}
          onChange={end.set}
        />
      )}
      {routing.shown && (
        <Choices label="Verbinder" value={routing.value} choices={ROUTING_CHOICES} disabled={off} onChange={routing.set} />
      )}
    </>
  );
}

interface TextStylesProps {
  context: Context;
  config: IllustrationConfig;
  update: ToolbarGroupProps["update"];
  breakpoint: ToolbarGroupProps["breakpoint"];
}

interface TextStyleSelectProps {
  /** Gemeinsames Format der gewählten Texte oder `MIXED`. */
  style: Shared<string>;
  textStyles: IllustrationConfig["textStyles"];
  disabled: boolean;
  onChange: (style: string) => void;
}

/** Auswahl des Textformats; ein gemischter oder unbekannter Wert steht als gesperrter Eintrag da. */
function TextStyleSelect({ style, textStyles, disabled, onChange }: TextStyleSelectProps): ReactElement {
  const names = Object.keys(textStyles);
  const unknown = style !== MIXED && !names.includes(style);
  return (
    <ToolSelect
      label="Textformat"
      title="Textformat der gewählten Texte"
      value={style === MIXED ? "" : style}
      disabled={disabled}
      onChange={(event) => onChange(event.currentTarget.value)}
    >
      {style === MIXED && (
        <option value="" disabled>
          gemischt
        </option>
      )}
      {unknown && (
        <option value={style} disabled>
          {style}
        </option>
      )}
      {names.map((name) => (
        <option key={name} value={name}>
          {`${name} (${textStyles[name]!.fontSize} px)`}
        </option>
      ))}
    </ToolSelect>
  );
}

/**
 * Text: Format und Fett für freie Texte und Beschriftungen, Ausrichtung nur
 * für freie Texte (die Seite zeichnet Beschriftungen mittig). Format, Fett
 * und senkrecht gehen über das Modell und ruhen, solange ein Text
 * bearbeitet wird: das Einspielen ersetzte sonst den Text im Eingabefeld.
 */
function TextStyles({ context, config, update, breakpoint }: TextStylesProps): ReactElement {
  const ids = useMemo(() => context.targets.map((element) => element.id), [context.targets]);
  const off = context.api === null;
  const locked = off || context.defaults.editingText;
  const style = textStyleValue(config, ids);
  const bold = boldValue(config, ids);
  const vAlign = vAlignValue(config, ids);
  const align = sceneControl(TEXT_ALIGN, context);
  return (
    <>
      {style !== undefined && (
        <TextStyleSelect
          style={style}
          textStyles={config.textStyles}
          disabled={locked}
          onChange={(next) => update((current) => setTextStyle(current, breakpoint, ids, next))}
        />
      )}
      {style !== undefined && (
        <Toggle
          label="Fett"
          title={bold === undefined ? "Fett: Das Textformat ist schon fett" : "Fett"}
          icon={Bold}
          value={bold}
          disabled={locked || bold === undefined}
          onChange={(next) => update((current) => setBold(current, ids, next))}
        />
      )}
      {align.shown && (
        <Choices label="Ausrichtung waagerecht" value={align.value} choices={H_ALIGN_CHOICES} disabled={off} onChange={align.set} />
      )}
      {vAlign !== undefined && (
        <Choices
          label="Ausrichtung senkrecht"
          value={vAlign}
          choices={V_ALIGN_CHOICES}
          disabled={locked}
          onChange={(next) => update((current) => setVAlign(current, ids, next))}
        />
      )}
    </>
  );
}

export function ToolbarStyle({ api, state, config, breakpoint, update }: ToolbarGroupProps): ReactElement {
  const defaults = useStyleDefaults(api);
  useRectangleRoundness(api, state.tool, defaults.roundness);
  const targets = useMemo(() => styleTargets(state.selected as unknown as readonly StyleElement[]), [state.selected]);
  const context: Context = {
    api,
    targets,
    tool: targets.length === 0 && api !== null ? toolTarget(state.tool) : undefined,
    defaults,
  };
  return (
    <ToolbarGroup label="Stil">
      <Colors context={context} config={config} />
      <SceneStyles context={context} />
      <TextStyles context={context} config={config} update={update} breakpoint={breakpoint} />
    </ToolbarGroup>
  );
}
