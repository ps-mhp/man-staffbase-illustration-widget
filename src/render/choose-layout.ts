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

import { paragraphsOf } from "../model/text";
import { Breakpoint, IllustrationConfig, Layout } from "../model/types";

/** Kleinste Schrift, die im Frontend noch lesbar sein muss. */
export const MIN_FONT_PX = 11;

export interface LayoutChoice {
  mode: "inline" | "link";
  breakpoint: Breakpoint;
  layout: Layout;
}

/** Kleinste Schriftgröße im Layout (Format × fontScale), `null` ohne Text. */
export function smallestFontPx(config: IllustrationConfig, layout: Layout): number | null {
  let smallest = Infinity;
  for (const item of layout.items) {
    for (const paragraph of paragraphsOf(config.elements[item.id])) {
      const style = config.textStyles[paragraph.style];
      if (style !== undefined) smallest = Math.min(smallest, style.fontSize * (item.fontScale ?? 1));
    }
  }
  return smallest === Infinity ? null : smallest;
}

/** Breite, unter der die kleinste Schrift kleiner als `MIN_FONT_PX` würde. */
export function minWidthFor(config: IllustrationConfig, layout: Layout): number {
  const smallest = smallestFontPx(config, layout);
  return smallest === null ? 0 : (layout.width * MIN_FONT_PX) / smallest;
}

/**
 * Wählt das Layout nach der Breite des Widgets (nicht des Fensters).
 * Breite 0 heißt „noch nicht gemessen“: dann Desktop und kein Link.
 */
export function chooseLayout(config: IllustrationConfig, width: number): LayoutChoice | null {
  const { desktop, mobile } = config.layouts;
  const measured = width > 0;
  const useMobile = mobile !== undefined && (desktop === undefined || (measured && width < config.mobileBelow));
  const layout = useMobile ? mobile : desktop;
  if (layout === undefined) return null;
  const tooNarrow = measured && width < minWidthFor(config, layout);
  return {
    mode: config.fallback === "link" && tooNarrow ? "link" : "inline",
    breakpoint: useMobile ? "mobile" : "desktop",
    layout,
  };
}
