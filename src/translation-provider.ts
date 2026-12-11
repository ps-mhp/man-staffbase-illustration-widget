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

import { TranslationProvider } from "@shared/translation/carriers";

import { ILLUSTRATION_ATTRIBUTE, ILLUSTRATION_WIDGET_TAG, parseConfig, serializeConfig } from "./model/config";
import { illustrationFromTranslated, illustrationToTranslatable, isTranslatedIllustrationHtml } from "./translation-payload";

/** Texte aus dem Attribut `illustration`; Geometrie und Farben reisen nicht mit. */
export const illustrationTranslationProvider: TranslationProvider = {
  id: `${ILLUSTRATION_WIDGET_TAG}/${ILLUSTRATION_ATTRIBUTE}`,
  label: "Illustration",
  ref: { tagName: ILLUSTRATION_WIDGET_TAG, attribute: ILLUSTRATION_ATTRIBUTE },

  toTranslatable: (stored) => {
    const config = parseConfig(stored);
    return config === null ? null : illustrationToTranslatable(config);
  },

  fromTranslated: (html, stored) => {
    const config = parseConfig(stored);
    return config === null ? null : serializeConfig(illustrationFromTranslated(html, config));
  },

  acceptsTranslated: isTranslatedIllustrationHtml,
};
