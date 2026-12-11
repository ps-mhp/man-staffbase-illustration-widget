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
 * Bausteine: fertige Infografik-Vorlagen als reine Funktionen auf dem Modell.
 * Ein Baustein besteht nur aus dem, was das Modell speichert und die Seite
 * zeichnet (Text, Formen mit Beschriftung, Linien, Pfeile, Icons). Alle Teile
 * bekommen eine gemeinsame neue Gruppe; Texte laufen über die Formate der
 * Grafik (`Infografik_Head`/`Infografik_Text`, wie der IDML-Import sie mit
 * den Web-Größen anlegt) und gehen so in die Übersetzung.
 *
 * Größe: Jeder Baustein hat eine Wunschbreite und wird höchstens so breit wie
 * das Layout abzüglich Rand. Schrittkette, Zeitstrahl und Vergleich stellen
 * sich in schmalen Layouts (Mobil) untereinander, statt die Schrift zu
 * verkleinern.
 *
 * Importiert die Icon-Zeichnungen statisch: nur aus dem nachgeladenen Editor verwenden.
 */

import { CI_COLORS } from "../model/colors";
import { round2 } from "../model/round";
import {
  Breakpoint,
  ElementContent,
  IconContent,
  IllustrationConfig,
  LayoutItem,
  LineContent,
  Paragraph,
  Run,
  ShapeContent,
  TextContent,
  TextStyle,
} from "../model/types";
import { iconContentFor } from "./icon-drawing";

export type BlockKind = "kennzahl" | "schrittkette" | "zeitstrahl" | "legende" | "callout" | "icon-kachel" | "vergleich";

export interface BlockInfo {
  kind: BlockKind;
  label: string;
  /** Tooltip im Menü. */
  description: string;
}

/** Die Bausteine in der Reihenfolge der Spec. */
export const BLOCKS: readonly BlockInfo[] = [
  { kind: "kennzahl", label: "Kennzahl", description: "Große Zahl mit Beschriftung" },
  { kind: "schrittkette", label: "Schrittkette", description: "Drei nummerierte Schritte mit Pfeilen" },
  { kind: "zeitstrahl", label: "Zeitstrahl", description: "Linie mit vier Marken, Datum und Text" },
  { kind: "legende", label: "Legende", description: "Drei Farbpunkte mit Text" },
  { kind: "callout", label: "Callout", description: "Hinweis im Rahmen mit Pfeil" },
  { kind: "icon-kachel", label: "Icon-Kachel", description: "Icon mit Überschrift und Text auf einer Kachel" },
  { kind: "vergleich", label: "Vergleich", description: "Zwei Spalten mit Überschrift und Punkten" },
];

export const BLOCK_HEAD = "Infografik_Head";
export const BLOCK_TEXT = "Infografik_Text";

const ANTHRAZIT = CI_COLORS["MAN-Anthrazit"]!;
const RED = CI_COLORS["MAN-Rot"]!;
const BLUE = CI_COLORS["MAN-Blau"]!;
const GREEN = CI_COLORS["MAN-Gruen"]!;
const SILVER = CI_COLORS["MAN-Silber"]!;
const PAPER = CI_COLORS.Paper!;

/**
 * Neue Formate wie der IDML-Import: Web-Größe aus `MAN_WEB_SIZES`, Zeilenhöhe
 * 1,2 × Schriftgröße (`toTextStyle` ohne Durchschuss), Farbe MAN-Anthrazit.
 */
const NEW_STYLES: Readonly<Record<typeof BLOCK_HEAD | typeof BLOCK_TEXT, TextStyle>> = {
  [BLOCK_HEAD]: { fontSize: 28, lineHeight: 33.6, fontWeight: 700, color: ANTHRAZIT },
  [BLOCK_TEXT]: { fontSize: 14, lineHeight: 16.8, fontWeight: 400, color: ANTHRAZIT },
};

/** „Infografik_Head“, „Infografik Head“, „infografik-head“ … gelten als dasselbe Format. */
const normalized = (name: string): string => name.toLowerCase().replace(/[^a-zäöüß0-9]/g, "");

function findStyle(textStyles: Readonly<Record<string, TextStyle>>, wanted: string): string | undefined {
  if (textStyles[wanted] !== undefined) return wanted;
  return Object.keys(textStyles).find((name) => normalized(name) === normalized(wanted));
}

export interface BlockStyles {
  textStyles: Record<string, TextStyle>;
  /** Name des Formats für Überschriften und Zahlen. */
  head: string;
  /** Name des Formats für Fließtext. */
  text: string;
}

/** Die Formate der Grafik für Bausteine: vorhandene nutzen, fehlende anlegen. */
export function blockStyles(textStyles: Readonly<Record<string, TextStyle>>): BlockStyles {
  const next: Record<string, TextStyle> = { ...textStyles };
  const ensure = (wanted: typeof BLOCK_HEAD | typeof BLOCK_TEXT): string => {
    const found = findStyle(next, wanted);
    if (found !== undefined) return found;
    next[wanted] = NEW_STYLES[wanted];
    return wanted;
  };
  const text = ensure(BLOCK_TEXT);
  const head = ensure(BLOCK_HEAD);
  return { textStyles: next, head, text };
}

/** ID des `index`-ten Teils; nie mit reservierter Endung (`__label`). */
export const blockId = (base: string, index: number): string => `${base}-${index}`;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Ein Teil eines Bausteins vor dem Einsetzen. */
interface Part {
  id: string;
  content: ElementContent;
  box: Box;
  fontScale?: number;
}

interface StyleRef {
  name: string;
  style: TextStyle;
}

interface BuildContext {
  id: (index: number) => string;
  head: StyleRef;
  text: StyleRef;
  /** Breite für den Baustein: Wunschbreite, höchstens die verfügbare Breite. */
  width: number;
}

interface BlockDefinition {
  /** Wunschbreite in px. */
  preferred: number;
  build: (context: BuildContext) => Part[];
}

const para = (style: StyleRef, text: string, extra: Omit<Run, "text"> = {}): Paragraph => ({
  style: style.name,
  runs: [{ text, ...extra }],
});

const text = (paragraphs: Paragraph[], align: TextContent["align"] = "left", vAlign: TextContent["vAlign"] = "top"): TextContent => ({
  type: "text",
  paragraphs,
  align,
  vAlign,
});

const dot = (fill: string, label?: Paragraph[]): ShapeContent => ({
  type: "ellipse",
  fill,
  ...(label !== undefined ? { label } : {}),
});

/** Gerade Linie oder Pfeil über die Box; `points` relativ zur Box wie im Modell. */
function stroke(type: LineContent["type"], points: [number, number][], color: string, extra: Partial<LineContent> = {}): LineContent {
  return { type, points, stroke: color, strokeWidth: 2, ...extra };
}

const HORIZONTAL: [number, number][] = [[0, 0], [1, 0]];
const VERTICAL: [number, number][] = [[0, 0], [0, 1]];

/** Höhe von `lines` Zeilen im Format, aufgerundet auf ganze px. */
const linesHeight = (style: StyleRef, lines: number, scale = 1): number => Math.ceil(lines * style.style.lineHeight * scale);

const box = (x: number, y: number, w: number, h: number): Box => ({ x: round2(x), y: round2(y), w: round2(Math.max(0, w)), h: round2(Math.max(0, h)) });

// ── Kennzahl ──────────────────────────────────────────────────────────────

/** Die Zahl steht im Kopfformat in doppelter Größe. */
const NUMBER_SCALE = 2;

function kennzahl({ id, head, text: body, width }: BuildContext): Part[] {
  const numberHeight = linesHeight(head, 1, NUMBER_SCALE);
  return [
    { id: id(0), content: text([para(head, "75 %", { color: RED })], "center"), box: box(0, 0, width, numberHeight), fontScale: NUMBER_SCALE },
    { id: id(1), content: text([para(body, "Kennzahl")], "center"), box: box(0, numberHeight + 4, width, linesHeight(body, 1)) },
  ];
}

// ── Schrittkette ──────────────────────────────────────────────────────────

const STEP_CIRCLE = 56;
const STEP_ARROW = 32;
/** Darunter stehen die Schritte untereinander. */
const STEPS_COMPACT_BELOW = 480;

function stepTexts(body: StyleRef): Paragraph[][] {
  return [1, 2, 3].map((step) => [para(body, `Schritt ${step}`, { bold: true }), para(body, "Beschreibung")]);
}

function schrittkette({ id, head, text: body, width }: BuildContext): Part[] {
  const circle = (index: number, x: number, y: number): Part => ({
    id: id(index),
    content: dot(RED, [para(head, String(index + 1), { color: PAPER })]),
    box: box(x, y, STEP_CIRCLE, STEP_CIRCLE),
  });
  const arrow = (index: number, area: Box, points: [number, number][]): Part => ({
    id: id(6 + index),
    content: stroke("arrow", points, ANTHRAZIT, { endArrow: true, startBinding: id(index), endBinding: id(index + 1) }),
    box: area,
  });
  const textHeight = linesHeight(body, 2);
  const paragraphs = stepTexts(body);
  if (width < STEPS_COMPACT_BELOW) {
    const pitch = STEP_CIRCLE + STEP_ARROW;
    const left = STEP_CIRCLE + 16;
    return [
      ...[0, 1, 2].map((index) => circle(index, 0, index * pitch)),
      ...paragraphs.map((lines, index) => ({
        id: id(3 + index),
        content: text(lines, "left", "middle"),
        box: box(left, index * pitch + (STEP_CIRCLE - textHeight) / 2, width - left, textHeight),
      })),
      ...[0, 1].map((index) => arrow(index, box(STEP_CIRCLE / 2, index * pitch + STEP_CIRCLE, 0, STEP_ARROW), VERTICAL)),
    ];
  }
  const column = width / 3;
  const left = (index: number): number => round2(column * (index + 0.5) - STEP_CIRCLE / 2);
  return [
    ...[0, 1, 2].map((index) => circle(index, left(index), 0)),
    ...paragraphs.map((lines, index) => ({
      id: id(3 + index),
      content: text(lines, "center"),
      box: box(column * index + 8, STEP_CIRCLE + 12, column - 16, textHeight),
    })),
    // Pfeile von Kreisrand zu Kreisrand auf Höhe der Mitten, wie Excalidraw gebundene Pfeile anlegt (Abstand 0).
    ...[0, 1].map((index) =>
      arrow(index, box(left(index) + STEP_CIRCLE, STEP_CIRCLE / 2, left(index + 1) - left(index) - STEP_CIRCLE, 0), HORIZONTAL),
    ),
  ];
}

// ── Zeitstrahl ────────────────────────────────────────────────────────────

const MARKER = 16;
const TIMELINE_COMPACT_BELOW = 520;
const YEARS = ["2024", "2025", "2026", "2027"];

function zeitstrahl({ id, head, text: body, width }: BuildContext): Part[] {
  const dateHeight = linesHeight(head, 1);
  const textHeight = linesHeight(body, 2);
  const marker = (index: number, x: number, y: number): Part => ({ id: id(5 + index), content: dot(RED), box: box(x, y, MARKER, MARKER) });
  if (width < TIMELINE_COMPACT_BELOW) {
    const row = dateHeight + 4 + textHeight + 16;
    const left = MARKER + 16;
    const markerTop = (dateHeight - MARKER) / 2;
    return [
      ...YEARS.map((year, index) => ({
        id: id(index),
        content: text([para(head, year)]),
        box: box(left, index * row, width - left, dateHeight),
      })),
      { id: id(4), content: stroke("line", VERTICAL, ANTHRAZIT), box: box(MARKER / 2, markerTop + MARKER / 2, 0, 3 * row) },
      ...YEARS.map((_, index) => marker(index, 0, index * row + markerTop)),
      ...YEARS.map((_, index) => ({
        id: id(9 + index),
        content: text([para(body, "Meilenstein")]),
        box: box(left, index * row + dateHeight + 4, width - left, textHeight),
      })),
    ];
  }
  const column = width / 4;
  const lineY = dateHeight + 12 + MARKER / 2;
  return [
    ...YEARS.map((year, index) => ({
      id: id(index),
      content: text([para(head, year)], "center"),
      box: box(column * index, 0, column, dateHeight),
    })),
    { id: id(4), content: stroke("line", HORIZONTAL, ANTHRAZIT), box: box(0, lineY, width, 0) },
    ...YEARS.map((_, index) => marker(index, column * (index + 0.5) - MARKER / 2, lineY - MARKER / 2)),
    ...YEARS.map((_, index) => ({
      id: id(9 + index),
      content: text([para(body, "Meilenstein")], "center"),
      box: box(column * index + 8, lineY + MARKER / 2 + 12, column - 16, textHeight),
    })),
  ];
}

// ── Legende ───────────────────────────────────────────────────────────────

const LEGEND_DOT = 14;
const LEGEND_COLORS = [RED, BLUE, GREEN];

function legende({ id, text: body, width }: BuildContext): Part[] {
  const row = Math.max(LEGEND_DOT, linesHeight(body, 1));
  const pitch = row + 8;
  const left = LEGEND_DOT + 8;
  return [
    ...LEGEND_COLORS.map((color, index) => ({
      id: id(index),
      content: dot(color),
      box: box(0, index * pitch + (row - LEGEND_DOT) / 2, LEGEND_DOT, LEGEND_DOT),
    })),
    ...LEGEND_COLORS.map((_, index) => ({
      id: id(3 + index),
      content: text([para(body, `Kategorie ${index + 1}`)], "left", "middle"),
      box: box(left, index * pitch, width - left, row),
    })),
  ];
}

// ── Callout ───────────────────────────────────────────────────────────────

const CALLOUT_PADDING = 16;
const CALLOUT_ARROW = 56;
const FRAME_RADIUS = 8;

function callout({ id, text: body, width }: BuildContext): Part[] {
  const height = linesHeight(body, 2) + 2 * CALLOUT_PADDING;
  const frame: ShapeContent = {
    type: "rect",
    fill: PAPER,
    stroke: ANTHRAZIT,
    strokeWidth: 2,
    radius: FRAME_RADIUS,
    label: [para(body, "Hinweis", { bold: true }), para(body, "Beschreibung")],
  };
  // Der Pfeil zielt durch die Mitte des Rahmens (Bindung mit Fokus 0) und beginnt an dessen unterem Rand.
  const end = { x: Math.round(width * 0.2), y: height + CALLOUT_ARROW };
  const center = { x: width / 2, y: height / 2 };
  const startX = round2(center.x + ((end.x - center.x) * (height - center.y)) / (end.y - center.y));
  return [
    { id: id(0), content: frame, box: box(0, 0, width, height) },
    {
      id: id(1),
      content: stroke("arrow", [[1, 0], [0, 1]], ANTHRAZIT, { endArrow: true, startBinding: id(0) }),
      box: box(end.x, height, startX - end.x, CALLOUT_ARROW),
    },
  ];
}

// ── Icon-Kachel ───────────────────────────────────────────────────────────

export const BLOCK_ICON = "craft/truck";
const ICON_SIZE = 48;
const TILE_PADDING = 24;

/** Breite und Höhe im Seitenverhältnis der viewBox, die längere Seite `size` (wie `addIcon`). */
function iconSize(viewBox: string, size: number): { w: number; h: number } {
  const [, , width = 1, height = 1] = viewBox.trim().split(/[\s,]+/).map(Number);
  if (!(width > 0) || !(height > 0)) return { w: size, h: size };
  const scale = size / Math.max(width, height);
  return { w: round2(width * scale), h: round2(height * scale) };
}

function iconKachel({ id, head, text: body, width }: BuildContext): Part[] {
  const icon: IconContent | null = iconContentFor(BLOCK_ICON, RED);
  const inner = width - 2 * TILE_PADDING;
  const size = icon === null ? { w: 0, h: 0 } : iconSize(icon.viewBox, ICON_SIZE);
  const headTop = TILE_PADDING + (icon === null ? 0 : ICON_SIZE + 16);
  const headHeight = linesHeight(head, 1);
  const textTop = headTop + headHeight + 8;
  const textHeight = linesHeight(body, 2);
  const tile: ShapeContent = { type: "rect", fill: PAPER, stroke: SILVER, strokeWidth: 1, radius: FRAME_RADIUS };
  return [
    { id: id(0), content: tile, box: box(0, 0, width, textTop + textHeight + TILE_PADDING) },
    ...(icon === null ? [] : [{ id: id(1), content: icon, box: box(TILE_PADDING, TILE_PADDING, size.w, size.h) }]),
    { id: id(2), content: text([para(head, "Überschrift")]), box: box(TILE_PADDING, headTop, inner, headHeight) },
    { id: id(3), content: text([para(body, "Beschreibung")]), box: box(TILE_PADDING, textTop, inner, textHeight) },
  ];
}

// ── Vergleich ─────────────────────────────────────────────────────────────

const COMPARE_GAP = 32;
const COMPARE_DOT = 10;
const COMPARE_COMPACT_BELOW = 440;
const COMPARE_COLUMNS = [
  { title: "Variante A", color: RED },
  { title: "Variante B", color: BLUE },
];

/** Eine Spalte: Überschrift, farbige Linie darunter, drei Punkte mit Text. */
function compareColumn(context: BuildContext, column: number, x: number, y: number, width: number): Part[] {
  const { id, head, text: body } = context;
  const { title, color } = COMPARE_COLUMNS[column]!;
  const first = column * 8;
  const headHeight = linesHeight(head, 1);
  const rowHeight = linesHeight(body, 1);
  const top = y + headHeight + 8 + 16;
  const rows = [0, 1, 2];
  return [
    { id: id(first), content: text([para(head, title)]), box: box(x, y, width, headHeight) },
    { id: id(first + 1), content: stroke("line", HORIZONTAL, color), box: box(x, y + headHeight + 8, width, 0) },
    ...rows.map((row) => ({
      id: id(first + 2 + row),
      content: dot(color),
      box: box(x, top + row * (rowHeight + 8) + (rowHeight - COMPARE_DOT) / 2, COMPARE_DOT, COMPARE_DOT),
    })),
    ...rows.map((row) => ({
      id: id(first + 5 + row),
      content: text([para(body, `Merkmal ${row + 1}`)], "left", "middle"),
      box: box(x + COMPARE_DOT + 8, top + row * (rowHeight + 8), width - COMPARE_DOT - 8, rowHeight),
    })),
  ];
}

function vergleich(context: BuildContext): Part[] {
  const { width, head, text: body } = context;
  if (width < COMPARE_COMPACT_BELOW) {
    const columnHeight = linesHeight(head, 1) + 8 + 16 + 3 * linesHeight(body, 1) + 2 * 8;
    return [...compareColumn(context, 0, 0, 0, width), ...compareColumn(context, 1, 0, columnHeight + 24, width)];
  }
  const column = (width - COMPARE_GAP) / 2;
  return [...compareColumn(context, 0, 0, 0, column), ...compareColumn(context, 1, column + COMPARE_GAP, 0, column)];
}

const DEFINITIONS: Readonly<Record<BlockKind, BlockDefinition>> = {
  kennzahl: { preferred: 240, build: kennzahl },
  schrittkette: { preferred: 720, build: schrittkette },
  zeitstrahl: { preferred: 800, build: zeitstrahl },
  legende: { preferred: 220, build: legende },
  callout: { preferred: 300, build: callout },
  "icon-kachel": { preferred: 240, build: iconKachel },
  vergleich: { preferred: 640, build: vergleich },
};

// ── Einsetzen ─────────────────────────────────────────────────────────────

/** Rand zum Layout: 5 % der Breite, höchstens 32 px. */
export const blockMargin = (layoutWidth: number): number => Math.min(32, layoutWidth * 0.05);

export interface BlockParts {
  elements: Record<string, ElementContent>;
  /** In Ebenen-Reihenfolge, links oben an `origin`. */
  items: LayoutItem[];
  textStyles: Record<string, TextStyle>;
  width: number;
  height: number;
}

/**
 * Die Teile des Bausteins `kind` für das Layout `breakpoint`, ihre linke obere
 * Ecke an `origin`; alle in der Gruppe `groupId`. `null` ohne Layout.
 */
export function blockParts(
  kind: BlockKind,
  config: IllustrationConfig,
  breakpoint: Breakpoint,
  origin: { x: number; y: number },
  idBase: string,
  groupId: string,
): BlockParts | null {
  const layout = config.layouts[breakpoint];
  if (layout === undefined) return null;
  const styles = blockStyles(config.textStyles);
  const definition = DEFINITIONS[kind];
  const available = layout.width - 2 * blockMargin(layout.width);
  const parts = definition.build({
    id: (index) => blockId(idBase, index),
    head: { name: styles.head, style: styles.textStyles[styles.head]! },
    text: { name: styles.text, style: styles.textStyles[styles.text]! },
    width: Math.max(1, Math.min(definition.preferred, available)),
  });
  // Auf die tatsächliche Box der Teile beziehen: `origin` ist ihre linke obere Ecke.
  const left = Math.min(...parts.map((part) => part.box.x));
  const top = Math.min(...parts.map((part) => part.box.y));
  const width = round2(Math.max(...parts.map((part) => part.box.x + part.box.w)) - left);
  const height = round2(Math.max(...parts.map((part) => part.box.y + part.box.h)) - top);
  const items = parts.map(
    (part): LayoutItem => ({
      id: part.id,
      x: round2(origin.x + part.box.x - left),
      y: round2(origin.y + part.box.y - top),
      w: part.box.w,
      h: part.box.h,
      rotation: 0,
      ...(part.fontScale !== undefined ? { fontScale: part.fontScale } : {}),
      groupIds: [groupId],
    }),
  );
  return {
    elements: Object.fromEntries(parts.map((part) => [part.id, part.content])),
    items,
    textStyles: styles.textStyles,
    width,
    height,
  };
}

const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), Math.max(min, max));

export interface AddBlockOptions {
  /** Grundlage der IDs der Teile (`blockId`). */
  idBase: string;
  /** Die neue Gruppe aller Teile. */
  groupId: string;
  /** Etwa die Mitte des sichtbaren Bereichs; ohne die Mitte des Layouts. */
  center?: { x: number; y: number };
}

/** Fügt den Baustein zuoberst ein, um `center` und ganz in der Fläche. */
export function addBlock(
  config: IllustrationConfig,
  breakpoint: Breakpoint,
  kind: BlockKind,
  { idBase, groupId, center }: AddBlockOptions,
): IllustrationConfig {
  const layout = config.layouts[breakpoint];
  const measured = blockParts(kind, config, breakpoint, { x: 0, y: 0 }, idBase, groupId);
  if (layout === undefined || measured === null) return config;
  const middle = center ?? { x: layout.width / 2, y: layout.height / 2 };
  const origin = {
    x: round2(clamp(middle.x - measured.width / 2, 0, layout.width - measured.width)),
    y: round2(clamp(middle.y - measured.height / 2, 0, layout.height - measured.height)),
  };
  const parts = blockParts(kind, config, breakpoint, origin, idBase, groupId)!;
  return {
    ...config,
    elements: { ...config.elements, ...parts.elements },
    textStyles: parts.textStyles,
    layouts: { ...config.layouts, [breakpoint]: { ...layout, items: [...layout.items, ...parts.items] } },
  };
}
