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

import { strToU8, zipSync } from "fflate";

import { parseXml } from "./xml";

const NS = `xmlns:idPkg="http://ns.adobe.com/AdobeInDesign/idml/1.0/packaging" DOMVersion="18.0"`;
const XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`;

export const FIXTURE_SPREAD_PATH = "Spreads/Spread_s1.xml";

export function zipIdml(files: Record<string, string>): Uint8Array {
  return zipSync(Object.fromEntries(Object.entries(files).map(([path, text]) => [path, strToU8(text)])));
}

export function geometry(points: [number, number][]): string {
  const anchors = points
    .map(([x, y]) => `<PathPointType Anchor="${x} ${y}" LeftDirection="${x} ${y}" RightDirection="${x} ${y}"/>`)
    .join("");
  return `<Properties><PathGeometry><GeometryPathType PathOpen="false"><PathPointArray>${anchors}</PathPointArray></GeometryPathType></PathGeometry></Properties>`;
}

const box = (w: number, h: number) => geometry([[0, 0], [0, h], [w, h], [w, 0]]);

const psr = (style: string, body: string, extra = "") =>
  `<ParagraphStyleRange AppliedParagraphStyle="ParagraphStyle/${style}"${extra}>${body}</ParagraphStyleRange>`;
const csr = (body: string, extra = "", characterStyle = "$ID/[No character style]") =>
  `<CharacterStyleRange AppliedCharacterStyle="CharacterStyle/${characterStyle}"${extra}>${body}</CharacterStyleRange>`;
const content = (text: string) => `<Content>${text}</Content>`;
const storyXml = (self: string, body: string) =>
  `${XML}<idPkg:Story ${NS}><Story Self="${self}">${body}</Story></idPkg:Story>`;

const STORIES: Record<string, string> = {
  st1: psr("Head", csr(`${content("Lithium-Ionen")}<Br/>${content("Batterien")}<Br/>`)),
  st2: psr("Text", csr(content("Separator"), "", "WEISS")),
  st3: psr("Text", csr(content("Außerhalb"))),
  st4: psr("Text", csr(content("NEUERUNG: bitte prüfen"))),
  st5: psr("Text", csr(content("Unsichtbar"))),
  st6: psr(
    "Text",
    csr(content("Normal ")) + csr(content("fett"), ` FontStyle="Bold Cond" FillColor="Color/MAN-Rot"`),
    ` Justification="RightAlign"`,
  ),
};

const GRAPHIC = `${XML}<idPkg:Graphic ${NS}>
<Color Self="Color/Black" Name="Black" Space="CMYK" ColorValue="0 0 0 100"/>
<Color Self="Color/Paper" Name="Paper" Space="CMYK" ColorValue="0 0 0 0"/>
<Color Self="Color/MAN-Anthrazit" Name="MAN-Anthrazit" Space="CMYK" ColorValue="70 50 30 60"/>
<Color Self="Color/MAN-Rot" Name="MAN-Rot" Space="CMYK" ColorValue="0 100 60 0"/>
<Color Self="Color/Custom" Name="Custom" Space="CMYK" ColorValue="100 0 0 0"/>
<Color Self="Color/Web" Name="Web" Space="RGB" ColorValue="255 128 0"/>
<Tint Self="Tint/MAN-Anthrazit 40%25" TintValue="40" BaseColor="Color/MAN-Anthrazit"/>
<Swatch Self="Swatch/None" Name="None"/>
</idPkg:Graphic>`;

const STYLES = `${XML}<idPkg:Styles ${NS}>
<RootCharacterStyleGroup Self="rcsg">
<CharacterStyle Self="CharacterStyle/$ID/[No character style]" Name="$ID/[No character style]"/>
<CharacterStyle Self="CharacterStyle/WEISS" Name="WEISS" FillColor="Color/Paper"><Properties><BasedOn type="string">$ID/[No character style]</BasedOn></Properties></CharacterStyle>
</RootCharacterStyleGroup>
<RootParagraphStyleGroup Self="rpsg">
<ParagraphStyle Self="ParagraphStyle/$ID/[No paragraph style]" Name="$ID/[No paragraph style]" PointSize="12" FontStyle="Regular" Justification="LeftAlign" FillColor="Color/Black"><Properties><Leading type="enumeration">Auto</Leading></Properties></ParagraphStyle>
<ParagraphStyle Self="ParagraphStyle/Base" Name="Base" PointSize="24" FontStyle="Bold" Justification="CenterAlign"><Properties><BasedOn type="string">$ID/[No paragraph style]</BasedOn><Leading type="unit">28</Leading></Properties></ParagraphStyle>
<ParagraphStyle Self="ParagraphStyle/Text" Name="Text" PointSize="9" FontStyle="Regular Condensed"><Properties><BasedOn type="object">ParagraphStyle/Base</BasedOn><Leading type="unit">12</Leading></Properties></ParagraphStyle>
<ParagraphStyle Self="ParagraphStyle/Head" Name="Head" PointSize="22" FontStyle="Bold Condensed" FillColor="Tint/MAN-Anthrazit 40%25" Tracking="15" Justification="LeftAlign"><Properties><BasedOn type="object">ParagraphStyle/$ID/[No paragraph style]</BasedOn><Leading type="unit">26</Leading></Properties></ParagraphStyle>
<ParagraphStyle Self="ParagraphStyle/Caps" Name="Caps" Capitalization="AllCaps"><Properties><BasedOn type="object">ParagraphStyle/Text</BasedOn></Properties></ParagraphStyle>
</RootParagraphStyleGroup>
</idPkg:Styles>`;

const textFrame = (self: string, story: string, layer: string, transform: string, inner: string, extra = "") =>
  `<TextFrame Self="${self}" ParentStory="${story}" PreviousTextFrame="n" ItemLayer="${layer}" ItemTransform="${transform}"${extra}>${inner}</TextFrame>`;

export function spreadXml(body: string): string {
  return `${XML}<idPkg:Spread ${NS}><Spread Self="s1" ItemTransform="1 0 0 1 0 0"><Page Self="p1" ItemTransform="1 0 0 1 -500 -250"/>${body}</Spread></idPkg:Spread>`;
}

const SPREAD_BODY = [
  `<Rectangle Self="canvas" ItemLayer="L1" FillColor="Color/MAN-Anthrazit" StrokeColor="Swatch/None" ItemTransform="1 0 0 1 -500 -250">${box(1000, 500)}</Rectangle>`,
  `<Rectangle Self="img" ItemLayer="L2" FillColor="Swatch/None" ItemTransform="1 0 0 1 -400 -150">${box(200, 100)}<PDF Self="pdf1" ItemTransform="2 0 0 2 0 0"><Properties><GraphicBounds Left="0" Top="0" Right="100" Bottom="50"/></Properties><Link Self="lk1" LinkResourceURI="file:P:/Grafiken/eMob%20Laden.ai"/></PDF></Rectangle>`,
  `<Rectangle Self="crop" ItemLayer="L2" FillColor="Swatch/None" ItemTransform="1 0 0 1 -150 -150">${box(100, 100)}<Image Self="im1" ItemTransform="1 0 0 1 -30 0"><Properties><GraphicBounds Left="0" Top="0" Right="160" Bottom="100"/></Properties><Link Self="lk2" LinkResourceURI="file:P:/Grafiken/Legende.png"/></Image></Rectangle>`,
  textFrame("head", "st1", "L3", "1 0 0 1 -450 -230", `${box(300, 40)}<TextFramePreference VerticalJustification="TopAlign"/>`),
  textFrame(
    "sep",
    "st2",
    "L3",
    "0.8988 -0.4384 0.4384 0.8988 0 0",
    `${geometry([[-50, -10], [-50, 10], [50, 10], [50, -10]])}<TextFramePreference VerticalJustification="CenterAlign"/>`,
  ),
  textFrame("out", "st3", "L3", "1 0 0 1 700 0", box(100, 20)),
  textFrame("invisible", "st5", "L3", "1 0 0 1 0 100", box(100, 20), ` Visible="false"`),
  `<TextFrame Self="cont" ParentStory="st1" PreviousTextFrame="head" ItemLayer="L3" ItemTransform="1 0 0 1 0 150">${box(100, 20)}</TextFrame>`,
  `<Group Self="note" ItemLayer="L5" ItemTransform="1 0 0 1 0 0">${textFrame("notetext", "st4", "L3", "1 0 0 1 0 0", box(100, 20))}</Group>`,
  `<Group Self="grp" ItemLayer="L3" ItemTransform="1 0 0 1 100 0">${textFrame("grouped", "st6", "L1", "1 0 0 1 0 100", box(100, 20))}</Group>`,
  `<GraphicLine Self="line" ItemLayer="L3" StrokeColor="Color/Black" StrokeWeight="2" LeftLineEnd="None" RightLineEnd="SimpleArrowHead" ItemTransform="1 0 0 1 0 0">${geometry([[-300, 100], [-100, 100]])}</GraphicLine>`,
  `<Oval Self="dot" ItemLayer="L1" FillColor="Color/Custom" StrokeColor="Swatch/None" ItemTransform="1 0 0 1 300 100">${geometry([[25, 0], [50, 25], [25, 50], [0, 25]])}</Oval>`,
  `<Polygon Self="poly" ItemLayer="L1" FillColor="Color/MAN-Rot" StrokeColor="Color/Black" StrokeWeight="1" ItemTransform="1 0 0 1 -480 150">${geometry([[0, 0], [40, 0], [20, 40]])}</Polygon>`,
  `<Rectangle Self="guide" ItemLayer="L4" FillColor="Color/MAN-Rot" ItemTransform="1 0 0 1 0 0">${box(10, 10)}</Rectangle>`,
].join("\n");

export function fixtureFiles(): Record<string, string> {
  const designmap = `${XML}<Document ${NS} Self="d">
<Layer Self="L1" Name="HG" Visible="true"/>
<Layer Self="L2" Name="Bilder" Visible="true"/>
<Layer Self="L3" Name="Texte" Visible="true"/>
<Layer Self="L4" Name="Hilfslinien" Visible="true"/>
<Layer Self="L5" Name="NEUERUNGEN" Visible="false"/>
<idPkg:Graphic src="Resources/Graphic.xml"/>
<idPkg:Styles src="Resources/Styles.xml"/>
<idPkg:Spread src="${FIXTURE_SPREAD_PATH}"/>
${Object.keys(STORIES).map((id) => `<idPkg:Story src="Stories/Story_${id}.xml"/>`).join("\n")}
</Document>`;
  return {
    "designmap.xml": designmap,
    "Resources/Graphic.xml": GRAPHIC,
    "Resources/Styles.xml": STYLES,
    [FIXTURE_SPREAD_PATH]: spreadXml(SPREAD_BODY),
    ...Object.fromEntries(Object.entries(STORIES).map(([id, body]) => [`Stories/Story_${id}.xml`, storyXml(id, body)])),
  };
}

export const fixtureIdml = (): Uint8Array => zipIdml(fixtureFiles());

/** Ein `<Story>`-Element mit beliebigem Inhalt, für Tests von `readStory`. */
export function storyElement(body: string): Element {
  return parseXml(storyXml("test", body), "Story").getElementsByTagName("Story")[0]!;
}

export const fixtureMarkup = { psr, csr, content };
