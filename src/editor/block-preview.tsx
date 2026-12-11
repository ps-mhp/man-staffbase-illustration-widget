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
 * Vorschau-Kachel eines Bausteins im Menü „Bausteine“: zeichnet die Teile,
 * die `blockParts` für ein Desktop-Layout baut, stark verkleinert – Formen,
 * Linien und Icons wie sie sind, Texte als Balken. So bleibt die Kachel
 * immer im Einklang mit dem eingefügten Baustein.
 */

import React, { ReactElement } from "react";

import { emptyConfig } from "../model/config";
import { ElementContent, IllustrationConfig, LayoutItem, Paragraph, ShapeContent, TextStyle } from "../model/types";
import { BlockKind, BlockParts, blockParts } from "./block-ops";

const PREVIEW_WIDTH = 56;
const PREVIEW_HEIGHT = 36;
/** Rand um den Baustein in der Kachel, in Einheiten des Bausteins. */
const PREVIEW_PAD = 12;
/** Mittlere Zeichenbreite im Verhältnis zur Schriftgröße, für die Länge der Textbalken. */
const CHAR_WIDTH = 0.55;
/** Für Absätze, deren Format fehlt. */
const DEFAULT_FONT_SIZE = 14;

const PREVIEW_CONFIG: IllustrationConfig = {
  ...emptyConfig(),
  layouts: { desktop: { width: 1000, height: 600, items: [] } },
};

const cache = new Map<BlockKind, BlockParts>();

/** Die Teile des Bausteins mit den vorgegebenen Formaten; je Art nur einmal gebaut. */
function partsOf(kind: BlockKind): BlockParts {
  const cached = cache.get(kind);
  if (cached !== undefined) return cached;
  const parts = blockParts(kind, PREVIEW_CONFIG, "desktop", { x: 0, y: 0 }, "preview", "preview")!;
  cache.set(kind, parts);
  return parts;
}

type Styles = Readonly<Record<string, TextStyle>>;

/** Je Absatz ein Balken in der Farbe des ersten Runs, so lang wie der Text etwa wäre. */
function TextBars({ item, paragraphs, align, styles }: { item: LayoutItem; paragraphs: readonly Paragraph[]; align: string; styles: Styles }): ReactElement {
  const scale = item.fontScale ?? 1;
  const lines = paragraphs.map((paragraph) => {
    const style = styles[paragraph.style];
    const fontSize = (style?.fontSize ?? DEFAULT_FONT_SIZE) * scale;
    return { paragraph, style, fontSize, lineHeight: style === undefined ? fontSize * 1.2 : style.lineHeight * scale };
  });
  const tops = lines.map((_, index) => lines.slice(0, index).reduce((sum, line) => sum + line.lineHeight, item.y));
  return (
    <g data-part="text">
      {lines.map(({ paragraph, style, fontSize, lineHeight }, index) => {
        const length = paragraph.runs.reduce((sum, run) => sum + run.text.length, 0);
        const width = Math.min(item.w, length * fontSize * CHAR_WIDTH);
        const x = align === "center" ? item.x + (item.w - width) / 2 : align === "right" ? item.x + item.w - width : item.x;
        const barHeight = fontSize * 0.7;
        const color = paragraph.runs[0]?.color ?? style?.color ?? "#000000";
        return (
          <rect
            key={index}
            x={x}
            y={tops[index]! + (lineHeight - barHeight) / 2}
            width={width}
            height={barHeight}
            rx={barHeight / 3}
            fill={color}
            opacity={0.75}
          />
        );
      })}
    </g>
  );
}

interface PartProps<C extends ElementContent> {
  item: LayoutItem;
  content: C;
  styles: Styles;
}

/** Eine Form, samt Beschriftung wie auf der Fläche: mittig in der Form. */
function PreviewShape({ item, content, styles }: PartProps<ShapeContent>): ReactElement {
  const { x, y, w, h } = item;
  const paint = {
    fill: content.fill ?? "none",
    stroke: content.stroke ?? "none",
    strokeWidth: content.stroke === undefined ? 0 : 1,
    vectorEffect: "non-scaling-stroke" as const,
    "data-part": content.type,
  };
  const shape =
    content.type === "rect" ? (
      <rect x={x} y={y} width={w} height={h} rx={content.radius ?? 0} {...paint} />
    ) : content.type === "ellipse" ? (
      <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} {...paint} />
    ) : (
      <polygon points={`${x + w / 2},${y} ${x + w},${y + h / 2} ${x + w / 2},${y + h} ${x},${y + h / 2}`} {...paint} />
    );
  const label = content.label;
  if (label === undefined || label.length === 0) return shape;
  const labelHeight = label.reduce(
    (sum, paragraph) => sum + (styles[paragraph.style]?.lineHeight ?? DEFAULT_FONT_SIZE * 1.2) * (item.fontScale ?? 1),
    0,
  );
  const labelItem: LayoutItem = { ...item, y: y + (h - labelHeight) / 2, h: labelHeight };
  return (
    <g>
      {shape}
      <TextBars item={labelItem} paragraphs={label} align="center" styles={styles} />
    </g>
  );
}

function PreviewPart({ item, content, styles }: PartProps<ElementContent>): ReactElement | null {
  const { x, y, w, h } = item;
  switch (content.type) {
    case "text":
      return <TextBars item={item} paragraphs={content.paragraphs} align={content.align} styles={styles} />;
    case "rect":
    case "ellipse":
    case "diamond":
      return <PreviewShape item={item} content={content} styles={styles} />;
    case "line":
    case "arrow":
      return (
        <polyline
          data-part={content.type}
          points={content.points.map(([px, py]) => `${x + px * w},${y + py * h}`).join(" ")}
          fill="none"
          stroke={content.stroke}
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
          strokeDasharray={content.dashed ? "3 2" : undefined}
        />
      );
    case "icon":
      return (
        <svg data-part="icon" x={x} y={y} width={w} height={h} viewBox={content.viewBox} fill={content.color}>
          {content.paths.map((path, index) => (
            <path key={index} d={path.d} fillRule={path.evenOdd ? "evenodd" : undefined} />
          ))}
        </svg>
      );
    default:
      return null;
  }
}

/** Kleine Kachel (56 × 36 px) mit der Gestalt des Bausteins; dekorativ, den Namen trägt der Menüeintrag. */
export function BlockPreview({ kind }: { kind: BlockKind }): ReactElement {
  const parts = partsOf(kind);
  const viewBox = [-PREVIEW_PAD, -PREVIEW_PAD, parts.width + 2 * PREVIEW_PAD, parts.height + 2 * PREVIEW_PAD].join(" ");
  return (
    <svg
      data-block-preview={kind}
      aria-hidden="true"
      focusable="false"
      width={PREVIEW_WIDTH}
      height={PREVIEW_HEIGHT}
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      className="shrink-0 rounded-sm border border-border bg-white"
    >
      {parts.items.map((item) => {
        const content = parts.elements[item.id];
        return content === undefined ? null : <PreviewPart key={item.id} item={item} content={content} styles={parts.textStyles} />;
      })}
    </svg>
  );
}
