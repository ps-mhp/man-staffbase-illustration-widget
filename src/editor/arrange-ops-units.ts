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
 * Grundlagen des Anordnens: die Felder eines Elements, die Einheiten der
 * Auswahl (ein Element oder eine ganze Gruppe) und die Ebenen-Blöcke
 * (Element samt Beschriftung). Rein und ohne Laufzeit-Import aus Excalidraw.
 */

import { BG_IMAGE_ID, CANVAS_ID } from "./scene-from-model";

export interface BoundRef {
  readonly id: string;
  readonly type: string;
}

/** Die Felder eines Excalidraw-Elements, die das Anordnen liest; alle übrigen bleiben erhalten. */
export interface ArrangeElement {
  readonly id: string;
  readonly type: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  /** Radiant, im Uhrzeigersinn um die Mitte. */
  readonly angle: number;
  readonly isDeleted: boolean;
  readonly locked: boolean;
  readonly version: number;
  readonly versionNonce: number;
  readonly containerId?: string | null;
  readonly boundElements?: readonly BoundRef[] | null;
  /** Innerste Gruppe zuerst, wie in Excalidraw und `LayoutItem.groupIds`. */
  readonly groupIds?: readonly string[];
  readonly points?: readonly (readonly [number, number])[];
  readonly startBinding?: { readonly elementId: string } | null;
  readonly endBinding?: { readonly elementId: string } | null;
  /** Rechtwinkliger Pfeil (Excalidraw `elbowed`). */
  readonly elbowed?: boolean;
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

/** Bindungen von Linien, die nur das Modell kennt (`restoreElements` löscht sie in der Szene). */
export type ConnectorBindings = ReadonlyMap<string, { start?: string; end?: string }>;

export interface ArrangeOptions {
  stamp?: Stamp;
  bindings?: ConnectorBindings;
  /**
   * Excalidraws `selectedGroupIds`: die gewählten Gruppen der aktuellen
   * Ebene (in einer bearbeiteten Gruppe die inneren). Ohne: jede Gruppe,
   * deren Mitglieder alle gewählt sind.
   */
  groups?: SelectedIds;
}

/** Fläche und Hintergrundbild: nie gewählt, nie bewegt, immer ganz unten. */
export const PINNED: ReadonlySet<string> = new Set([CANVAS_ID, BG_IMAGE_ID]);

export const isLinear = (element: ArrangeElement): boolean => element.type === "line" || element.type === "arrow";

export function stamped<E extends ArrangeElement>(element: E, updates: Readonly<Record<string, unknown>>, stamp: Stamp): E {
  return { ...element, ...updates, version: element.version + 1, versionNonce: stamp.nonce(), updated: stamp.now() };
}

const byIdOf = <E extends ArrangeElement>(elements: readonly E[]): Map<string, E> =>
  new Map(elements.map((element) => [element.id, element]));

/** Gebundene Texte je Form. */
export function labelsByContainer<E extends ArrangeElement>(elements: readonly E[]): Map<string, E[]> {
  const ids = new Set(elements.map((element) => element.id));
  const labels = new Map<string, E[]>();
  for (const element of elements) {
    const container = element.type === "text" ? element.containerId : null;
    if (container == null || !ids.has(container)) continue;
    labels.set(container, [...(labels.get(container) ?? []), element]);
  }
  return labels;
}

/**
 * Was die Auswahl bewegt: ein einzelnes Element oder eine ganze Gruppe.
 * Beschriftungen gehören nie dazu, sie folgen ihrer Form.
 */
export interface Unit<E> {
  /** Element-ID, bei einer Gruppe `group:` + Gruppen-ID. */
  key: string;
  /** Die Gruppe, wenn die Einheit eine ist. */
  groupId?: string;
  /** Alle Mitglieder in Ebenenreihenfolge, auch gesperrte. */
  members: E[];
  /** Die Mitglieder, die sich bewegen dürfen (nicht gesperrt). */
  movable: E[];
}

const groupsOf = (element: ArrangeElement): readonly string[] => element.groupIds ?? [];

/** Die äußerste der Gruppen von `element`, die in `active` steht. */
function outermostIn(element: ArrangeElement, active: SelectedIds): string | undefined {
  const groups = groupsOf(element);
  for (let index = groups.length - 1; index >= 0; index--) {
    if (active[groups[index]!] === true) return groups[index];
  }
  return undefined;
}

/** Ohne Excalidraws `selectedGroupIds`: äußerste Gruppen, deren freie Mitglieder alle gewählt sind. */
function coveredGroups(live: readonly ArrangeElement[], chosen: ReadonlySet<string>): Record<string, true> {
  const covered: Record<string, true> = {};
  for (const element of live) {
    const outer = groupsOf(element).at(-1);
    if (!chosen.has(element.id) || outer === undefined) continue;
    const members = live.filter((other) => groupsOf(other).includes(outer) && !other.locked);
    if (members.every((member) => chosen.has(member.id))) covered[outer] = true;
  }
  return covered;
}

/** Gewählte Elemente, Beschriftungen als ihre Form; nie Gesperrtes, Gelöschtes, Fläche oder Hintergrundbild. */
function chosenElements<E extends ArrangeElement>(elements: readonly E[], selectedIds: SelectedIds): E[] {
  const byId = byIdOf(elements);
  const chosen = new Set<string>();
  for (const element of elements) {
    if (selectedIds[element.id] !== true || element.isDeleted) continue;
    const container = element.type === "text" && element.containerId != null ? byId.get(element.containerId) : undefined;
    const unit = container !== undefined && !container.isDeleted ? container : element;
    if (!unit.locked && !PINNED.has(unit.id)) chosen.add(unit.id);
  }
  return elements.filter((element) => chosen.has(element.id));
}

/**
 * Die Einheiten der Auswahl in Ebenenreihenfolge. Gehört ein gewähltes
 * Element zu einer gewählten Gruppe, zählt die äußerste solche Gruppe als
 * eine Einheit mit allen ihren Mitgliedern.
 */
export function unitsOf<E extends ArrangeElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  groups?: SelectedIds,
): Unit<E>[] {
  const chosen = chosenElements(elements, selectedIds);
  if (chosen.length === 0) return [];
  const labels = new Set([...labelsByContainer(elements).values()].flat().map((label) => label.id));
  const live = elements.filter((element) => !element.isDeleted && !labels.has(element.id) && !PINNED.has(element.id));
  const active = groups ?? coveredGroups(live, new Set(chosen.map((element) => element.id)));
  const units = new Map<string, Unit<E>>();
  for (const element of chosen) {
    const groupId = outermostIn(element, active);
    const key = groupId === undefined ? element.id : `group:${groupId}`;
    if (units.has(key)) continue;
    const members = groupId === undefined ? [element] : live.filter((member) => groupsOf(member).includes(groupId));
    units.set(key, {
      key,
      ...(groupId !== undefined ? { groupId } : {}),
      members,
      movable: members.filter((member) => !member.locked),
    });
  }
  return [...units.values()];
}

/** Die beweglichen Elemente aller Einheiten, in Ebenenreihenfolge. */
export function movableOf<E extends ArrangeElement>(elements: readonly E[], units: readonly Unit<E>[]): E[] {
  const ids = new Set(units.flatMap((unit) => unit.movable.map((member) => member.id)));
  return elements.filter((element) => ids.has(element.id));
}

/** Ein Abschnitt der Ebenen: ein Element mit seinen Beschriftungen direkt dahinter, oder mehrere davon. */
export interface Block<E> {
  key: string;
  members: E[];
  /** Mindestens ein nicht gelöschtes Element; gelöschte überspringt „eine Ebene vor/zurück“. */
  visible: boolean;
}

/** Elemente mit ihren Beschriftungen direkt dahinter, in Ebenenreihenfolge. */
export function blocksOf<E extends ArrangeElement>(elements: readonly E[]): Block<E>[] {
  const labels = labelsByContainer(elements);
  const attached = new Set([...labels.values()].flat().map((label) => label.id));
  return elements
    .filter((element) => !attached.has(element.id))
    .map((head) => ({ key: head.id, members: [head, ...(labels.get(head.id) ?? [])], visible: !head.isDeleted }));
}

/** Fasst Blöcke mit gleichem Schlüssel zusammen, an der Stelle des obersten. */
export function mergedBlocks<E>(blocks: readonly Block<E>[], keyOf: (block: Block<E>) => string): Block<E>[] {
  const last = new Map<string, number>();
  const parts = new Map<string, Block<E>[]>();
  blocks.forEach((block, index) => {
    const key = keyOf(block);
    last.set(key, index);
    parts.set(key, [...(parts.get(key) ?? []), block]);
  });
  return [...parts.entries()]
    .sort(([a], [b]) => last.get(a)! - last.get(b)!)
    .map(([key, list]) => ({
      key,
      members: list.flatMap((block) => block.members),
      visible: list.some((block) => block.visible),
    }));
}
