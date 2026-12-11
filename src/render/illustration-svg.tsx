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

import React, { ReactElement } from "react";

import { round2 } from "../model/round";
import {
  HAlign,
  IllustrationConfig,
  ImageContent,
  Layout,
  LayoutItem,
  LineContent,
  Paragraph,
  ShapeContent,
  TextStyle,
  VAlign,
} from "../model/types";
import { arrowHead, Vec } from "./arrow";
import { paragraphStyle, runStyle } from "./text-style";

export interface IllustrationSvgProps {
  config: IllustrationConfig;
  layout: Layout;
  className?: string;
  /** Vorschau (Kachel): für Screenreader ausgeblendet, der Link trägt den Namen. */
  decorative?: boolean;
  /** Feste Maße in px statt 100 % Breite (Vollbild-Overlay). */
  naturalSize?: boolean;
}

type TextStyles = Readonly<Record<string, TextStyle>>;

interface TextBoxProps {
  item: LayoutItem;
  paragraphs: readonly Paragraph[];
  align: HAlign;
  vAlign: VAlign;
  styles: TextStyles;
}

/** Text als HTML in `foreignObject`: bricht um, bleibt auswählbar und durchsuchbar. */
function TextBox({ item, paragraphs, align, vAlign, styles }: TextBoxProps): ReactElement {
  const scale = item.fontScale ?? 1;
  return (
    <foreignObject x={item.x} y={item.y} width={item.w} height={item.h}>
      <div className={`illustration__text illustration__text--${vAlign}`} style={{ textAlign: align }}>
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="illustration__p" style={paragraphStyle(styles[paragraph.style], scale)}>
            {paragraph.runs.map((run, runIndex) => (
              <span key={runIndex} style={runStyle(run)}>
                {run.text}
              </span>
            ))}
          </p>
        ))}
      </div>
    </foreignObject>
  );
}

function Shape({ item, shape, styles }: { item: LayoutItem; shape: ShapeContent; styles: TextStyles }): ReactElement {
  const paint = { fill: shape.fill ?? "none", stroke: shape.stroke ?? "none", strokeWidth: shape.strokeWidth ?? 0 };
  const cx = round2(item.x + item.w / 2);
  const cy = round2(item.y + item.h / 2);
  let body: ReactElement;
  if (shape.type === "ellipse") {
    body = <ellipse cx={cx} cy={cy} rx={round2(item.w / 2)} ry={round2(item.h / 2)} {...paint} />;
  } else if (shape.type === "diamond") {
    const points = `${cx},${item.y} ${item.x + item.w},${cy} ${cx},${item.y + item.h} ${item.x},${cy}`;
    body = <polygon points={points} {...paint} />;
  } else {
    body = <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={shape.radius} {...paint} />;
  }
  return (
    <>
      {body}
      {shape.label !== undefined && shape.label.length > 0 && (
        <TextBox item={item} paragraphs={shape.label} align="center" vAlign="middle" styles={styles} />
      )}
    </>
  );
}

function Line({ item, line }: { item: LayoutItem; line: LineContent }): ReactElement | null {
  const points = line.points.map(([px, py]): Vec => [round2(item.x + px * item.w), round2(item.y + py * item.h)]);
  const [first, second] = points;
  const last = points.at(-1);
  const beforeLast = points.at(-2);
  if (first === undefined || second === undefined || last === undefined || beforeLast === undefined) return null;

  const d = points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x} ${y}`).join(" ");
  const size = Math.max(6, line.strokeWidth * 4);
  const dash = line.dashed ? `${line.strokeWidth * 3} ${line.strokeWidth * 2}` : undefined;
  return (
    <>
      <path d={d} fill="none" stroke={line.stroke} strokeWidth={line.strokeWidth} strokeDasharray={dash} />
      {line.startArrow && <polygon points={arrowHead(first, second, size)} fill={line.stroke} />}
      {line.endArrow && <polygon points={arrowHead(last, beforeLast, size)} fill={line.stroke} />}
    </>
  );
}

function Picture({ item, image }: { item: LayoutItem; image: ImageContent }): ReactElement | null {
  if (image.src === "") return null;
  return (
    <image
      href={image.src}
      x={item.x}
      y={item.y}
      width={item.w}
      height={item.h}
      preserveAspectRatio="xMidYMid meet"
    />
  );
}

function Item({ item, config }: { item: LayoutItem; config: IllustrationConfig }): ReactElement | null {
  const content = config.elements[item.id];
  if (content === undefined) return null;

  let body: ReactElement | null;
  switch (content.type) {
    case "text":
      body = (
        <TextBox
          item={item}
          paragraphs={content.paragraphs}
          align={content.align}
          vAlign={content.vAlign}
          styles={config.textStyles}
        />
      );
      break;
    case "line":
    case "arrow":
      body = <Line item={item} line={content} />;
      break;
    case "image":
      body = <Picture item={item} image={content} />;
      break;
    default:
      body = <Shape item={item} shape={content} styles={config.textStyles} />;
  }

  const transform = item.rotation
    ? `rotate(${item.rotation} ${round2(item.x + item.w / 2)} ${round2(item.y + item.h / 2)})`
    : undefined;
  return (
    <g data-id={item.id} transform={transform}>
      {body}
    </g>
  );
}

/** Ein Layout als SVG; ohne Excalidraw, damit die Leseansicht klein bleibt. */
export function IllustrationSvg({ config, layout, className, decorative, naturalSize }: IllustrationSvgProps): ReactElement {
  const { background } = layout;
  // Ohne Alt-Text hätte das Bild keinen Namen; dann wie die Vorschau ausblenden.
  const label = decorative ? "" : config.altText.trim();
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={["illustration__svg", className].filter(Boolean).join(" ")}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      style={naturalSize ? { width: `${layout.width}px`, height: `${layout.height}px` } : undefined}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      {background?.color && (
        <rect className="illustration__bg" width={layout.width} height={layout.height} fill={background.color} />
      )}
      {background?.image && (
        <image href={background.image} width={layout.width} height={layout.height} preserveAspectRatio="xMidYMid slice" />
      )}
      {layout.items.map((item) => (
        <Item key={item.id} item={item} config={config} />
      ))}
    </svg>
  );
}
