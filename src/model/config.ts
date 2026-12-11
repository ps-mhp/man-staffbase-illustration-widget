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

import { decodePayload, encodePayload, isPayload } from "@shared/payload";

import { Breakpoint, IllustrationConfig, Layout } from "./types";

export const ILLUSTRATION_ATTRIBUTE = "illustration";
export const ILLUSTRATION_WIDGET_TAG = "illustration-widget";
export const DEFAULT_MOBILE_BELOW = 600;

export function emptyConfig(): IllustrationConfig {
  return {
    version: 1,
    base: "desktop",
    elements: {},
    layouts: {},
    textStyles: {},
    fallback: "scale",
    mobileBelow: DEFAULT_MOBILE_BELOW,
    altText: "",
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isLayout = (value: unknown): value is Layout =>
  isRecord(value) && typeof value.width === "number" && typeof value.height === "number" && Array.isArray(value.items);

function baseOf(value: unknown, layouts: Partial<Record<Breakpoint, Layout>>): Breakpoint {
  if ((value === "desktop" || value === "mobile") && layouts[value] !== undefined) return value;
  if (layouts.desktop !== undefined) return "desktop";
  return layouts.mobile !== undefined ? "mobile" : "desktop";
}

/**
 * Liest das Attribut `illustration`. Ohne `b64:`-Präfix gilt der Wert als
 * rohes JSON. Läuft auch in der DOM-losen Sandbox des Content-Exports.
 */
export function parseConfig(raw: unknown): IllustrationConfig | null {
  // `parseAttributes` liefert je nach Inhalt auch Zahl oder Wahrheitswert.
  if (typeof raw !== "string" || raw.trim() === "") return null;
  const text = isPayload(raw) ? decodePayload(raw) : raw;
  if (text === null) return null;

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(data) || data.version !== 1 || !isRecord(data.elements) || !isRecord(data.layouts)) return null;

  const layouts: Partial<Record<Breakpoint, Layout>> = {};
  for (const breakpoint of ["desktop", "mobile"] as const) {
    const layout = data.layouts[breakpoint];
    if (isLayout(layout)) layouts[breakpoint] = layout;
  }

  return {
    version: 1,
    base: baseOf(data.base, layouts),
    elements: data.elements as IllustrationConfig["elements"],
    layouts,
    textStyles: isRecord(data.textStyles) ? (data.textStyles as IllustrationConfig["textStyles"]) : {},
    fallback: data.fallback === "link" ? "link" : "scale",
    mobileBelow:
      typeof data.mobileBelow === "number" && data.mobileBelow > 0 ? data.mobileBelow : DEFAULT_MOBILE_BELOW,
    altText: typeof data.altText === "string" ? data.altText : "",
  };
}

export function serializeConfig(config: IllustrationConfig): string {
  return encodePayload(JSON.stringify(config));
}
