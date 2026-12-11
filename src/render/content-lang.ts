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

/** Sprachkennung nach BCP 47, grob: Sprache und optionale Teile mit Bindestrich. */
const LANGUAGE_TAG = /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i;

/**
 * Staffbase liefert `contentLanguage` als `de_DE`; `lang` erwartet BCP 47
 * (`de-DE`). Leer oder unbrauchbar → `undefined`, dann gilt die Sprache der Seite.
 */
export function contentLang(contentLanguage: string | undefined): string | undefined {
  const tag = (contentLanguage ?? "").trim().replace(/_/g, "-");
  return LANGUAGE_TAG.test(tag) ? tag : undefined;
}
