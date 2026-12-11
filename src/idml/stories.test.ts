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

import { paragraphText } from "../model/text";
import { fixtureIdml, fixtureMarkup, storyElement } from "./fixture.testing";
import { readIdml } from "./package";
import { readStory } from "./stories";
import { createStyleContext } from "./styles";

const { psr, csr, content } = fixtureMarkup;
const pkg = readIdml(fixtureIdml());
const ctx = createStyleContext(pkg.styles, pkg.graphic);

describe("readStory", () => {
  it("trennt Absätze an <Br/> und verwirft leere am Ende", () => {
    const story = readStory(pkg.stories.get("st1")!, ctx);
    expect(story.paragraphs).toEqual([
      { style: "Head", runs: [{ text: "Lithium-Ionen" }] },
      { style: "Head", runs: [{ text: "Batterien" }] },
    ]);
    expect(story.align).toBe("left");
    expect(Object.keys(story.styles)).toEqual(["Head"]);
  });

  it("nimmt die Farbe aus dem Zeichenformat und die Ausrichtung aus dem Erbe", () => {
    const story = readStory(pkg.stories.get("st2")!, ctx);
    expect(story.paragraphs).toEqual([{ style: "Text", runs: [{ text: "Separator", color: "#FFFFFF" }] }]);
    expect(story.align).toBe("center");
  });

  it("übernimmt lokale Farbe, Fett und Ausrichtung", () => {
    const story = readStory(pkg.stories.get("st6")!, ctx);
    expect(story.paragraphs).toEqual([
      { style: "Text", runs: [{ text: "Normal " }, { text: "fett", color: "#E40045", bold: true }] },
    ]);
    expect(story.align).toBe("right");
  });

  it("fasst gleich formatierte Runs zusammen und macht aus U+2028 einen Zeilenumbruch", () => {
    const story = readStory(storyElement(psr("Text", csr(content("a\u2028b")) + csr(content("c")))), ctx);
    expect(story.paragraphs).toEqual([{ style: "Text", runs: [{ text: "a\nbc" }] }]);
  });

  it("übernimmt keinen Text aus verschachtelten Elementen wie Notizen", () => {
    const note = `<Note>${psr("Text", csr(content("Notiz")))}</Note>`;
    const story = readStory(storyElement(psr("Text", csr(`${content("a")}${note}${content("b")}`))), ctx);
    expect(story.paragraphs).toEqual([{ style: "Text", runs: [{ text: "ab" }] }]);
  });

  it("behält leere Absätze zwischen Text", () => {
    const story = readStory(storyElement(psr("Text", csr(`${content("a")}<Br/><Br/>${content("b")}`))), ctx);
    expect(story.paragraphs.map((p) => p.runs.length)).toEqual([1, 0, 1]);
  });
  it("übernimmt den Text in Hyperlinks, aber nur deren direkte Content-Kinder", () => {
    const link = `<HyperlinkTextSource Self="h1">${content("Link")}<Note>${content("Notiz")}</Note></HyperlinkTextSource>`;
    const story = readStory(storyElement(psr("Text", csr(`${content("a")}${link}${content("b")}`))), ctx);
    expect(story.paragraphs.map(paragraphText)).toEqual(["aLinkb"]);
  });
});
