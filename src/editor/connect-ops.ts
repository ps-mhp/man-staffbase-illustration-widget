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
 * Reine Operationen für Verbinder, ohne React und ohne Laufzeit-Import aus
 * Excalidraw: Verlauf gerade/rechtwinklig umschalten und zwei Formen mit
 * einem Pfeil verbinden. Beides ändert die Szene; die Leiste spielt das
 * Ergebnis als einen Undo-Schritt ein, der Host liest es ins Modell
 * (`LineContent.routing`, `startBinding`/`endBinding`).
 *
 * Rechtwinklige Pfeile führt Excalidraw selbst neu, sobald man eine
 * angedockte Form verschiebt. Bis dahin stehen die Punkte, die hier
 * entstehen: ein einfacher Weg aus waagerechten und senkrechten Strecken.
 */

import type { AppState } from "@excalidraw/excalidraw/types";

import { newElementId } from "./editor-ops";
import { BindTarget, FIXED_BINDING_DISTANCE, Point, fixedPointBindingOf, outlinePointToward, pointBindingOf } from "./scene-binding";
import { isReservedId } from "./scene-from-model";
import { Shared, sharedOf } from "./style-ops";
import { round2 } from "../model/round";

export type Routing = "straight" | "elbow";

interface SceneBinding {
  readonly elementId: string;
}

interface BoundElement {
  readonly id: string;
  readonly type: string;
}

/** Die Felder eines Excalidraw-Elements, die Verbinder-Operationen lesen oder setzen. */
export interface ConnectElement extends BindTarget {
  readonly id: string;
  readonly version?: number;
  readonly isDeleted?: boolean;
  readonly locked?: boolean;
  readonly containerId?: string | null;
  readonly boundElements?: readonly BoundElement[] | null;
  readonly points?: readonly (readonly [number, number])[];
  readonly startBinding?: SceneBinding | null;
  readonly endBinding?: SceneBinding | null;
  readonly elbowed?: boolean;
}

/** Zufall und Zeit für neue Elemente und Versionen; in Tests fest. */
export interface ConnectStamp {
  id: () => string;
  seed: () => number;
  nonce: () => number;
  now: () => number;
}

/** 31 Bit wie Excalidraws `randomInteger`, nie 0. */
const randomInteger = (): number => Math.floor(Math.random() * 2 ** 31) || 1;

export const RANDOM_STAMP: ConnectStamp = {
  id: () => newElementId(),
  seed: randomInteger,
  nonce: randomInteger,
  now: () => Date.now(),
};

/** Wie Excalidraws `newElementWith`: neues Objekt, höhere Version, neue Nonce. */
function bumped<E extends ConnectElement>(element: E, updates: Readonly<Record<string, unknown>>, stamp: ConnectStamp): E {
  return { ...element, ...updates, version: (element.version ?? 0) + 1, versionNonce: stamp.nonce(), updated: stamp.now() };
}

/** Felder, die nur rechtwinklige Pfeile haben. */
const ELBOW_ONLY = ["fixedSegments", "startIsSpecial", "endIsSpecial"];

function withoutElbowFields<E extends ConnectElement>(element: E): E {
  return Object.fromEntries(Object.entries(element).filter(([key]) => !ELBOW_ONLY.includes(key))) as E;
}

// ——— Verlauf ———

export const routingOf = (element: Pick<ConnectElement, "type" | "elbowed">): Routing =>
  element.type === "arrow" && element.elbowed === true ? "elbow" : "straight";

/** Pfeile, deren Verlauf die Leiste ändern darf (Linien kennen keinen rechtwinkligen Verlauf). */
export const isRoutable = (element: Pick<ConnectElement, "id" | "type" | "isDeleted" | "locked">): boolean =>
  element.type === "arrow" && element.isDeleted !== true && element.locked !== true && !isReservedId(element.id);

/** Gemeinsamer Verlauf der gewählten Pfeile; `undefined` ohne Pfeil. */
export function routingValue(elements: readonly ConnectElement[]): Shared<Routing> | undefined {
  return sharedOf(elements.filter(isRoutable).map(routingOf));
}

/** Die Punkte eines Verbinders in der Fläche, auch wenn Excalidraw ihn gedreht hat (wie `modelFromScene`). */
function globalPoints(element: ConnectElement): Point[] {
  const local = element.points ?? [[0, 0]];
  const xs = local.map((point) => point[0]);
  const ys = local.map((point) => point[1]);
  const cx = element.x + (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = element.y + (Math.min(...ys) + Math.max(...ys)) / 2;
  const cos = Math.cos(element.angle);
  const sin = Math.sin(element.angle);
  return local.map(([px, py]): Point => {
    const dx = element.x + px - cx;
    const dy = element.y + py - cy;
    return [cx + dx * cos - dy * sin, cy + dx * sin + dy * cos];
  });
}

/** Lage, Punkte und Größe eines Verbinders in Excalidraws Feldern. */
export interface LinearGeometry {
  x: number;
  y: number;
  angle: number;
  points: Point[];
  width: number;
  height: number;
}

/** Was eine Verbinder-Operation an einem Pfeil setzt. */
type ConnectorFields = LinearGeometry & Record<string, unknown>;

/** Lage, Punkte und Größe eines Verbinders aus Punkten in der Fläche; ungedreht. */
function linearGeometry(route: readonly Point[]): LinearGeometry {
  const [x0, y0] = route[0] ?? [0, 0];
  const points = route.map(([x, y]): Point => [round2(x - x0) + 0, round2(y - y0) + 0]);
  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  return {
    x: round2(x0),
    y: round2(y0),
    angle: 0,
    points,
    width: round2(Math.max(...xs) - Math.min(...xs)),
    height: round2(Math.max(...ys) - Math.min(...ys)),
  };
}

type Side = "left" | "right" | "top" | "bottom";

const HEADINGS: Readonly<Record<Side, Point>> = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] };
const OPPOSITE: Readonly<Record<Side, Side>> = { left: "right", right: "left", top: "bottom", bottom: "top" };

const centerOf = (target: BindTarget): Point => [target.x + target.width / 2, target.y + target.height / 2];

function rotateAround([x, y]: Point, [cx, cy]: Point, angle: number): Point {
  if (angle === 0) return [x, y];
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [cx + (x - cx) * cos - (y - cy) * sin, cy + (x - cx) * sin + (y - cy) * cos];
}

/** Die Seite der (ungedrehten) Form, der `point` am nächsten liegt. */
function nearestSide(target: BindTarget, point: Point): Side {
  const center = centerOf(target);
  const [lx, ly] = rotateAround(point, center, -target.angle);
  const dx = (lx - center[0]) / (target.width / 2 || 1);
  const dy = (ly - center[1]) / (target.height / 2 || 1);
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? "right" : "left";
  return dy >= 0 ? "bottom" : "top";
}

/** Mitte einer Seite, `FIXED_BINDING_DISTANCE` davor – dort setzt Excalidraw rechtwinklige Pfeile an. */
function sideAnchor(target: BindTarget, side: Side): Point {
  const center = centerOf(target);
  const [hx, hy] = HEADINGS[side];
  const local: Point = [
    center[0] + hx * (target.width / 2 + FIXED_BINDING_DISTANCE),
    center[1] + hy * (target.height / 2 + FIXED_BINDING_DISTANCE),
  ];
  const [x, y] = rotateAround(local, center, target.angle);
  return [round2(x) + 0, round2(y) + 0];
}

/** Richtung aus der Seite heraus, auf die nächste Achse gerundet (für gedrehte Formen). */
function sideHeading(target: BindTarget, side: Side): Point {
  const [hx, hy] = rotateAround(HEADINGS[side], [0, 0], target.angle);
  return Math.abs(hx) >= Math.abs(hy) ? [Math.sign(hx), 0] : [0, Math.sign(hy)];
}

/** Richtung von `from` nach `to` auf der überwiegenden Achse. */
function headingToward(from: Point, to: Point): Point {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  return Math.abs(dx) >= Math.abs(dy) ? [dx < 0 ? -1 : 1, 0] : [0, dy < 0 ? -1 : 1];
}

/** So weit verlässt ein rechtwinkliger Pfeil seine Form, bevor er abbiegt (wenn kein direkter Weg passt). */
const ELBOW_PADDING = 20;

const isHorizontal = (heading: Point): boolean => heading[1] === 0;
const leaves = (from: Point, to: Point, heading: Point): boolean =>
  (to[0] - from[0]) * heading[0] + (to[1] - from[1]) * heading[1] > 0;
const ahead = ([x, y]: Point, [hx, hy]: Point, distance: number): Point => [x + hx * distance, y + hy * distance];

const between = (value: number, a: number, b: number): boolean => value >= Math.min(a, b) && value <= Math.max(a, b);

/** Entfernt doppelte Punkte und Punkte mitten auf einer Strecke; Umkehrpunkte bleiben. */
function simplified(route: readonly Point[]): Point[] {
  const unique = route.filter((point, index) => index === 0 || point[0] !== route[index - 1]![0] || point[1] !== route[index - 1]![1]);
  return unique.filter((point, index) => {
    const previous = unique[index - 1];
    const next = unique[index + 1];
    if (previous === undefined || next === undefined) return true;
    const onX = previous[0] === point[0] && point[0] === next[0] && between(point[1], previous[1], next[1]);
    const onY = previous[1] === point[1] && point[1] === next[1] && between(point[0], previous[0], next[0]);
    return !onX && !onY;
  });
}

/**
 * Ein rechtwinkliger Weg von `start` nach `end`. `startHeading` zeigt, in
 * welche Richtung der Pfeil `start` verlässt, `endHeading`, in welche
 * Richtung `end` aus seiner Form herauszeigt (Einheitsvektoren auf einer
 * Achse). Gegenüberliegende Enden knicken in der Mitte, Enden über Eck
 * einmal; sonst geht der Weg mit Abstand aus beiden Formen heraus.
 */
export function elbowRoute(start: Point, end: Point, startHeading: Point, endHeading: Point): Point[] {
  const [sx, sy] = start;
  const [ex, ey] = end;
  const opposite = startHeading[0] === -endHeading[0] && startHeading[1] === -endHeading[1];
  if (opposite && leaves(start, end, startHeading)) {
    if (isHorizontal(startHeading)) {
      if (sy === ey) return [start, end];
      const middle = round2((sx + ex) / 2);
      return [start, [middle, sy], [middle, ey], end];
    }
    if (sx === ex) return [start, end];
    const middle = round2((sy + ey) / 2);
    return [start, [sx, middle], [ex, middle], end];
  }
  if (isHorizontal(startHeading) !== isHorizontal(endHeading)) {
    const corner: Point = isHorizontal(startHeading) ? [ex, sy] : [sx, ey];
    if (leaves(start, corner, startHeading) && leaves(end, corner, endHeading)) return [start, corner, end];
  }
  const out = ahead(start, startHeading, ELBOW_PADDING);
  const into = ahead(end, endHeading, ELBOW_PADDING);
  if (opposite) {
    // Das Ende liegt hinter dem Anfang: heraus, in der Mitte zwischen beiden quer, wieder hinein.
    const middle: Point = [round2((sx + ex) / 2), round2((sy + ey) / 2)];
    const turn: [Point, Point] = isHorizontal(startHeading)
      ? [[out[0], middle[1]], [into[0], middle[1]]]
      : [[middle[0], out[1]], [middle[0], into[1]]];
    return simplified([start, out, ...turn, into, end]);
  }
  const corner: Point = isHorizontal(startHeading) ? [out[0], into[1]] : [into[0], out[1]];
  return simplified([start, out, corner, into, end]);
}

function targetOf(binding: SceneBinding | null | undefined, byId: ReadonlyMap<string, ConnectElement>): ConnectElement | undefined {
  const target = binding == null ? undefined : byId.get(binding.elementId);
  return target === undefined || target.isDeleted === true ? undefined : target;
}

const ELBOW_FIELDS = { elbowed: true, roundness: null, fixedSegments: null, startIsSpecial: null, endIsSpecial: null };

/**
 * Rechtwinklig: angedockte Enden wandern in die Mitte der nächsten Seite
 * ihrer Form (wie Excalidraws feste Andockpunkte), freie bleiben stehen.
 */
function toElbow(element: ConnectElement, byId: ReadonlyMap<string, ConnectElement>): ConnectorFields {
  const points = globalPoints(element);
  const first = points[0]!;
  const last = points.at(-1)!;
  const startTarget = targetOf(element.startBinding, byId);
  const endTarget = targetOf(element.endBinding, byId);
  const startSide = startTarget === undefined ? undefined : nearestSide(startTarget, first);
  const endSide = endTarget === undefined ? undefined : nearestSide(endTarget, last);
  const start = startTarget === undefined || startSide === undefined ? first : sideAnchor(startTarget, startSide);
  const end = endTarget === undefined || endSide === undefined ? last : sideAnchor(endTarget, endSide);
  const startHeading = startTarget === undefined || startSide === undefined ? headingToward(start, end) : sideHeading(startTarget, startSide);
  const endHeading = endTarget === undefined || endSide === undefined ? headingToward(end, start) : sideHeading(endTarget, endSide);
  return {
    ...linearGeometry(elbowRoute(start, end, startHeading, endHeading)),
    ...ELBOW_FIELDS,
    startBinding: startTarget === undefined ? null : fixedPointBindingOf(startTarget.id, startTarget, start),
    endBinding: endTarget === undefined ? null : fixedPointBindingOf(endTarget.id, endTarget, end),
  };
}

/** Gerade: wie Excalidraw nur Anfang und Ende; Bindungen mit Fokus und Abstand. */
function toStraight(element: ConnectElement, byId: ReadonlyMap<string, ConnectElement>): ConnectorFields {
  const points = globalPoints(element);
  const first = points[0]!;
  const last = points.at(-1)!;
  const startTarget = targetOf(element.startBinding, byId);
  const endTarget = targetOf(element.endBinding, byId);
  return {
    ...linearGeometry([first, last]),
    elbowed: false,
    startBinding: startTarget === undefined ? null : pointBindingOf(startTarget.id, startTarget, first, last),
    endBinding: endTarget === undefined ? null : pointBindingOf(endTarget.id, endTarget, last, first),
  };
}

/**
 * Setzt den Verlauf der gewählten Pfeile; ohne Änderung kommt `elements`
 * selbst zurück. Linien bleiben gerade.
 */
export function setRouting<E extends ConnectElement>(
  elements: readonly E[],
  selected: Readonly<Record<string, boolean>>,
  routing: Routing,
  stamp: ConnectStamp = RANDOM_STAMP,
): readonly E[] {
  const byId = new Map<string, ConnectElement>(elements.map((element) => [element.id, element]));
  let changed = false;
  const next = elements.map((element) => {
    if (selected[element.id] !== true || !isRoutable(element) || routingOf(element) === routing) return element;
    changed = true;
    const updates = routing === "elbow" ? toElbow(element, byId) : toStraight(element, byId);
    const updated = bumped(element, updates, stamp);
    return routing === "elbow" ? updated : withoutElbowFields(updated);
  });
  return changed ? next : elements;
}

/** Wie Excalidraws `validateElbowPoints`: jede Strecke waagerecht oder senkrecht (Toleranz 1 px). */
export const isValidElbow = (points: readonly (readonly [number, number])[]): boolean =>
  points.slice(1).every((point, index) => Math.abs(point[0] - points[index]![0]) < 1 || Math.abs(point[1] - points[index]![1]) < 1);

/**
 * Ein rechtwinkliger Pfeil mit schiefen Strecken – etwa wenn eine
 * Operation nur seine angedockten Enden verschoben hat – neu geführt
 * zwischen denselben Enden; angedockte Enden verlassen ihre Form an der
 * nächsten Seite. `undefined`, wenn es nichts zu reparieren gibt.
 */
export function repairedElbow(element: ConnectElement, elements: readonly ConnectElement[]): LinearGeometry | undefined {
  if (routingOf(element) !== "elbow" || isValidElbow(element.points ?? [])) return undefined;
  const byId = new Map(elements.map((candidate) => [candidate.id, candidate]));
  const points = globalPoints(element);
  const start = points[0]!;
  const end = points.at(-1)!;
  const startTarget = targetOf(element.startBinding, byId);
  const endTarget = targetOf(element.endBinding, byId);
  const startHeading = startTarget === undefined ? headingToward(start, end) : sideHeading(startTarget, nearestSide(startTarget, start));
  const endHeading = endTarget === undefined ? headingToward(end, start) : sideHeading(endTarget, nearestSide(endTarget, end));
  return linearGeometry(elbowRoute(start, end, startHeading, endHeading));
}

// ——— Verbinden ———

const CONNECTABLE: ReadonlySet<string> = new Set(["rectangle", "ellipse", "diamond", "text", "image"]);

const isConnectable = (element: ConnectElement | undefined): element is ConnectElement =>
  element !== undefined &&
  element.isDeleted !== true &&
  element.locked !== true &&
  !isReservedId(element.id) &&
  CONNECTABLE.has(element.type) &&
  !(element.type === "text" && element.containerId != null);

/**
 * Die beiden Formen, die „Verbinden“ verbindet, in der Reihenfolge von
 * `order` (Excalidraw führt `selectedElementIds` in der Reihenfolge des
 * Anklickens, bei einer Rahmenauswahl in der Ebenen-Reihenfolge). Eine
 * gewählte Beschriftung zählt als ihre Form. `undefined`, wenn die Auswahl
 * nicht genau zwei verbindbare Formen sind.
 */
export function connectionPair<E extends ConnectElement>(elements: readonly E[], order: readonly string[]): [E, E] | undefined {
  const byId = new Map(elements.map((element) => [element.id, element]));
  const units: string[] = [];
  for (const id of order) {
    const element = byId.get(id);
    if (element === undefined || element.isDeleted === true) continue;
    const unit = element.type === "text" && element.containerId != null ? element.containerId : id;
    if (!units.includes(unit)) units.push(unit);
  }
  if (units.length !== 2) return undefined;
  const [from, to] = units.map((id) => byId.get(id));
  return isConnectable(from) && isConnectable(to) ? [from as E, to as E] : undefined;
}

/** Wie der neue Verbinder aussieht: Excalidraws Vorgaben für das nächste Element. */
export interface ConnectorStyle {
  strokeColor: string;
  strokeWidth: number;
  dashed: boolean;
  startArrow: boolean;
  endArrow: boolean;
  routing: Routing;
}

export type ConnectorAppState = Partial<
  Pick<
    AppState,
    | "currentItemStrokeColor"
    | "currentItemStrokeWidth"
    | "currentItemStrokeStyle"
    | "currentItemStartArrowhead"
    | "currentItemEndArrowhead"
    | "currentItemArrowType"
  >
>;

/** Die Vorgaben aus Excalidraws `currentItem*`; ohne Wert wie Excalidraw (schwarz, 2 px, Spitze am Ende). */
export function connectorStyleOf(appState: ConnectorAppState): ConnectorStyle {
  return {
    strokeColor: appState.currentItemStrokeColor ?? "#000000",
    strokeWidth: appState.currentItemStrokeWidth ?? 2,
    dashed: (appState.currentItemStrokeStyle ?? "solid") !== "solid",
    startArrow: appState.currentItemStartArrowhead != null,
    endArrow: appState.currentItemEndArrowhead !== null,
    routing: appState.currentItemArrowType === "elbow" ? "elbow" : "straight",
  };
}

/** Gerade: von Umriss zu Umriss auf der Linie zwischen den Mitten, je 5 px davor. */
function straightConnection(from: ConnectElement, to: ConnectElement): ConnectorFields {
  const start = outlinePointToward(from, centerOf(to), FIXED_BINDING_DISTANCE);
  const end = outlinePointToward(to, centerOf(from), FIXED_BINDING_DISTANCE);
  return {
    ...linearGeometry([start, end]),
    elbowed: false,
    startBinding: pointBindingOf(from.id, from, start, end),
    endBinding: pointBindingOf(to.id, to, end, start),
  };
}

/**
 * Rechtwinklig: von der Seite, die zur anderen Form zeigt, zur
 * gegenüberliegenden Seite der anderen; waagerecht, wenn die Formen weiter
 * neben- als übereinander liegen (ungedrehte Boxen).
 */
function elbowConnection(from: ConnectElement, to: ConnectElement): ConnectorFields {
  const [fx, fy] = centerOf(from);
  const [tx, ty] = centerOf(to);
  const horizontalGap = Math.max(to.x - (from.x + from.width), from.x - (to.x + to.width));
  const verticalGap = Math.max(to.y - (from.y + from.height), from.y - (to.y + to.height));
  const fromSide: Side = horizontalGap >= verticalGap ? (tx >= fx ? "right" : "left") : ty >= fy ? "bottom" : "top";
  const toSide = OPPOSITE[fromSide];
  const start = sideAnchor(from, fromSide);
  const end = sideAnchor(to, toSide);
  return {
    ...linearGeometry(elbowRoute(start, end, sideHeading(from, fromSide), sideHeading(to, toSide))),
    ...ELBOW_FIELDS,
    startBinding: fixedPointBindingOf(from.id, from, start),
    endBinding: fixedPointBindingOf(to.id, to, end),
  };
}

export interface Connection<E> {
  /** Die Szene mit dem neuen Pfeil zuoberst; beide Formen kennen ihn (`boundElements`). */
  elements: readonly (E | ConnectElement)[];
  arrowId: string;
}

/** Verbindet `from` mit `to` durch einen angedockten Pfeil im Stil `style`. */
export function connectShapes<E extends ConnectElement>(
  elements: readonly E[],
  from: E,
  to: E,
  style: ConnectorStyle,
  stamp: ConnectStamp = RANDOM_STAMP,
): Connection<E> {
  const id = stamp.id();
  const arrow: ConnectElement = {
    id,
    type: "arrow",
    ...(style.routing === "elbow" ? elbowConnection(from, to) : straightConnection(from, to)),
    strokeColor: style.strokeColor,
    backgroundColor: "transparent",
    fillStyle: "solid",
    strokeWidth: style.strokeWidth,
    strokeStyle: style.dashed ? "dashed" : "solid",
    roughness: 0,
    opacity: 100,
    groupIds: [],
    frameId: null,
    index: null,
    roundness: null,
    seed: stamp.seed(),
    version: 1,
    versionNonce: stamp.nonce(),
    isDeleted: false,
    boundElements: null,
    updated: stamp.now(),
    link: null,
    locked: false,
    lastCommittedPoint: null,
    startArrowhead: style.startArrow ? "triangle" : null,
    endArrowhead: style.endArrow ? "triangle" : null,
  } as ConnectElement;
  const next = elements.map((element) =>
    element.id === from.id || element.id === to.id
      ? bumped(element, { boundElements: [...(element.boundElements ?? []), { id, type: "arrow" }] }, stamp)
      : element,
  );
  return { elements: [...next, arrow], arrowId: id };
}
