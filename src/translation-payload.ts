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
 * Wie die Texte der Illustration durch Staffbases Inhaltsübersetzung reisen.
 *
 * `POST /api/translations` übersetzt Textknoten und lässt Attribute
 * unangetastet. Die Texte stecken aber im Attribut `illustration` — sie
 * werden deshalb in ein kleines Dokument verpackt (je Absatz ein `<p>` mit
 * `data-id`/`data-p`, je Run ein `<span>`) und danach wieder herausgelesen.
 * Vorbild: `hotspot-image-widget/src/translation-payload.ts`.
 */

import { paragraphsOf, paragraphText } from "./model/text";
import { ElementContent, IllustrationConfig, Paragraph } from "./model/types";

const MARKER = "data-illustration";

/** Text mit `\n` als Textknoten und `<br>`; das Maskieren übernimmt der Browser. */
function appendText(parent: HTMLElement, text: string): void {
  text.split("\n").forEach((line, index) => {
    if (index > 0) parent.append(document.createElement("br"));
    if (line !== "") parent.append(document.createTextNode(line));
  });
}

function field(attributes: Record<string, string>): HTMLParagraphElement {
  const p = document.createElement("p");
  for (const [name, value] of Object.entries(attributes)) p.setAttribute(name, value);
  return p;
}

export function illustrationToTranslatable(config: IllustrationConfig): string | null {
  const root = document.createElement("div");
  root.setAttribute(MARKER, "1");

  if (config.altText.trim() !== "") {
    const p = field({ "data-field": "alt" });
    appendText(p, config.altText);
    root.append(p);
  }

  for (const [id, content] of Object.entries(config.elements)) {
    paragraphsOf(content).forEach((paragraph, index) => {
      if (paragraphText(paragraph).trim() === "") return;
      const p = field({ "data-id": id, "data-p": String(index) });
      for (const run of paragraph.runs) {
        const span = document.createElement("span");
        appendText(span, run.text);
        p.append(span);
      }
      root.append(p);
    });
    if (content.type === "image" && content.alt.trim() !== "") {
      const p = field({ "data-id": id, "data-field": "alt" });
      appendText(p, content.alt);
      root.append(p);
    }
  }

  return root.children.length === 0 ? null : root.outerHTML;
}

/** Text eines Knotens, `<br>` als `\n`. */
function textOf(node: Node): string {
  let text = "";
  node.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) text += child.textContent ?? "";
    else if (child.nodeName === "BR") text += "\n";
    else text += textOf(child);
  });
  return text;
}

/**
 * Gleiche Zahl an Spans: Text je Run ersetzen, Farbe und Fett bleiben.
 * Sonst hat die Übersetzung die Runs umgebaut; dann ein Run mit den
 * Eigenschaften des ersten.
 */
function translateParagraph(paragraph: Paragraph, node: Element): Paragraph {
  const spans = Array.from(node.children).filter((child) => child.nodeName === "SPAN");
  if (spans.length === paragraph.runs.length) {
    return {
      ...paragraph,
      runs: paragraph.runs.map((run, index) => {
        const span = spans[index];
        return span === undefined ? run : { ...run, text: textOf(span) };
      }),
    };
  }
  const [first] = paragraph.runs;
  return { ...paragraph, runs: [{ ...first, text: textOf(node) }] };
}

export function illustrationFromTranslated(html: string, config: IllustrationConfig): IllustrationConfig {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const nodes = new Map<string, Element>();
  doc.querySelectorAll("p[data-p], p[data-field]").forEach((node) => {
    const key = node.getAttribute("data-p") ?? node.getAttribute("data-field") ?? "";
    nodes.set(`${node.getAttribute("data-id") ?? ""}|${key}`, node);
  });

  const translateAll = (id: string, paragraphs: Paragraph[]): Paragraph[] =>
    paragraphs.map((paragraph, index) => {
      const node = nodes.get(`${id}|${index}`);
      return node === undefined ? paragraph : translateParagraph(paragraph, node);
    });

  const translateContent = (id: string, content: ElementContent): ElementContent => {
    switch (content.type) {
      case "text":
        return { ...content, paragraphs: translateAll(id, content.paragraphs) };
      case "rect":
      case "ellipse":
      case "diamond":
        return content.label === undefined ? content : { ...content, label: translateAll(id, content.label) };
      case "image": {
        const node = nodes.get(`${id}|alt`);
        return node === undefined ? content : { ...content, alt: textOf(node) };
      }
      default:
        return content;
    }
  };

  const altNode = nodes.get("|alt");
  return {
    ...config,
    altText: altNode === undefined ? config.altText : textOf(altNode),
    elements: Object.fromEntries(
      Object.entries(config.elements).map(([id, content]) => [id, translateContent(id, content)]),
    ),
  };
}

/** Nur das eigene Paket: ein Element mit `data-illustration="1"`, nicht bloß das Wort im Text. */
export function isTranslatedIllustrationHtml(html: string): boolean {
  if (!html.includes(MARKER)) return false;
  const doc = new DOMParser().parseFromString(html, "text/html");
  return doc.querySelector(`[${MARKER}="1"]`) !== null;
}
