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
import { HAlign, Paragraph, Run, TextStyle } from "../model/types";
import { Attrs, StyleContext, toTextStyle } from "./styles";
import { childElements } from "./xml";

export interface StoryText {
  paragraphs: Paragraph[];
  align: HAlign;
  /** nur die Formate der übernommenen Absätze */
  styles: Record<string, TextStyle>;
}

const ALIGN: Readonly<Record<string, HAlign>> = {
  LeftAlign: "left",
  LeftJustified: "left",
  FullyJustified: "left",
  ToBindingSide: "left",
  CenterAlign: "center",
  CenterJustified: "center",
  RightAlign: "right",
  RightJustified: "right",
  AwayFromBindingSide: "right",
};

function addRun(runs: Run[], run: Run): void {
  const last = runs[runs.length - 1];
  if (last !== undefined && last.color === run.color && last.bold === run.bold) {
    last.text += run.text;
  } else {
    runs.push(run);
  }
}

/**
 * Story → Absätze. Jede `ParagraphStyleRange` und jedes `<Br/>` schließt einen
 * Absatz. Aus einem Zeichenformat bleiben nur Farbe und Fett (MVP-Grenze).
 */
export function readStory(story: Element, ctx: StyleContext): StoryText {
  const paragraphs: Paragraph[] = [];
  const aligns: HAlign[] = [];
  const styleAttrs = new Map<string, Attrs>();

  for (const range of childElements(story, "ParagraphStyleRange")) {
    const attrs = ctx.paragraphStyle(range.getAttribute("AppliedParagraphStyle") ?? "");
    const style = attrs.Name ?? "Standard";
    styleAttrs.set(style, attrs);
    const align = ALIGN[range.getAttribute("Justification") ?? attrs.Justification ?? ""] ?? "left";

    let runs: Run[] = [];
    const close = () => {
      paragraphs.push({ style, runs });
      aligns.push(align);
      runs = [];
    };

    for (const characterRange of childElements(range, "CharacterStyleRange")) {
      const charAttrs = ctx.characterStyle(characterRange.getAttribute("AppliedCharacterStyle") ?? "");
      const color = ctx.swatch(characterRange.getAttribute("FillColor") ?? charAttrs.FillColor);
      const bold = /bold/i.test(characterRange.getAttribute("FontStyle") ?? charAttrs.FontStyle ?? "");
      const runOf = (node: Element): Run => ({
        text: (node.textContent ?? "").replace(/\u2028/g, "\n"),
        ...(color !== undefined ? { color } : {}),
        ...(bold ? { bold: true } : {}),
      });
      // Nur direkte Kinder: `Content` in Note, Footnote, Table oder XMLElement gehört nicht zum Fließtext.
      // Ein Hyperlink umschließt Fließtext; auch dort zählen nur seine direkten `Content`-Kinder.
      for (const node of childElements(characterRange)) {
        if (node.tagName === "Br") {
          close();
        } else if (node.tagName === "Content") {
          addRun(runs, runOf(node));
        } else if (node.tagName === "HyperlinkTextSource") {
          for (const inner of childElements(node, "Content")) addRun(runs, runOf(inner));
        }
      }
    }
    if (runs.length > 0) close();
  }

  while (paragraphs.length > 0 && paragraphText(paragraphs[paragraphs.length - 1]!).trim() === "") {
    paragraphs.pop();
    aligns.pop();
  }

  const styles: Record<string, TextStyle> = {};
  for (const paragraph of paragraphs) {
    styles[paragraph.style] ??= toTextStyle(styleAttrs.get(paragraph.style) ?? {}, ctx);
  }
  return { paragraphs, align: aligns[0] ?? "left", styles };
}
