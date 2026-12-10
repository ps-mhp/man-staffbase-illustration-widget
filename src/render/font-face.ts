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

import { ensureStyleElement } from "@shared/style-root";

import fontsCss from "../styles/fonts.scss";

export const FONT_STYLE_ID = "illustration-widget-fonts";

/**
 * `@font-face` in einem Shadow Root greift in Chrome nicht; die Schrift muss
 * ins Dokument (wie beim Icon-Font). Mehrfacher Aufruf ist harmlos.
 */
export function ensureFontFaces(): void {
  ensureStyleElement(null, FONT_STYLE_ID, fontsCss);
}
