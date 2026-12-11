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
 * Ein Icon der Bibliothek als Modell-Inhalt: liest viewBox und Pfade aus
 * `iconSvg` und legt sie in der Konfiguration ab. Die Seite zeichnet so
 * jedes Icon, ohne die Zeichnungen aller Icons (~160 KB) zu laden.
 *
 * Importiert die Zeichnungen statisch: nur aus dem nachgeladenen Editor verwenden.
 */

import { iconSvg } from "@shared/icons/icon-drawings";

import { IconContent, IconPath } from "../model/types";

const VIEW_BOX = /^<svg [^>]*viewBox="([^"]+)"[^>]*>/;
const PATH = /^<path((?:\s+[a-z-]+="[^"]*")*)\s*\/>/;
const ATTRIBUTE = /([a-z-]+)="([^"]*)"/g;
/** Die Marken-Zeichnungen liegen teils skaliert in einer Gruppe (`brand/mercedes-benz`). */
const SCALED_GROUP = /^<g transform="scale\(([\d.]+)\)">(.*)<\/g>$/;

/** Ein Pfad aus seinen Attributen; nur `d` und `fill-rule` sind bekannt. */
function pathOf(attributes: string): IconPath | null {
  const values = new Map([...attributes.matchAll(ATTRIBUTE)].map((match) => [match[1]!, match[2]!]));
  const d = values.get("d");
  const rule = values.get("fill-rule") ?? "nonzero";
  if (d === undefined || ![...values.keys()].every((name) => name === "d" || name === "fill-rule")) return null;
  if (rule !== "nonzero" && rule !== "evenodd") return null;
  return rule === "evenodd" ? { d, evenOdd: true } : { d };
}

/** Pfade einer Zeichnung, oder `null`, wenn etwas anderes darin steht. */
function pathsOf(markup: string): IconPath[] | null {
  const paths: IconPath[] = [];
  let rest = markup;
  while (rest !== "") {
    const match = PATH.exec(rest);
    const path = match === null ? null : pathOf(match[1] ?? "");
    if (match === null || path === null) return null;
    paths.push(path);
    rest = rest.slice(match[0].length);
  }
  return paths.length === 0 ? null : paths;
}

/** Teilt die viewBox durch die Skalierung: dieselbe Zeichnung ohne Gruppe. */
function unscaled(viewBox: string, scale: number): string {
  return viewBox
    .trim()
    .split(/\s+/)
    .map((value) => String(Math.round((Number(value) / scale) * 1e6) / 1e6))
    .join(" ");
}

/** viewBox und Pfade aus dem SVG von `iconSvg`; `null` bei Unbekanntem (Kreise, Drehungen …). */
export function drawingFromSvg(svg: string): Pick<IconContent, "viewBox" | "paths"> | null {
  const head = VIEW_BOX.exec(svg);
  if (head === null || !svg.endsWith("</svg>")) return null;
  let body = svg.slice(head[0].length, -"</svg>".length);
  let viewBox = head[1]!;
  const group = SCALED_GROUP.exec(body);
  if (group !== null) {
    const scale = Number(group[1]);
    if (!(scale > 0)) return null;
    viewBox = unscaled(viewBox, scale);
    body = group[2]!;
  }
  const paths = pathsOf(body);
  return paths === null ? null : { viewBox, paths };
}

/** Das Icon `id` in `color`, oder `null` für unbekannte IDs. */
export function iconContentFor(id: string, color: string): IconContent | null {
  const svg = iconSvg(id, color);
  const drawing = svg === null ? null : drawingFromSvg(svg);
  return drawing === null ? null : { type: "icon", icon: id, color, ...drawing };
}
