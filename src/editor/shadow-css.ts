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
 * Excalidraws Stylesheet im Shadow Root des Config-Modals. Dort trifft
 * `:root` nichts: Ohne die z-index-Variablen (`--zIndex-layerUI`,
 * `--zIndex-wysiwyg` …) läge die UI, die Texteingabe und das Kontextmenü
 * hinter der Zeichenfläche. Deshalb gelten diese Regeln am Shadow Host.
 */

/**
 * `:root`, optional mit Schreibrichtung (auch in Anführungszeichen, wie
 * Minifizierer sie schreiben); nicht `.root` oder `--root-…`.
 */
const ROOT = /(?<![\w-]):root(?:\[dir=(["']?)(ltr|rtl)\1\])?(?![\w-])/g;

/**
 * Excalidraw setzt `dir` am `<html>` der Seite, den Host erreicht das nicht.
 * Links nach rechts gilt deshalb, solange der Host nicht ausdrücklich `rtl`
 * ist (der Editor ist deutsch); Regeln für rechts nach links nur dann.
 */
const HOST: Readonly<Record<string, string>> = {
  "": ":host",
  ltr: ":host(:not([dir=rtl]))",
  rtl: ":host([dir=rtl])",
};

/** Schreibt `:root`-Selektoren auf `:host` um. */
export function hostScopedCss(css: string): string {
  return css.replace(ROOT, (_match, _quote, dir: string | undefined) => HOST[dir ?? ""]);
}
