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

export const FONT_STYLE_ID = "illustration-widget-fonts";

let loading: Promise<void> | null = null;

/**
 * `@font-face` in einem Shadow Root greift in Chrome nicht; die Schrift muss
 * ins Dokument (wie beim Icon-Font). Die Schriftdateien stecken als data-URI
 * im Stylesheet und kommen deshalb als eigener Chunk nach. Mehrfacher Aufruf
 * ist harmlos.
 */
export function ensureFontFaces(): Promise<void> {
  loading ??= import(/* webpackChunkName: "illustration-fonts" */ "../styles/fonts.scss").then(
    ({ default: css }) => ensureStyleElement(null, FONT_STYLE_ID, css),
    (error: unknown) => {
      // Beim nächsten Aufruf neu versuchen; ohne Schrift greift der Ersatz.
      loading = null;
      console.warn("[illustration-widget] Schrift konnte nicht geladen werden.", error);
    },
  );
  return loading;
}
