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

import React, {
  createContext,
  ReactElement,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { safeColor } from "../model/colors";
import { round2 } from "../model/round";
import {
  HAlign,
  IconContent,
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
import { arrowHead, elbowPath, Vec } from "./arrow";
import { fitTextScale, minTextFit, TextFit, TextMeasure } from "./text-fit";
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
  /** Meldet nach jedem Einpassen, wie viele Texte verkleinert wurden bzw. überlaufen (Vorschau im Editor). */
  onFitChange?: (summary: FitSummary) => void;
}

export interface FitSummary {
  shrunk: number;
  overflowing: number;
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
  /** Gezeichnete Breite / Layoutbreite; `undefined` solange unbekannt */
  screenScale: number | undefined;
  report: (id: string, fit: TextFit | null) => void;
}

const TextEnvironmentContext = createContext<TextEnvironment>({
  lang: undefined,
  measureVersion: 0,
  screenScale: undefined,
  report: () => undefined,
});

const NO_FIT: TextFit = { factor: 1, overflow: false };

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
  const { lang, measureVersion, screenScale, report } = useContext(TextEnvironmentContext);
  const boxRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<TextFit>(NO_FIT);
  const scale = item.fontScale ?? 1;
  const smallestFont = Math.min(...paragraphs.map((paragraph) => styles[paragraph.style]?.fontSize ?? Infinity));
  // Gerundet, damit nicht jede Pixeländerung der Breite neu einpasst.
  const minFactor = Math.round(minTextFit(Number.isFinite(smallestFont) ? smallestFont * scale : undefined, screenScale) * 1000) / 1000;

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
    const result = fitTextScale((candidate) => {
      apply(candidate);
      return measureText(box, content);
    }, minFactor);
    // Probewerte durch das Ergebnis ersetzen; React rendert danach dieselben Werte.
    apply(result.factor);
    setFit((current) =>
      current.factor === result.factor && current.overflow === result.overflow ? current : result,
    );
    report(item.id, result);
  }, [paragraphs, styles, scale, item.id, item.w, item.h, measureVersion, minFactor, report]);

  useEffect(() => () => report(item.id, null), [item.id, report]);

  return (
    <foreignObject
      x={item.x}
      y={item.y}
      width={item.w}
      height={item.h}
      overflow="visible"
      data-fit={fit.factor < 1 ? round2(fit.factor) : undefined}
      data-overflow={fit.overflow ? "true" : undefined}
    >
      <div
        ref={boxRef}
        className={`illustration__text illustration__text--${vAlign}`}
        style={{ textAlign: align }}
        lang={lang}
      >
        <div ref={contentRef} className="illustration__content">
          {paragraphs.map((paragraph, index) => (
            <p key={index} className="illustration__p" style={paragraphStyle(styles[paragraph.style], scale * fit.factor)}>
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
 * Größenänderungen ändern den Umbruch nicht (der Inhalt des `foreignObject`
 * wird in Nutzereinheiten gesetzt, die viewBox skaliert nur), wohl aber die
 * Untergrenze fürs Verkleinern; dafür liefert der Hook die gezeichnete Breite.
 */
function useMeasureVersion(svgRef: React.RefObject<SVGSVGElement | null>): [number, number] {
  const [version, setVersion] = useState(0);
  const [width, setWidth] = useState(0);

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

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (svg === null) return undefined;
    // clientWidth statt getBoundingClientRect: Letzteres enthält CSS-`zoom` von
    // Vorfahren (Editor-Vorschau), clientWidth und ResizeObserver nicht
    // (CSS Viewport 1, „zoom“). So gilt die 11-px-Grenze wie auf der Seite.
    setWidth(svg.clientWidth);
    if (typeof ResizeObserver === "undefined") return undefined;
    let visible = true;
    const observer = new ResizeObserver(([entry]) => {
      const now = entry?.contentRect.width ?? 0;
      if (now > 0 && !visible) setVersion((value) => value + 1);
      visible = now > 0;
      setWidth(Math.round(now));
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, [svgRef]);

  return [version, width];
}

/** Sammelt das Ergebnis aller Texte und meldet die Summe einmal je Durchlauf. */
function useFitReport(onFitChange: ((summary: FitSummary) => void) | undefined) {
  const fits = useRef(new Map<string, TextFit>());
  const scheduled = useRef(false);
  const last = useRef<FitSummary | null>(null);
  const callback = useRef(onFitChange);
  callback.current = onFitChange;
  // Nach dem Abbau (z. B. Wechsel Grafik ↔ Kachel) würden die Abmeldungen der
  // Texte „0/0“ melden und den Stand der neuen Instanz überschreiben.
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  return useCallback((id: string, fit: TextFit | null) => {
    if (fit === null) fits.current.delete(id);
    else fits.current.set(id, fit);
    if (scheduled.current) return;
    scheduled.current = true;
    queueMicrotask(() => {
      scheduled.current = false;
      const all = Array.from(fits.current.values());
      const summary = {
        shrunk: all.filter((fit) => fit.factor < 1 && !fit.overflow).length,
        overflowing: all.filter((fit) => fit.overflow).length,
      };
      if (!alive.current) return;
      if (last.current?.shrunk === summary.shrunk && last.current.overflowing === summary.overflowing) return;
      last.current = summary;
      callback.current?.(summary);
    });
  }, []);
}

function Shape({ item, shape, styles }: { item: LayoutItem; shape: ShapeContent; styles: TextStyles }): ReactElement {
  const paint = { fill: safeColor(shape.fill) ?? "none", stroke: safeColor(shape.stroke) ?? "none", strokeWidth: shape.strokeWidth ?? 0 };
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

/** Vorgabe für Linien ohne gültige Farbe, wie Excalidraws erste Linienfarbe. */
const DEFAULT_STROKE = "#000000";

function Line({ item, line }: { item: LayoutItem; line: LineContent }): ReactElement | null {
  const points = line.points.map(([px, py]): Vec => [round2(item.x + px * item.w), round2(item.y + py * item.h)]);
  const [first, second] = points;
  const last = points.at(-1);
  const beforeLast = points.at(-2);
  if (first === undefined || second === undefined || last === undefined || beforeLast === undefined) return null;

  const d =
    line.routing === "elbow"
      ? elbowPath(points)
      : points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x} ${y}`).join(" ");
  const size = Math.max(6, line.strokeWidth * 4);
  const dash = line.dashed ? `${line.strokeWidth * 3} ${line.strokeWidth * 2}` : undefined;
  const stroke = safeColor(line.stroke) ?? DEFAULT_STROKE;
  return (
    <>
      <path d={d} fill="none" stroke={stroke} strokeWidth={line.strokeWidth} strokeDasharray={dash} />
      {line.startArrow && <polygon points={arrowHead(first, second, size)} fill={stroke} />}
      {line.endArrow && <polygon points={arrowHead(last, beforeLast, size)} fill={stroke} />}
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

/** Gespeichert wird nur, was die Konfiguration selbst prüft; ein beschädigtes Icon fällt weg. */
const isDrawable = (icon: IconContent): boolean =>
  typeof icon.viewBox === "string" &&
  Array.isArray(icon.paths) &&
  icon.paths.every((path) => typeof path?.d === "string");

/**
 * Ein Icon aus seiner gespeicherten Zeichnung, als verschachteltes SVG in der
 * Box; ohne die Icon-Bibliothek. Dekorativ: den Namen trägt der Alt-Text.
 */
function Icon({ item, icon }: { item: LayoutItem; icon: IconContent }): ReactElement | null {
  if (!isDrawable(icon)) return null;
  return (
    <svg
      x={item.x}
      y={item.y}
      width={item.w}
      height={item.h}
      viewBox={icon.viewBox}
      preserveAspectRatio="xMidYMid meet"
      fill={safeColor(icon.color)}
      aria-hidden
    >
      {icon.paths.map((path, index) => (
        <path key={index} d={path.d} fillRule={path.evenOdd === true ? "evenodd" : undefined} />
      ))}
    </svg>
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
    case "icon":
      body = <Icon item={item} icon={content} />;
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
  onFitChange,
}: IllustrationSvgProps): ReactElement {
  const { background } = layout;
  const backgroundColor = safeColor(background?.color);
  // Ohne Alt-Text hätte das Bild keinen Namen; dann wie die Vorschau ausblenden.
  const label = decorative ? "" : config.altText.trim();
  const svgRef = useRef<SVGSVGElement>(null);
  const [measureVersion, renderedWidth] = useMeasureVersion(svgRef);
  const report = useFitReport(onFitChange);
  const screenScale = renderedWidth > 0 && layout.width > 0 ? renderedWidth / layout.width : undefined;
  const environment = useMemo(
    () => ({ lang, measureVersion, screenScale, report }),
    [lang, measureVersion, screenScale, report],
  );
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
      {backgroundColor !== undefined && (
        <rect className="illustration__bg" width={layout.width} height={layout.height} fill={backgroundColor} />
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
