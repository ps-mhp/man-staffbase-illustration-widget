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

import {
  ExportedContent,
  ExportedImage,
  registerContentExport,
} from "@shared/content-export/register-content-export";

import { ILLUSTRATION_ATTRIBUTE, ILLUSTRATION_WIDGET_TAG, parseConfig } from "./model/config";
import { paragraphsOf, plainText } from "./model/text";

/**
 * Export für die PPT Engine (siehe `@shared/content-export`): Alt-Text als
 * Überschrift, die Texte in der Ebenen-Reihenfolge des Basis-Layouts als
 * Liste, dazu Hintergrund und Bilder. Läuft ohne DOM.
 */
export function exportIllustration(attributes: Readonly<Record<string, string>>): ExportedContent | null {
  const config = parseConfig(attributes[ILLUSTRATION_ATTRIBUTE]);
  if (config === null) return null;

  const layout = config.layouts[config.base];
  const items = layout?.items ?? [];
  const texts = items.map((item) => plainText(paragraphsOf(config.elements[item.id]))).filter((text) => text !== "");

  const images: ExportedImage[] = [];
  if (layout?.background?.image) images.push({ src: layout.background.image });
  for (const item of items) {
    const content = config.elements[item.id];
    if (content?.type === "image" && content.src !== "") {
      images.push(content.alt ? { src: content.src, alt: content.alt } : { src: content.src });
    }
  }

  const title = config.altText.replace(/\s+/g, " ").trim();
  const parts = [title === "" ? "" : `## ${title}`, texts.map((text) => `- ${text}`).join("\n")].filter(
    (part) => part !== "",
  );
  if (parts.length === 0 && images.length === 0) return null;
  return { markdown: parts.join("\n\n"), images };
}

registerContentExport(ILLUSTRATION_WIDGET_TAG, exportIllustration);
