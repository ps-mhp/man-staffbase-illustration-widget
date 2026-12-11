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

export type Breakpoint = "desktop" | "mobile";

export interface Run {
  text: string;
  color?: string;
  bold?: boolean;
}

export interface Paragraph {
  style: string;
  runs: Run[];
}

export interface TextStyle {
  fontSize: number;
  lineHeight: number;
  fontWeight: 400 | 700;
  color: string;
  /** em */
  letterSpacing?: number;
  uppercase?: boolean;
}

export type HAlign = "left" | "center" | "right";
export type VAlign = "top" | "middle" | "bottom";

export interface TextContent {
  type: "text";
  paragraphs: Paragraph[];
  align: HAlign;
  vAlign: VAlign;
}

export interface ShapeContent {
  type: "rect" | "ellipse" | "diamond";
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  radius?: number;
  label?: Paragraph[];
}

export interface LineContent {
  type: "line" | "arrow";
  /** 0..1 relativ zur Box des LayoutItems */
  points: [number, number][];
  stroke: string;
  strokeWidth: number;
  dashed?: boolean;
  startArrow?: boolean;
  endArrow?: boolean;
  startBinding?: string;
  endBinding?: string;
  /**
   * Verlauf: gerade Strecken zwischen den Punkten oder rechtwinklig (nur
   * Pfeile, wie Excalidraw `elbowed`; die Ecken stehen in `points`, die Seite
   * rundet sie wie Excalidraw). Fehlt der Wert, ist der Verbinder gerade.
   */
  routing?: "straight" | "elbow";
}

export interface ImageContent {
  type: "image";
  /** Medien-URL, nie dataURL; leer, solange keine Datei zugeordnet ist */
  src: string;
  alt: string;
}

/** Ein Pfad einer Icon-Zeichnung; `evenOdd` steht für `fill-rule="evenodd"`. */
export interface IconPath {
  d: string;
  evenOdd?: boolean;
}

/**
 * Ein Icon aus `@shared/icons`. Die Zeichnung (viewBox und Pfade) wird beim
 * Einfügen aus der Bibliothek kopiert: Die Seite zeichnet sie, ohne die
 * Zeichnungen aller Icons zu laden. Dekorativ, ohne eigenen Alt-Text.
 */
export interface IconContent {
  type: "icon";
  /** ID in `@shared/icons`, etwa `craft/truck` */
  icon: string;
  color: string;
  /** Koordinaten der Zeichnung, etwa `0 0 16 16` */
  viewBox: string;
  paths: IconPath[];
}

export type ElementContent = TextContent | ShapeContent | LineContent | ImageContent | IconContent;

export interface LayoutItem {
  id: string;
  /** ungedrehte Box, links oben, in px der Zeichenfläche */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Grad, um den Mittelpunkt der Box */
  rotation: number;
  fontScale?: number;
  /** Gruppen wie in Excalidraw, innerste zuerst; gehören zum Layout. Die Seite ignoriert sie. */
  groupIds?: string[];
  /** Im Editor gesperrt (nicht wähl- und verschiebbar). Die Seite ignoriert es. */
  locked?: boolean;
}

export interface Layout {
  width: number;
  height: number;
  background?: { color?: string; image?: string };
  /** Reihenfolge = Ebenen, unten → oben */
  items: LayoutItem[];
  /** nur Nicht-Basis-Layouts: bewusst ausgeblendete Element-IDs */
  hidden?: string[];
}

export interface IllustrationConfig {
  version: 1;
  base: Breakpoint;
  elements: Record<string, ElementContent>;
  layouts: Partial<Record<Breakpoint, Layout>>;
  textStyles: Record<string, TextStyle>;
  fallback: "scale" | "link";
  mobileBelow: number;
  altText: string;
}
