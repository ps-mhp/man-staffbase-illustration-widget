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

import React, { createContext, ReactElement, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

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
import { fitTextScale, TextMeasure } from "./text-fit";
import { paragraphStyle, runStyle } from "./text-style";

export interface IllustrationSvgProps {
  config: IllustrationConfig;
  layout: Layout;
  className?: string;
  /** Vorschau (Kachel): für Screenreader ausgeblendet, der Link trägt den Namen. */
  decorative?: boolean;
  /** Feste Maße in px statt 100 % Breite (Vollbild-Overlay). */
  naturalSize?: boolean;
  /** Inhaltssprache (BCP 47) für die Silbentrennung; ohne gilt die Sprache der Seite. */
  lang?: string;
}

type TextStyles = Readonly<Record<string, TextStyle>>;

interface TextBoxProps {
  item: LayoutItem;
  paragraphs: readonly Paragraph[];
  align: HAlign;
  vAlign: VAlign;
  styles: TextStyles;
}

interface TextEnvironment {
  lang: string | undefined;
  /** Zählt hoch, wenn sich die Schrift-Metrik geändert haben kann (Schrift geladen, wieder sichtbar). */
  measureVersion: number;
}

const TextEnvironmentContext = createContext<TextEnvironment>({ lang: undefined, measureVersion: 0 });

/**
 * Maße in Nutzereinheiten: `client*`/`offset*`/`scroll*` sind Layoutmaße und
 * von der viewBox-Skalierung (einer Transformation) unberührt.
 */
function measureText(box: HTMLElement, content: HTMLElement): TextMeasure | null {
  const boxWidth = box.clientWidth;
  const boxHeight = box.clientHeight;
  if (boxWidth === 0 || boxHeight === 0) return null;
  return { boxWidth, boxHeight, contentWidth: content.scrollWidth, contentHeight: content.offsetHeight };
}

/**
 * Text als HTML in `foreignObject`: bricht um, bleibt auswählbar und durchsuchbar.
 * Übersetzungen sind oft länger als der Rahmen; der Text wird dann bis
 * MIN_TEXT_FIT verkleinert und läuft danach sichtbar über (nie abschneiden).
 */
function TextBox({ item, paragraphs, align, vAlign, styles }: TextBoxProps): ReactElement {
  const { lang, measureVersion } = useContext(TextEnvironmentContext);
  const boxRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(1);
  const scale = item.fontScale ?? 1;

  // Ein Mess-Durchlauf je Änderung, synchron vor dem Zeichnen: kein Flackern.
  useLayoutEffect(() => {
    const box = boxRef.current;
    const content = contentRef.current;
    if (box === null || content === null) return;
    const apply = (factor: number) => {
      Array.from(content.children).forEach((node, index) => {
        const paragraph = paragraphs[index];
        if (!(node instanceof HTMLElement) || paragraph === undefined) return;
        const style = paragraphStyle(styles[paragraph.style], scale * factor);
        node.style.fontSize = String(style.fontSize ?? "");
        node.style.lineHeight = String(style.lineHeight ?? "");
      });
    };
    const factor = fitTextScale((candidate) => {
      apply(candidate);
      return measureText(box, content);
    });
    // Probewerte durch das Ergebnis ersetzen; React rendert danach dieselben Werte.
    apply(factor);
    setFit(factor);
  }, [paragraphs, styles, scale, item.w, item.h, measureVersion]);

  return (
    <foreignObject x={item.x} y={item.y} width={item.w} height={item.h} overflow="visible">
      <div
        ref={boxRef}
        className={`illustration__text illustration__text--${vAlign}`}
        style={{ textAlign: align }}
        lang={lang}
      >
        <div ref={contentRef} className="illustration__content">
          {paragraphs.map((paragraph, index) => (
            <p key={index} className="illustration__p" style={paragraphStyle(styles[paragraph.style], scale * fit)}>
              {paragraph.runs.map((run, runIndex) => (
                <span key={runIndex} style={runStyle(run)}>
                  {run.text}
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>
    </foreignObject>
  );
}

/**
 * Anlass zum Neu-Einpassen: Schriften fertig geladen (`document.fonts.ready`,
 * `loadingdone`) oder Grafik aus `display: none` wieder sichtbar. Reine
 * Größenänderungen zählen nicht: Der Inhalt des `foreignObject` wird in
 * Nutzereinheiten gesetzt, die viewBox skaliert nur.
 */
function useMeasureVersion(svgRef: React.RefObject<SVGSVGElement | null>): number {
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const fonts = typeof document === "undefined" ? undefined : document.fonts;
    if (fonts === undefined) return undefined;
    let active = true;
    const bump = () => {
      if (active) setVersion((value) => value + 1);
    };
    void fonts.ready.then(bump);
    fonts.addEventListener("loadingdone", bump);
    return () => {
      active = false;
      fonts.removeEventListener("loadingdone", bump);
    };
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (svg === null || typeof ResizeObserver === "undefined") return undefined;
    let visible = true;
    const observer = new ResizeObserver(([entry]) => {
      const now = (entry?.contentRect.width ?? 0) > 0;
      if (now && !visible) setVersion((value) => value + 1);
      visible = now;
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, [svgRef]);

  return version;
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
export function IllustrationSvg({
  config,
  layout,
  className,
  decorative,
  naturalSize,
  lang,
}: IllustrationSvgProps): ReactElement {
  const { background } = layout;
  // Ohne Alt-Text hätte das Bild keinen Namen; dann wie die Vorschau ausblenden.
  const label = decorative ? "" : config.altText.trim();
  const svgRef = useRef<SVGSVGElement>(null);
  const measureVersion = useMeasureVersion(svgRef);
  const environment = useMemo(() => ({ lang, measureVersion }), [lang, measureVersion]);
  return (
    <svg
      ref={svgRef}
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
      <TextEnvironmentContext.Provider value={environment}>
        {layout.items.map((item) => (
          <Item key={item.id} item={item} config={config} />
        ))}
      </TextEnvironmentContext.Provider>
    </svg>
  );
}
