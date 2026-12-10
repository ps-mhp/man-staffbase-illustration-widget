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

import { strFromU8, unzipSync } from "fflate";

import { childElements, IdmlError, parseXml } from "./xml";

export interface IdmlLayer {
  id: string;
  name: string;
  visible: boolean;
}

export interface IdmlPackage {
  /** Reihenfolge wie in `designmap.xml`: unten → oben */
  layers: IdmlLayer[];
  spreads: Element[];
  stories: Map<string, Element>;
  styles: Document | null;
  graphic: Document | null;
}

export function readIdml(bytes: Uint8Array): IdmlPackage {
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(bytes);
  } catch {
    throw new IdmlError("Die Datei ist kein IDML-Paket (ZIP nicht lesbar).");
  }

  const read = (path: string | null): Document | null => {
    const file = path === null ? undefined : files[path];
    return file === undefined ? null : parseXml(strFromU8(file), path!);
  };

  const designmap = read("designmap.xml");
  if (designmap === null) throw new IdmlError("designmap.xml fehlt – ist das eine IDML-Datei?");
  const root = designmap.documentElement;

  const layers = childElements(root, "Layer").map((layer) => ({
    id: layer.getAttribute("Self") ?? "",
    name: layer.getAttribute("Name") ?? "",
    visible: layer.getAttribute("Visible") !== "false",
  }));

  const spreads = childElements(root, "idPkg:Spread").flatMap((ref) => {
    const spread = read(ref.getAttribute("src"))?.getElementsByTagName("Spread")[0];
    return spread === undefined ? [] : [spread];
  });

  const stories = new Map<string, Element>();
  for (const ref of childElements(root, "idPkg:Story")) {
    const story = read(ref.getAttribute("src"))?.getElementsByTagName("Story")[0];
    if (story !== undefined) stories.set(story.getAttribute("Self") ?? "", story);
  }

  return { layers, spreads, stories, styles: read("Resources/Styles.xml"), graphic: read("Resources/Graphic.xml") };
}
