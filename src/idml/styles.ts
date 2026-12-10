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

import { CI_COLORS, cmykToHex, mixWithWhite, rgbToHex } from "../model/colors";
import { round2 } from "../model/round";
import { TextStyle } from "../model/types";
import { childElements } from "./xml";

export type Attrs = Readonly<Record<string, string>>;

export interface StyleContext {
  swatch(ref: string | null | undefined): string | undefined;
  paragraphStyle(ref: string): Attrs;
  characterStyle(ref: string): Attrs;
}

type Kind = "ParagraphStyle" | "CharacterStyle";

interface RawStyle {
  attrs: Record<string, string>;
  basedOn: string | null;
}

function readStyleTable(doc: Document | null, kind: Kind): Map<string, RawStyle> {
  const table = new Map<string, RawStyle>();
  if (doc === null) return table;
  for (const element of Array.from(doc.getElementsByTagName(kind))) {
    const attrs: Record<string, string> = {};
    for (const attr of Array.from(element.attributes)) attrs[attr.name] = attr.value;
    const properties = childElements(element, "Properties")[0];
    const leading = properties === undefined ? undefined : childElements(properties, "Leading")[0];
    if (leading !== undefined) attrs.Leading = leading.textContent?.trim() ?? "";
    const based = properties === undefined ? undefined : childElements(properties, "BasedOn")[0]?.textContent?.trim();
    // `BasedOn` steht mal als „ParagraphStyle/X“ (type="object"), mal nur als „X“ (type="string").
    const basedOn = based ? (based.startsWith(`${kind}/`) ? based : `${kind}/${based}`) : null;
    table.set(attrs.Self ?? "", { attrs, basedOn });
  }
  return table;
}

/** Löst die `BasedOn`-Kette auf; das eigene Format gewinnt. */
function resolve(table: Map<string, RawStyle>, ref: string): Attrs {
  const chain: Record<string, string>[] = [];
  const seen = new Set<string>();
  let current: string | null = ref;
  while (current !== null && !seen.has(current)) {
    seen.add(current);
    const style = table.get(current);
    if (style === undefined) break;
    chain.unshift(style.attrs);
    current = style.basedOn;
  }
  return Object.assign({}, ...chain) as Attrs;
}

function colorHex(color: Element): string | undefined {
  const ci = CI_COLORS[color.getAttribute("Name") ?? ""];
  if (ci !== undefined) return ci;
  const values = (color.getAttribute("ColorValue") ?? "").trim().split(/\s+/).map(Number);
  if (!values.every(Number.isFinite)) return undefined;
  const [a = 0, b = 0, c = 0, d = 0] = values;
  switch (color.getAttribute("Space")) {
    case "CMYK":
      return values.length === 4 ? cmykToHex(a, b, c, d) : undefined;
    case "RGB":
      return values.length === 3 ? rgbToHex(a, b, c) : undefined;
    default:
      return undefined;
  }
}

function readSwatches(graphic: Document | null): Map<string, string> {
  const swatches = new Map<string, string>();
  if (graphic === null) return swatches;
  for (const color of Array.from(graphic.getElementsByTagName("Color"))) {
    const self = color.getAttribute("Self");
    const hex = colorHex(color);
    if (self !== null && hex !== undefined) swatches.set(self, hex);
  }
  for (const tint of Array.from(graphic.getElementsByTagName("Tint"))) {
    const self = tint.getAttribute("Self");
    const base = swatches.get(tint.getAttribute("BaseColor") ?? "");
    const value = Number(tint.getAttribute("TintValue"));
    // TintValue -1 heißt in InDesign „volle Farbe“.
    if (self !== null && base !== undefined && Number.isFinite(value)) {
      swatches.set(self, value < 0 ? base : mixWithWhite(base, value));
    }
  }
  return swatches;
}

export function createStyleContext(styles: Document | null, graphic: Document | null): StyleContext {
  const swatches = readSwatches(graphic);
  const paragraphs = readStyleTable(styles, "ParagraphStyle");
  const characters = readStyleTable(styles, "CharacterStyle");
  return {
    swatch: (ref) => (ref === null || ref === undefined ? undefined : swatches.get(ref)),
    paragraphStyle: (ref) => resolve(paragraphs, ref),
    characterStyle: (ref) => resolve(characters, ref),
  };
}

const num = (value: string | undefined): number => (value === undefined || value === "" ? NaN : Number(value));

/** Absatzformat → Textstil. Die Schriftfamilie wird verworfen (MAN Europe Condensed, E11). */
export function toTextStyle(attrs: Attrs, ctx: StyleContext): TextStyle {
  const size = num(attrs.PointSize);
  const fontSize = Number.isFinite(size) && size > 0 ? size : 12;
  const leading = num(attrs.Leading);
  const tracking = num(attrs.Tracking);
  return {
    fontSize,
    lineHeight: round2(Number.isFinite(leading) && leading > 0 ? leading : fontSize * 1.2),
    fontWeight: /bold/i.test(attrs.FontStyle ?? "") ? 700 : 400,
    color: ctx.swatch(attrs.FillColor) ?? "#000000",
    ...(Number.isFinite(tracking) && tracking !== 0 ? { letterSpacing: tracking / 1000 } : {}),
    ...(attrs.Capitalization === "AllCaps" ? { uppercase: true } : {}),
  };
}
