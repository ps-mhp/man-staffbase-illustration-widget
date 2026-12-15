# Richtlijnen voor infographics (InDesign en Editor)

De teksten in een infographic blijven echte teksten: ze worden samen met de pagina
vertaald en in het lettertype van de pagina gezet. Om ervoor te zorgen dat dit er in elke taal
goed uitziet, dient u bij het opmaken van de infographic de volgende richtlijnen in acht te nemen.

## Tekstkaders

- **Laat ruimte over.** Maak elk tekstkader minstens 30 % breder
  en hoger dan de Duitse tekst nodig heeft. Vertalingen zijn vaak langer
  (Frans, Spaans, Italiaans tot ongeveer +30 %), Duitse
  samenstellingen bestaan uit lange afzonderlijke woorden.
- **Pas kaders niet aan de tekst aan.** Gebruik in InDesign
  niet **Object → Aanpassen → Kader aanpassen aan inhoud**. Gebruik de
  **automatische aanpassing** (tekstkaderopties) alleen in
  de groeirichting, bijvoorbeeld „alleen hoogte“ met een vaste bovenrand.
- **Geen handmatige regeleinden in de lopende tekst.** Een regeleinde met
  Shift+Enter is alleen geschikt voor de Duitse versie en staat in elke
  vertaling op de verkeerde plaats. Laat de tekst in het kader
  regeleinden maken; nieuwe alinea’s (Enter) zijn prima.
- **Houd afstand.** Plaats labels niet te dicht bij andere
  elementen of tegen de rand van de afbeelding. Een langere tekst heeft ruimte nodig om
  uit te breiden: bovengelijkgestelde tekst breidt zich naar beneden uit, ondergelijkgestelde
  naar boven, en gecentreerde tekst in beide richtingen.

## Tekst die vertaald moet worden

- **Tekst moet tekst blijven.** Zet tekst niet om in paden en plaats
  deze niet in afbeeldingen (bijvoorbeeld in een `.ai`-bestand). Dergelijke tekst wordt
  niet vertaald en niet gevonden.
- **Lettergrootte.** Op de pagina geldt de webgrootte per alinea-indeling
  (`Infografik_Text` is standaard ingesteld op 14 px, `Infografik_Head` op 28 px).
  Plan geen tekst kleiner dan 14 px webgrootte. Als de afbeelding op
  smalle schermen zo klein wordt dat het kleinste lettertype onder de 11 px
  zou komen, treedt de instelling **Als de afbeelding te smal wordt** in werking.
- **Lettertype.** Op de pagina wordt alle tekst weergegeven in MAN Europe Condensed
  (normaal en vet), in de editor in Helvetica. Andere lettertypen uit InDesign
  worden vervangen; hun spatiëring kan afwijken. Ook daarom heeft elk
  kader een buffer nodig.

## Tekenen in de editor

- **Tekstformaten.** Gebruik `Infografik_Text` en `Infografik_Head`. Elk
  bouwsteen maakt deze aan als ze ontbreken (respectievelijk 14 px en 28 px vet).
- **Ruimte ook in de editor.** Tekst die u met een klik invoert, is
  precies even breed als de Duitse tekst. Maak deze daarna aan de zijkant
  breder; dan wordt de tekst in het kader omgebroken en is er ruimte voor vertalingen. De
  plaatshouders van de bouwstenen zijn kort; laat bij het vervangen ruimte over.
- **Kleuren.** De MAN-kleuren staan in het kleurenpalet van de groep **Stijl**
  bovenaan.

## Afbeeldingen

- Sla `.ai`-bestanden op met PDF-compatibiliteit (Illustrator:
  **Bestand → Opslaan als**, optie **PDF-compatibel bestand maken**)
  of lever de afbeeldingen aan als PNG of SVG.
- Wijzig de bestandsnamen van de koppelingen niet. Bij het importeren worden de
  afbeeldingen op basis van de bestandsnaam toegewezen.

## Aanlevering

- Eén IDML-bestand per afbeelding.
- Lever een map aan met het IDML-bestand en alle gekoppelde afbeeldingen,
  het eenvoudigst via **Bestand → Verpakken** in InDesign.
- Kleuren: geef bij voorkeur de MAN-kleuren de voorkeur (antraciet, rood, geel,
  groen, blauw, zilver, wit, zwart). Andere kleuren zijn mogelijk.

## Mobiele apparaten

- Bij een breedte van de widget van minder dan 600 px (instelbaar) toont de pagina de
  mobiele lay-out, anders de verkleinde desktopafbeelding. Maak voor brede
  afbeeldingen met kleine letters een aparte mobiele lay-out aan (zie
  [Stap voor stap](usage.md)).
- In de mobiele lay-out geldt dezelfde regel: tekstkaders met ruimte rondom, afstand tot
  andere elementen.

## Wat de widget zelf regelt

- **Verkleinen tot 75 %, nooit onder 11 px.** Als een tekst in de taal
  van de pagina niet in het kader past, verkleint de widget het lettertype
  stapsgewijs, tot maximaal 75 %. De kleinste lettergrootte van de tekst blijft
  daarbij op het scherm minimaal 11 px groot; is deze al zo klein,
  wordt er niet verder verkleind. Een enkel woord dat breder is dan het kader
  telt net zo goed mee als te veel regels.
- **Woordafbreking.** Teksten worden afgebroken volgens de taal van de inhoud.
- **Nooit afkappen.** Wat ook na verkleining niet past, loopt zichtbaar
  buiten het kader, in plaats van te worden afgekapt. Het kan dan andere
  elementen bedekken. Op de pagina wordt alleen aan de rechter- en linkerkant
  van de widget afgesneden, zodat de pagina niet zijdelings scrolt. In de
  volledige schermweergave heeft de afbeelding rondom een rand van 4 rem (64 px);
  overloop naar boven of links blijft zichtbaar, zolang deze binnen deze rand past; wat verder reikt, wordt
  daar afgesneden.
- **Opmerking in het voorbeeld.** Het voorbeeld in de editor omkadert verkleinde
  teksten geel en overlopende teksten rood en geeft het aantal aan. Op de pagina
  is hiervan niets te zien.
- Dit vervangt geen buffer: controleer de afbeelding na het importeren in de
  weergaven **Desktop** en **Mobiel** bovenaan het venster. Het voorbeeld
  toont het lettertype van de pagina, het werkgebied van de editor niet.
