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
 * Reine Operationen der Leiste „Einfügen“ auf der Szene: Gruppieren und
 * Gruppe lösen wie Excalidraws Strg+G / Strg+Umschalt+G (`actionGroup`,
 * `actionUngroup`), Sperren wie Strg+Umschalt+L (`actionToggleElementLock`)
 * und „Alle entsperren“ aus dem Kontextmenü – ohne Laufzeit-Import aus
 * Excalidraw. Der Host liest Gruppen und Sperre danach ins Modell
 * (`LayoutItem.groupIds`, `locked`). Dazu gemeinsame Einfüge-Helfer für
 * Icons und Bausteine: Lage (`insertCenter`) und Auswahl nach dem Einfügen
 * (`selectWhenInScene`). „Icon ersetzen“ ändert das Modell (`replaceIcon`).
 */

import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { AppState, ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";

import { CI_COLORS } from "../model/colors";
import { round2 } from "../model/round";
import { IconContent, IllustrationConfig, Layout, LayoutItem } from "../model/types";
import { BG_IMAGE_ID, CANVAS_ID } from "./scene-from-model";

/** Die Felder eines Excalidraw-Elements, die diese Operationen lesen. */
export interface GroupableElement {
  readonly id: string;
  readonly type: string;
  readonly version: number;
  readonly versionNonce: number;
  readonly isDeleted: boolean;
  readonly locked: boolean;
  /** Innerste zuerst. */
  readonly groupIds: readonly string[];
  readonly containerId?: string | null;
  readonly boundElements?: readonly { id: string; type: string }[] | null;
}

export type SelectedIds = Readonly<Record<string, boolean>>;

/** Versionsnummern geänderter Elemente, wie `newElementWith` in Excalidraw. */
export interface Stamp {
  nonce: () => number;
  now: () => number;
}

/** 31 Bit wie Excalidraws `randomInteger`, nie 0. */
export const RANDOM_STAMP: Stamp = {
  nonce: () => Math.floor(Math.random() * 2 ** 31) || 1,
  now: () => Date.now(),
};

export const newGroupId = (now: number = Date.now(), random: () => number = Math.random): string =>
  `group-${now.toString(36)}-${Math.floor(random() * 1_000_000).toString(36)}`;

/** Fläche und Hintergrundbild sperrt der Host; sie bleiben gesperrt. */
const HOST_LOCKED: ReadonlySet<string> = new Set([CANVAS_ID, BG_IMAGE_ID]);

function stamped<E extends GroupableElement>(element: E, updates: Readonly<Record<string, unknown>>, stamp: Stamp): E {
  return { ...element, ...updates, version: element.version + 1, versionNonce: stamp.nonce(), updated: stamp.now() };
}

/** Beschriftung einer Form: zählt nicht als eigenes Element, folgt aber ihrer Form. */
const isLabel = (element: GroupableElement): boolean => element.type === "text" && element.containerId != null;

/** Gewählte, nicht gelöschte Elemente samt Beschriftung gewählter Formen (`includeBoundTextElement`). */
function selectionWithLabels(elements: readonly GroupableElement[], selectedIds: SelectedIds): Set<string> {
  const chosen = new Set<string>();
  for (const element of elements) {
    if (element.isDeleted) continue;
    if (selectedIds[element.id] === true || (isLabel(element) && selectedIds[element.containerId!] === true)) chosen.add(element.id);
  }
  return chosen;
}

/** Excalidraws `allElementsInSameGroup`: mindestens zwei, die eine Gruppe teilen. */
function allInSameGroup(elements: readonly GroupableElement[]): boolean {
  const [first] = elements;
  if (first === undefined || elements.length < 2) return false;
  return first.groupIds.some((groupId) => elements.every((element) => element.groupIds.includes(groupId)));
}

const chosenGroups = (selectedGroupIds: SelectedIds): string[] =>
  Object.keys(selectedGroupIds).filter((groupId) => selectedGroupIds[groupId] === true);

export interface GroupState {
  /** Mindestens zwei Elemente gewählt, die nicht schon eine Gruppe bilden. */
  canGroup: boolean;
  /** Die Auswahl ist eine Gruppe. */
  grouped: boolean;
  /** Eine Gruppe ist gewählt (Excalidraws `selectedGroupIds`). */
  canUngroup: boolean;
}

/**
 * Was Gruppieren und Lösen gerade können. Anders als Excalidraw zählt die
 * Beschriftung einer Form nicht als zweites Element: eine einzelne Form
 * gruppiert man nicht mit ihrer eigenen Beschriftung.
 */
export function groupStateOf(selected: readonly GroupableElement[], selectedGroupIds: SelectedIds): GroupState {
  const units = selected.filter((element) => !element.isDeleted && !isLabel(element));
  const grouped = allInSameGroup(units);
  return { canGroup: units.length >= 2 && !grouped, grouped, canUngroup: chosenGroups(selectedGroupIds).length > 0 };
}

export interface GroupResult<E> {
  elements: E[];
  selectedGroupIds: Record<string, true>;
}

/** Excalidraws `addToGroup`: außen anfügen, in einer bearbeiteten Gruppe direkt innerhalb von ihr. */
function addToGroup(groupIds: readonly string[], groupId: string, editingGroupId: string | null): string[] {
  const position = editingGroupId === null ? -1 : groupIds.indexOf(editingGroupId);
  const index = position > -1 ? position : groupIds.length;
  return [...groupIds.slice(0, index), groupId, ...groupIds.slice(index)];
}

/**
 * Strg+G: die Auswahl (samt Beschriftungen) in die neue Gruppe `groupId`,
 * zusammenhängend an der Ebene ihres obersten Elements; die neue Gruppe ist
 * danach gewählt. `null`, wenn es nichts zu gruppieren gibt.
 */
export function groupedScene<E extends GroupableElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  groupId: string,
  editingGroupId: string | null,
  stamp: Stamp = RANDOM_STAMP,
): GroupResult<E> | null {
  const chosen = selectionWithLabels(elements, selectedIds);
  const units = elements.filter((element) => chosen.has(element.id));
  if (!groupStateOf(units, {}).canGroup) return null;
  const next = elements.map((element) =>
    chosen.has(element.id) ? stamped(element, { groupIds: addToGroup(element.groupIds, groupId, editingGroupId) }, stamp) : element,
  );
  const inGroup = next.filter((element) => chosen.has(element.id));
  const last = next.lastIndexOf(inGroup[inGroup.length - 1]!);
  const before = next.slice(0, last).filter((element) => !chosen.has(element.id));
  const after = next.slice(last + 1);
  return { elements: [...before, ...inGroup, ...after], selectedGroupIds: { [groupId]: true } };
}

/** Gruppen, deren Elemente alle gewählt sind – je gewähltem Element die äußerste. */
function groupsCoveredBy(elements: readonly GroupableElement[], chosen: ReadonlySet<string>): Record<string, true> {
  const live = elements.filter((element) => !element.isDeleted && !isLabel(element));
  const covered: Record<string, true> = {};
  for (const element of live) {
    const outermost = element.groupIds[element.groupIds.length - 1];
    if (!chosen.has(element.id) || outermost === undefined) continue;
    const members = live.filter((other) => other.groupIds.includes(outermost));
    if (members.every((member) => chosen.has(member.id))) covered[outermost] = true;
  }
  return covered;
}

/**
 * Strg+Umschalt+G: löst die gewählten Gruppen; innere Gruppen bleiben und
 * sind danach gewählt. `null` ohne gewählte Gruppe.
 */
export function ungroupedScene<E extends GroupableElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  selectedGroupIds: SelectedIds,
  stamp: Stamp = RANDOM_STAMP,
): GroupResult<E> | null {
  const remove = new Set(chosenGroups(selectedGroupIds));
  if (remove.size === 0) return null;
  let changed = false;
  const next = elements.map((element) => {
    const groupIds = element.groupIds.filter((groupId) => !remove.has(groupId));
    if (groupIds.length === element.groupIds.length) return element;
    changed = true;
    return stamped(element, { groupIds }, stamp);
  });
  if (!changed) return null;
  return { elements: next, selectedGroupIds: groupsCoveredBy(next, selectionWithLabels(next, selectedIds)) };
}

export interface LockState {
  /** Etwas ist gewählt. */
  available: boolean;
  /** Alles Gewählte ist gesperrt; gemischt gilt als nicht gesperrt. */
  locked: boolean;
}

/**
 * Zustand des Umschalters „Sperren“. Excalidraws Strg+Umschalt+L entsperrt
 * eine gemischte Auswahl; der Umschalter zeigt sie als nicht gesperrt und
 * sperrt dann alles.
 */
export function lockStateOf(selected: readonly GroupableElement[]): LockState {
  const units = selected.filter((element) => !element.isDeleted && !isLabel(element));
  return { available: units.length > 0, locked: units.length > 0 && units.every((element) => element.locked) };
}

/** Sperrt oder entsperrt die Auswahl samt Beschriftungen (Strg+Umschalt+L). */
export function lockedScene<E extends GroupableElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  lock: boolean,
  stamp: Stamp = RANDOM_STAMP,
): E[] {
  const chosen = selectionWithLabels(elements, selectedIds);
  return elements.map((element) =>
    chosen.has(element.id) && element.locked !== lock ? stamped(element, { locked: lock }, stamp) : element,
  );
}

const isUserLocked = (element: GroupableElement): boolean =>
  element.locked && !element.isDeleted && !HOST_LOCKED.has(element.id);

/** Vom Nutzer gesperrte Elemente (ohne Beschriftungen, Fläche, Hintergrundbild). */
export const userLockedCount = (elements: readonly GroupableElement[]): number =>
  elements.filter((element) => isUserLocked(element) && !isLabel(element)).length;

/** „Alle entsperren“ wie Excalidraws Kontextmenü, aber ohne Fläche und Hintergrundbild; wählt die Entsperrten. */
export function unlockAllScene<E extends GroupableElement>(
  elements: readonly E[],
  stamp: Stamp = RANDOM_STAMP,
): { elements: E[]; selectedElementIds: Record<string, true> } {
  const selectedElementIds: Record<string, true> = {};
  const next = elements.map((element) => {
    if (!isUserLocked(element)) return element;
    if (!isLabel(element)) selectedElementIds[element.id] = true;
    return stamped(element, { locked: false }, stamp);
  });
  return { elements: next, selectedElementIds };
}

/** Was `insertCenter` vom Zustand der Fläche liest. */
export interface ViewportState {
  scrollX: number;
  scrollY: number;
  width: number;
  height: number;
  zoom: { value: number };
}

/**
 * Die Mitte des sichtbaren Bereichs in Koordinaten der Zeichenfläche
 * (Excalidraws `viewportCoordsToSceneCoords`); `undefined`, wenn sie außerhalb
 * des Layouts liegt – dann gilt dessen Mitte.
 */
export function insertCenter(view: ViewportState, layout: { width: number; height: number }): { x: number; y: number } | undefined {
  const zoom = view.zoom.value > 0 ? view.zoom.value : 1;
  const x = view.width / 2 / zoom - view.scrollX;
  const y = view.height / 2 / zoom - view.scrollY;
  return x >= 0 && x <= layout.width && y >= 0 && y <= layout.height ? { x, y } : undefined;
}

/** Excalidraws Vorgabe für neue Elemente, solange niemand eine Linienfarbe gewählt hat. */
const UNCHOSEN_STROKE = "#000000";
const HEX = /^#[0-9a-f]{6}$/i;

/** Farbe neuer Icons: die zuletzt gewählte Linienfarbe (`currentItemStrokeColor`), sonst MAN-Anthrazit. */
export function iconColorOf(currentItemStrokeColor: string | undefined): string {
  if (currentItemStrokeColor === undefined || !HEX.test(currentItemStrokeColor)) return CI_COLORS["MAN-Anthrazit"]!;
  return currentItemStrokeColor.toUpperCase() === UNCHOSEN_STROKE ? CI_COLORS["MAN-Anthrazit"]! : currentItemStrokeColor;
}

/** Was nach dem Einfügen gewählt wird: ein einzelnes Element oder eine neue Gruppe (Baustein). */
export type InsertedTarget = { id: string } | { groupId: string };

export interface InsertedSelection {
  selectedElementIds: Record<string, true>;
  selectedGroupIds: Record<string, true>;
  editingGroupId: null;
}

/**
 * Die Auswahl für das Eingefügte, sobald es in der Szene steht, sonst `null`.
 * Eine Gruppe wählt wie Excalidraws `selectGroup` alle ihre Elemente samt
 * Beschriftungen; so lässt sich ein Baustein direkt als Ganzes verschieben.
 */
export function insertedSelection(elements: readonly GroupableElement[], target: InsertedTarget): InsertedSelection | null {
  const live = elements.filter((element) => !element.isDeleted);
  if ("id" in target) {
    if (!live.some((element) => element.id === target.id)) return null;
    return { selectedElementIds: { [target.id]: true }, selectedGroupIds: {}, editingGroupId: null };
  }
  const members = live.filter((element) => element.groupIds.includes(target.groupId));
  if (members.length === 0) return null;
  return {
    selectedElementIds: Object.fromEntries(members.map((element) => [element.id, true as const])),
    selectedGroupIds: { [target.groupId]: true },
    editingGroupId: null,
  };
}

/** So lange wartet `selectWhenInScene` höchstens auf die Szene (ms). */
export const SELECT_TIMEOUT = 2000;

/**
 * Wählt das Eingefügte, sobald der Host das Modell in die Szene gespielt hat
 * (`api.onChange`); vor dem `update` aufrufen. Wechselt dafür zum
 * Auswahlwerkzeug. Die Auswahl geht ohne Undo-Eintrag ein. Gibt nach
 * `SELECT_TIMEOUT` auf; die Rückgabe bricht ab.
 */
export function selectWhenInScene(api: ExcalidrawImperativeAPI, target: InsertedTarget, timeout: number = SELECT_TIMEOUT): () => void {
  let active = true;
  // `unsubscribe` und `timer` stehen fest, bevor `stop` laufen kann: `onChange` meldet sich nie beim Anmelden.
  const stop = (): void => {
    if (!active) return;
    active = false;
    unsubscribe();
    clearTimeout(timer);
  };
  const unsubscribe = api.onChange((elements: readonly ExcalidrawElement[]) => {
    if (!active) return;
    const selection = insertedSelection(elements as unknown as readonly GroupableElement[], target);
    if (selection === null) return;
    stop();
    if (api.getAppState().activeTool.type !== "selection") api.setActiveTool({ type: "selection" });
    api.updateScene({ appState: selection as unknown as AppState, captureUpdate: "NEVER" });
  });
  const timer = setTimeout(stop, timeout);
  return stop;
}

// ——— Icon ersetzen ———

/** Breite durch Höhe der viewBox; 1 bei Unlesbarem. */
function aspectOf(viewBox: string): number {
  const [, , width = 1, height = 1] = viewBox.trim().split(/[\s,]+/).map(Number);
  return width > 0 && height > 0 ? width / height : 1;
}

const sameDrawing = (a: IconContent, b: IconContent): boolean =>
  a.icon === b.icon && a.viewBox === b.viewBox && JSON.stringify(a.paths) === JSON.stringify(b.paths);

/** Höhe und Mitte bleiben, die Breite folgt dem Seitenverhältnis; Drehung, Gruppen und Sperre bleiben. */
const reshaped = (item: LayoutItem, aspect: number): LayoutItem => {
  const w = round2(item.h * aspect);
  return { ...item, x: round2(item.x + (item.w - w) / 2), w };
};

/**
 * Ersetzt die Zeichnung des Icons `id` durch `content`. Die Farbe des alten
 * Icons bleibt, ebenso in jedem Layout Mitte, Höhe, Drehung, Gruppen, Sperre
 * und Ebene; die Breite folgt dem Seitenverhältnis des neuen Icons. Ohne
 * Icon `id` oder bei derselben Zeichnung kommt `config` selbst zurück.
 */
export function replaceIcon(config: IllustrationConfig, id: string, content: IconContent): IllustrationConfig {
  const old = config.elements[id];
  if (old?.type !== "icon" || sameDrawing(old, content)) return config;
  const aspect = aspectOf(content.viewBox);
  const layouts = Object.fromEntries(
    Object.entries(config.layouts).map(([breakpoint, layout]): [string, Layout] => [
      breakpoint,
      { ...layout, items: layout.items.map((item) => (item.id === id ? reshaped(item, aspect) : item)) },
    ]),
  ) as IllustrationConfig["layouts"];
  return { ...config, elements: { ...config.elements, [id]: { ...content, color: old.color } }, layouts };
}

/** Das Icon, das „Icon ersetzen“ träfe: genau ein gewähltes Element, und es ist ein Icon. */
export function replaceableIcon(config: IllustrationConfig, selectedIds: readonly string[]): string | undefined {
  const [only, ...rest] = selectedIds;
  return only !== undefined && rest.length === 0 && config.elements[only]?.type === "icon" ? only : undefined;
}

