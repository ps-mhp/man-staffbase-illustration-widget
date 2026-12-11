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

/** Duplizieren und Löschen der Auswahl, mit Gruppen als Einheit. Rein. */

import { round2 } from "../model/round";
import {
  ArrangeElement,
  ArrangeOptions,
  BoundRef,
  RANDOM_STAMP,
  SelectedIds,
  Stamp,
  Unit,
  blocksOf,
  labelsByContainer,
  movableOf,
  stamped,
  unitsOf,
} from "./arrange-ops-units";
import { labelIdOf } from "./scene-from-model";

/** Versatz einer Kopie, wie Excalidraws Strg+D. */
export const DUPLICATE_OFFSET = 10;

export interface Duplicated<E> {
  elements: readonly E[];
  /** Die Kopien, für Excalidraws `selectedElementIds` (ohne gesperrte). */
  selectedIds: Record<string, true>;
  /** Die kopierten Gruppen, für Excalidraws `selectedGroupIds`. */
  selectedGroupIds: Record<string, true>;
}

/** Verweis auf ein mitkopiertes Element, sonst keiner. */
function rebound<B extends { readonly elementId: string }>(value: B | null | undefined, ids: ReadonlyMap<string, string>): B | null {
  const target = value != null ? ids.get(value.elementId) : undefined;
  return value != null && target !== undefined ? { ...value, elementId: target } : null;
}

function reboundElements(bound: readonly BoundRef[], ids: ReadonlyMap<string, string>): BoundRef[] | null {
  const kept = bound.flatMap((ref) => {
    const target = ids.get(ref.id);
    return target === undefined ? [] : [{ ...ref, id: target }];
  });
  return kept.length > 0 ? kept : null;
}

/** Wie eine Kopie heißt und zu welcher kopierten Gruppe sie gehört. */
interface CopyPlan {
  ids: Map<string, string>;
  /** Je kopiertem Element die Gruppe seiner Einheit; nur sie und die inneren bekommen neue IDs. */
  scope: Map<string, string | undefined>;
}

function copyPlan<E extends ArrangeElement>(
  units: readonly Unit<E>[],
  labels: ReadonlyMap<string, E[]>,
  newId: () => string,
): CopyPlan {
  const ids = new Map<string, string>();
  const scope = new Map<string, string | undefined>();
  for (const unit of units) {
    for (const member of unit.members) {
      const copy = newId();
      ids.set(member.id, copy);
      scope.set(member.id, unit.groupId);
      for (const label of labels.get(member.id) ?? []) {
        ids.set(label.id, labelIdOf(copy));
        scope.set(label.id, unit.groupId);
      }
    }
  }
  return { ids, scope };
}

/**
 * Kopiert Elemente per Spread nach `plan`. Gruppen bis einschließlich der
 * Gruppe der Einheit bekommen je Aufruf einheitlich neue IDs; äußere (etwa
 * eine gerade bearbeitete Gruppe) bleiben, wie in Excalidraw.
 */
function copier<E extends ArrangeElement>(
  { ids, scope }: CopyPlan,
  groupOf: (group: string) => string,
  stamp: Stamp,
): (element: E) => E {
  const groupsFor = (element: E): readonly string[] | undefined => {
    if (element.groupIds === undefined) return undefined;
    const group = scope.get(element.id);
    const last = group === undefined ? -1 : element.groupIds.indexOf(group);
    return element.groupIds.map((id, index) => (index <= last ? groupOf(id) : id));
  };
  return (element) => ({
    ...element,
    id: ids.get(element.id),
    x: round2(element.x + DUPLICATE_OFFSET),
    y: round2(element.y + DUPLICATE_OFFSET),
    version: 1,
    versionNonce: stamp.nonce(),
    updated: stamp.now(),
    ...(element.groupIds !== undefined ? { groupIds: groupsFor(element) } : {}),
    ...(element.containerId != null ? { containerId: ids.get(element.containerId) ?? null } : {}),
    ...(element.boundElements != null ? { boundElements: reboundElements(element.boundElements, ids) } : {}),
    ...("startBinding" in element ? { startBinding: rebound(element.startBinding, ids) } : {}),
    ...("endBinding" in element ? { endBinding: rebound(element.endBinding, ids) } : {}),
  });
}

/** Die Szene mit den Kopien jeder Einheit zusammenhängend direkt über ihrem obersten Mitglied. */
function withCopies<E extends ArrangeElement>(elements: readonly E[], units: readonly Unit<E>[], copyOf: (element: E) => E): E[] {
  const blocks = blocksOf(elements);
  const unitOf = new Map(units.flatMap((unit) => unit.members.map((member): [string, Unit<E>] => [member.id, unit])));
  const lastBlock = new Map<Unit<E>, number>();
  blocks.forEach((block, index) => {
    const unit = unitOf.get(block.key);
    if (unit !== undefined) lastBlock.set(unit, index);
  });
  return blocks.flatMap((block, index) => {
    const copies = units
      .filter((unit) => lastBlock.get(unit) === index)
      .flatMap((unit) => blocks.filter((other) => unitOf.get(other.key) === unit))
      .flatMap((other) => other.members.filter((member) => !member.isDeleted).map(copyOf));
    return [...block.members, ...copies];
  });
}

/**
 * Dupliziert die Auswahl wie Strg+D: um `DUPLICATE_OFFSET` versetzt, mit
 * neuen IDs, jede Einheit zusammenhängend direkt über ihrem Original. Alle
 * Felder kommen per Spread mit; eine kopierte Gruppe bekommt neue
 * Gruppen-IDs und ist danach gewählt. Bindungen zeigen auf mitkopierte
 * Elemente oder auf nichts. `null`, wenn nichts zu kopieren ist.
 */
export function duplicateSelection<E extends ArrangeElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  newId: () => string,
  { stamp = RANDOM_STAMP, groups }: ArrangeOptions = {},
): Duplicated<E> | null {
  const units = unitsOf(elements, selectedIds, groups);
  if (units.length === 0) return null;
  const plan = copyPlan(units, labelsByContainer(elements.filter((element) => !element.isDeleted)), newId);
  const newGroups = new Map<string, string>();
  const groupOf = (group: string): string => {
    const known = newGroups.get(group) ?? newId();
    newGroups.set(group, known);
    return known;
  };
  const next = withCopies(elements, units, copier<E>(plan, groupOf, stamp));
  const selected = units.flatMap((unit) => unit.movable.map((member): [string, true] => [plan.ids.get(member.id)!, true]));
  const selectedGroups = units.flatMap((unit) => (unit.groupId === undefined ? [] : [[groupOf(unit.groupId), true] as [string, true]]));
  return { elements: next, selectedIds: Object.fromEntries(selected), selectedGroupIds: Object.fromEntries(selectedGroups) };
}

/** Löscht die Auswahl samt Beschriftungen und löst Bindungen daran, wie Excalidraws Entf; Gesperrtes bleibt. */
export function deleteSelection<E extends ArrangeElement>(
  elements: readonly E[],
  selectedIds: SelectedIds,
  { stamp = RANDOM_STAMP, groups }: ArrangeOptions = {},
): readonly E[] {
  const doomed = movableOf(elements, unitsOf(elements, selectedIds, groups)).map((element) => element.id);
  if (doomed.length === 0) return elements;
  const labels = labelsByContainer(elements);
  const removed = new Set([...doomed, ...doomed.flatMap((id) => (labels.get(id) ?? []).map((label) => label.id))]);
  return elements.map((element) => {
    if (removed.has(element.id)) return element.isDeleted ? element : stamped(element, { isDeleted: true }, stamp);
    if (element.isDeleted) return element;
    const updates: Record<string, unknown> = {};
    if (element.startBinding != null && removed.has(element.startBinding.elementId)) updates.startBinding = null;
    if (element.endBinding != null && removed.has(element.endBinding.elementId)) updates.endBinding = null;
    if (element.boundElements?.some((bound) => removed.has(bound.id))) {
      const kept = element.boundElements.filter((bound) => !removed.has(bound.id));
      updates.boundElements = kept.length > 0 ? kept : null;
    }
    return Object.keys(updates).length > 0 ? stamped(element, updates, stamp) : element;
  });
}
