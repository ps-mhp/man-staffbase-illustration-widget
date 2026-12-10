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

/** Fehler, die der Import-Dialog dem Redakteur unverändert zeigt. */
export class IdmlError extends Error {
  public override name = "IdmlError";
}

export function parseXml(text: string, name: string): Document {
  let doc: Document;
  try {
    doc = new DOMParser().parseFromString(text, "application/xml");
  } catch {
    throw new IdmlError(`${name} ist kein gültiges XML`);
  }
  if (doc.getElementsByTagName("parsererror").length > 0) throw new IdmlError(`${name} ist kein gültiges XML`);
  return doc;
}

/** Direkte Kind-Elemente, optional nur mit diesem (qualifizierten) Tag-Namen. */
export function childElements(parent: Element, tagName?: string): Element[] {
  return Array.from(parent.children).filter((child) => tagName === undefined || child.tagName === tagName);
}
