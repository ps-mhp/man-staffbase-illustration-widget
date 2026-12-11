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

import { sampleConfig } from "../model/config.testing";
import { Paragraph, TextContent } from "../model/types";
import {
  editorText,
  ensureTextStyle,
  fontScaleOf,
  paragraphsFromScene,
  readBaseline,
  readFrameHeight,
  shownColor,
} from "./scene-text";

const config = sampleConfig();
const styles = config.textStyles;
const title = (config.elements.title as TextContent).paragraphs;

describe("Text zwischen Modell und Excalidraw", () => {
  it("schreibt je Absatz eine Zeile und zeigt die Farbe des ersten Runs oder Formats", () => {
    expect(editorText(title)).toBe("Lithium-Ionen\nAufladen schnell");
    expect(shownColor(title, styles)).toBe("#ACB1B6");
    expect(shownColor([{ style: "Text", runs: [{ text: "x", color: "#E40045" }] }], styles)).toBe("#E40045");
  });

  it("gibt unveränderten Text unverändert zurück", () => {
    expect(paragraphsFromScene(editorText(title), "#ACB1B6", title, "Text", styles)).toEqual(title);
  });

  it("behält unveränderte Zeilen und gibt neuen Zeilen Format und Farbe der Zeile an ihrer Stelle", () => {
    const colored: Paragraph[] = [{ style: "Head", runs: [{ text: "Rot", color: "#E40045" }] }];
    expect(paragraphsFromScene("Lithium-Ionen\nAufladen sehr schnell\nNeu", "#ACB1B6", title, "Text", styles)).toEqual([
      title[0],
      { style: "Text", runs: [{ text: "Aufladen sehr schnell" }] },
      { style: "Text", runs: [{ text: "Neu" }] },
    ]);
    expect(paragraphsFromScene("Rot!", "#E40045", colored, "Text", styles)).toEqual([
      { style: "Head", runs: [{ text: "Rot!", color: "#E40045" }] },
    ]);
  });

  it("färbt bei neuer Farbe alle Runs und lässt Fett stehen", () => {
    const result = paragraphsFromScene(editorText(title), "#E40045", title, "Text", styles);
    expect(result[1]).toEqual({
      style: "Text",
      runs: [{ text: "Aufladen ", color: "#E40045" }, { text: "schnell", color: "#E40045", bold: true }],
    });
  });

  it("streicht die eigene Farbe, wenn sie der des Formats entspricht", () => {
    const red: Paragraph[] = [{ style: "Text", runs: [{ text: "a", color: "#E40045" }] }];
    expect(paragraphsFromScene("a", "#000000", red, "Text", styles)).toEqual([{ style: "Text", runs: [{ text: "a" }] }]);
  });

  it("legt für leere Zeilen leere Absätze an", () => {
    expect(paragraphsFromScene("a\n\nb", "#000000", [], "Text", styles).map((p) => p.runs.length)).toEqual([1, 0, 1]);
  });

  it("rechnet den Schriftfaktor gegen das Format", () => {
    expect(fontScaleOf(14, styles.Text!)).toBeUndefined();
    expect(fontScaleOf(21, styles.Text!)).toBe(1.5);
  });

  it("sorgt für ein Textformat, auch ohne vorhandene", () => {
    expect(ensureTextStyle(styles, 30).style).toBe("Text");
    expect(ensureTextStyle({ Head: styles.Head! }, 30).style).toBe("Head");
    expect(ensureTextStyle({}, 20)).toEqual({
      textStyles: { Text: { fontSize: 20, lineHeight: 25, fontWeight: 400, color: "#000000" } },
      style: "Text",
    });
  });

  it("liest Absätze aus customData", () => {
    expect(readBaseline({ paragraphs: title })).toEqual(title);
    expect(readBaseline(undefined)).toBeUndefined();
    expect(readBaseline({ paragraphs: "x" })).toBeUndefined();
  });

  it("liest die Rahmenhöhe aus customData, nur als positive Zahl", () => {
    expect(readFrameHeight({ paragraphs: title, frameHeight: 120 })).toBe(120);
    expect(readFrameHeight({ frameHeight: "120" })).toBeUndefined();
    expect(readFrameHeight({ frameHeight: -5 })).toBeUndefined();
    expect(readFrameHeight({ frameHeight: Number.POSITIVE_INFINITY })).toBeUndefined();
    expect(readFrameHeight(null)).toBeUndefined();
  });
});
