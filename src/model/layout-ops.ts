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

import { Breakpoint, ElementContent, IllustrationConfig, Layout, LayoutItem } from "./types";

function layoutOf(config: IllustrationConfig, breakpoint: Breakpoint): Layout {
  const layout = config.layouts[breakpoint];
  if (layout === undefined) throw new Error(`Layout „${breakpoint}“ fehlt`);
  return layout;
}

const withLayout = (config: IllustrationConfig, breakpoint: Breakpoint, layout: Layout): IllustrationConfig => ({
  ...config,
  layouts: { ...config.layouts, [breakpoint]: layout },
});

const baseIds = (config: IllustrationConfig): string[] => layoutOf(config, config.base).items.map((item) => item.id);

/** Fügt `item` hinter dem letzten Element ein, das in der Basis davor liegt. */
function insertInBaseOrder(items: LayoutItem[], order: string[], item: LayoutItem): LayoutItem[] {
  const rank = order.indexOf(item.id);
  const index = items.findIndex((other) => order.indexOf(other.id) > rank);
  return index === -1 ? [...items, item] : [...items.slice(0, index), item, ...items.slice(index)];
}

const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

/** „Eigene Mobil-Version erstellen“: kopiert das Basis-Layout. */
export function createLayoutFrom(config: IllustrationConfig, breakpoint: Breakpoint): IllustrationConfig {
  if (config.layouts[breakpoint] !== undefined) return config;
  return withLayout(config, breakpoint, { ...copy(layoutOf(config, config.base)), hidden: [] });
}

export function hiddenIn(config: IllustrationConfig, breakpoint: Breakpoint): string[] {
  if (breakpoint === config.base) return [];
  return [...(config.layouts[breakpoint]?.hidden ?? [])];
}

/** Basis-Elemente, die im Layout weder stehen noch bewusst ausgeblendet sind. */
export function pendingFromBase(config: IllustrationConfig, breakpoint: Breakpoint): string[] {
  const layout = config.layouts[breakpoint];
  if (layout === undefined || breakpoint === config.base) return [];
  const known = new Set([...layout.items.map((item) => item.id), ...(layout.hidden ?? [])]);
  return baseIds(config).filter((id) => !known.has(id));
}

function addFromBase(config: IllustrationConfig, breakpoint: Breakpoint, idsToAdd: string[]): IllustrationConfig {
  const base = layoutOf(config, config.base);
  const order = base.items.map((item) => item.id);
  const layout = layoutOf(config, breakpoint);
  let items = layout.items;
  for (const id of idsToAdd) {
    const item = base.items.find((candidate) => candidate.id === id);
    if (item !== undefined && !items.some((other) => other.id === id)) items = insertInBaseOrder(items, order, { ...item });
  }
  const hidden = (layout.hidden ?? []).filter((id) => !idsToAdd.includes(id));
  return withLayout(config, breakpoint, { ...layout, items, hidden });
}

export function adoptFromBase(config: IllustrationConfig, breakpoint: Breakpoint): IllustrationConfig {
  return addFromBase(config, breakpoint, pendingFromBase(config, breakpoint));
}

export function showIn(config: IllustrationConfig, breakpoint: Breakpoint, id: string): IllustrationConfig {
  return addFromBase(config, breakpoint, [id]);
}

function withoutBindingTo(content: ElementContent, id: string): ElementContent {
  if (content.type !== "line" && content.type !== "arrow") return content;
  const { startBinding, endBinding, ...rest } = content;
  return {
    ...rest,
    ...(startBinding !== undefined && startBinding !== id ? { startBinding } : {}),
    ...(endBinding !== undefined && endBinding !== id ? { endBinding } : {}),
  };
}

export function deleteElement(config: IllustrationConfig, id: string): IllustrationConfig {
  const elements: IllustrationConfig["elements"] = {};
  for (const [key, content] of Object.entries(config.elements)) {
    if (key !== id) elements[key] = withoutBindingTo(content, id);
  }
  const layouts: IllustrationConfig["layouts"] = {};
  for (const [breakpoint, layout] of Object.entries(config.layouts) as [Breakpoint, Layout][]) {
    layouts[breakpoint] = {
      ...layout,
      items: layout.items.filter((item) => item.id !== id),
      ...(layout.hidden !== undefined ? { hidden: layout.hidden.filter((hiddenId) => hiddenId !== id) } : {}),
    };
  }
  return { ...config, elements, layouts };
}

/**
 * „Löschen“ im Editor: In der Basis endgültig. In einem anderen Layout wird ein
 * Basis-Element nur ausgeblendet; ein Element, das allein dort existiert, wird gelöscht.
 */
export function removeInLayout(config: IllustrationConfig, breakpoint: Breakpoint, id: string): IllustrationConfig {
  if (breakpoint === config.base || !baseIds(config).includes(id)) return deleteElement(config, id);
  const layout = layoutOf(config, breakpoint);
  const hidden = layout.hidden ?? [];
  return withLayout(config, breakpoint, {
    ...layout,
    items: layout.items.filter((item) => item.id !== id),
    hidden: hidden.includes(id) ? hidden : [...hidden, id],
  });
}
