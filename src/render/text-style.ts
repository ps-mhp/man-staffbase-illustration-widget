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

import { CSSProperties } from "react";

import { safeColor } from "../model/colors";
import { round2 } from "../model/round";
import { Run, TextStyle } from "../model/types";

/** Inline-Stil eines Absatzes; die Werte stammen aus den Daten (`textStyles`). */
export function paragraphStyle(style: TextStyle | undefined, scale: number): CSSProperties {
  if (style === undefined) return {};
  return {
    fontSize: `${round2(style.fontSize * scale)}px`,
    lineHeight: `${round2(style.lineHeight * scale)}px`,
    fontWeight: style.fontWeight,
    color: safeColor(style.color),
    letterSpacing: style.letterSpacing ? `${style.letterSpacing}em` : undefined,
    textTransform: style.uppercase ? "uppercase" : undefined,
  };
}

/** Abweichungen eines Runs vom Absatzformat. */
export function runStyle(run: Run): CSSProperties {
  return { color: safeColor(run.color), fontWeight: run.bold ? 700 : undefined };
}
