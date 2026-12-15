# Veelgestelde vragen

**Vraag:** Bij het importeren verschijnt de melding „Het bestand is geen IDML-pakket (ZIP kan niet worden gelezen).“

Antwoord: Het geselecteerde bestand is geen IDML-bestand, maar vaak een `.indd`. Open
de afbeelding in InDesign en exporteer deze via **Bestand →
Exporteren** in het formaat **InDesign Markup (IDML)**.

**Vraag:** Bij een afbeelding staat „Exporteer in Illustrator als PNG/SVG of sla op met PDF-compatibiliteit“.

Antwoord: De import zet `.ai`-bestanden in de browser om naar PNG. Dat lukt alleen
als het bestand is opgeslagen met PDF-compatibiliteit (in Illustrator
**Bestand → Opslaan als**, optie **PDF-compatibel bestand maken**; dat
is de standaardinstelling). Sla het bestand op deze manier opnieuw op, of exporteer het als
SVG of PNG en selecteer dit bestand met **Bestand selecteren**.

**Vraag:** Kan ik een `.ai`-bestand uit de mediabibliotheek selecteren?

Antwoord: Ja. Onder „Alle formaten“ toont de mediabalk alle media.
Bij **Uit mediabibliotheek**, **Afbeelding invoegen** en **Afbeeldingen zonder bestand** kun je
afbeeldingen en `.ai`- en PDF-bestanden selecteren of naar de lijst slepen.
Een geselecteerd `.ai`-bestand wordt uit de mediabibliotheek geladen, geconverteerd naar PNG („wordt
geconverteerd …“), als nieuwe afbeelding geüpload en ingevoegd; het `.ai`-bestand zelf
blijft ongewijzigd. Andere bestanden (zoals `.docx` of video’s) zijn vaag
gemarkeerd („Kan hier niet worden gebruikt“) en worden met een melding
afgewezen.

**Vraag:** Welk bestand kiest de importfunctie als een afbeelding meerdere keren voorkomt?

Antwoord: Het scherpste: eerst het bestand met precies dezelfde naam als in InDesign
(bijvoorbeeld het `.ai`-bestand zelf), daarna een `.svg`, vervolgens een pixelafbeelding (`.png`,
`.jpg`, `.webp`), en als laatste een `.pdf`. Als het beste bestand niet kan worden geconverteerd,
kiest de import het volgende. De PNG wordt twee keer zo breed als het
kader in InDesign gegenereerd, met een maximum van 4096 px.

**Vraag:** Ik heb alleen het IDML-bestand en de HTML-export, geen `.ai`-bestanden.

Antwoord: Dat is voldoende; de HTML-export is er juist voor bedoeld. In de map `<name>-web-resources/image` van de HTML-export
staat elke gekoppelde afbeelding als PNG met dezelfde naam. Sleep de
map samen met het IDML-bestand naar de import.

**Vraag:** Waarom is de HTML-export niet voldoende?

Antwoord: De HTML-export bevat wel de afbeeldingen, maar niet waar en hoe gedraaid
ze staan en hoe de teksten op het vlak zijn geplaatst. Deze gegevens staan alleen in het
IDML-bestand. Dat blijft daarom de bron; de HTML-export levert alleen de
afbeeldingen.

**Vraag:** In de import staat „Niet toegewezen: Bestand.png“.

Antwoord: De bestandsnaam komt niet overeen met een afbeelding uit InDesign; het bestand is
niet geüpload. Geef het dezelfde naam als de afbeelding in InDesign (de extensie maakt
maakt niet uit) of selecteer het bij de bijbehorende afbeelding met **Bestand selecteren**.

**Vraag:** Bovenaan het venster staat „1 afbeelding zonder bestand“.

Antwoord: Een afbeelding heeft nog geen bestand uit de mediabibliotheek en blijft op de
pagina leeg. Selecteer het bestand rechts onder **Afbeeldingen zonder bestand** met
**Bestand selecteren**. U kunt toch doorgaan.

**Vraag:** Boven het gebied staat „Geïntergeerde afbeeldingen zonder mediabibliotheekbestand zijn verwijderd.“

Antwoord: Afbeeldingen uit het klembord of van het bureaublad komen niet in
de mediabibliotheek terecht en worden mogelijk niet op de pagina weergegeven. Laad de
afbeelding in de mediabibliotheek en voeg deze toe via **Afbeelding invoegen**.

**Vraag:** In de editor ziet het lettertype er anders uit dan op de pagina.

Antwoord: De editor geeft tekst weer in Helvetica, de pagina in MAN Europe
Condensed. Regels kunnen daardoor op een andere plaats worden afgebroken. Controleer
het resultaat in de weergave **Desktop** of **Mobiel** bovenaan het venster.

**Vraag:** Na de vertaling is een tekst kleiner geworden of steekt deze uit boven het kader.

Antwoord: De vertaling is langer dan het kader. De widget verkleint
het lettertype dan tot 75%; wat daarna nog uitsteekt, blijft zichtbaar,
in plaats van te worden afgekapt. Vergroot het tekstkader in InDesign
of in de editor en laat wat ruimte over (zie [Standaardinstellingen voor
infographics](vorgaben.md)).

**Vraag:** Ik heb op mobiel een element verwijderd, maar op desktop is het er nog steeds.

Antwoord: Dat is de bedoeling. Verwijderd op mobiel betekent „op mobiel
verborgen“. Rechts onder **Op mobiel verborgen** kun je het terughalen met
**Opnieuw weergeven**. Als je het verwijdert in het tabblad **Desktop**,
verdwijnt het overal.

**Vraag:** Na het bewerken is een woord niet meer vetgedrukt of gekleurd.

Antwoord: Een regel die u op het werkvlak wijzigt, neemt de opmaak, kleur
en vetdruk van het eerste woord over; wijzigingen halverwege de regel gaan daarbij
verloren. Ongewijzigde regels behouden hun opmaak. Wijzig
regels met gemengde opmaak daarom indien mogelijk in InDesign en
importeer ze opnieuw.

**Vraag:** Op de mobiele telefoon verschijnt in plaats van de afbeelding „Infographic weergeven“.

Antwoord: De afbeelding zou te klein zijn om te lezen, en onder **Als de afbeelding te
smal wordt** is de link ingesteld. Maak een eigen mobiele lay-out
aan of schakel over naar **Schaal**.

**Vraag:** Waarom ontbreken dekking, handgetekende stijl of andere lettertypen?

Antwoord: De pagina geeft alleen weer wat de afbeelding kan opslaan. Niet
ondersteund zijn dekking, vulpatronen, de handgetekende stijl, andere
lettertypen, links, het bijsnijden van afbeeldingen, afgeronde hoeken bij lijnen, ruiten en
afbeeldingen, gebogen pijlen en gestreepte vormen. De
[werkbalk](toolbar.md) biedt deze functies daarom niet aan. Als u ze op
een andere manier op het werkgebied plaatst, bijvoorbeeld via het contextmenu, zet de editor ze
onmiddellijk terug. Elke pijlpunt wordt een gevulde driehoek, gestippelde
lijnen worden gestreept. Vrij te kiezen blijven kleuren, lijndikte,
gestreepte lijnen en pijlen, afgeronde hoeken bij rechthoeken, haakse
pijlen, groepen en vergrendeling.

**Vraag:** Een element kan niet worden aangeklikt.

Antwoord: Het is vergrendeld. Klik op een lege plek op het werkgebied,
zodat er niets is geselecteerd, en klik vervolgens in de groep **Invoegen** op **Alles
ontgrendelen**. De ontgrendelde elementen zijn daarna geselecteerd; vergrendel wat
vergrendeld moet blijven opnieuw met **Vergrendelen**. Het tekengebied en
de achtergrondafbeelding blijven altijd vergrendeld.

**Vraag:** Hoe vervang ik een pictogram?

Antwoord: Selecteer het pictogram en klik in de groep **Invoegen** op
**Pictogram vervangen**. Kies een ander pictogram en klik op
**Vervangen**. Kleur, positie, hoogte, groep en vergrendeling blijven behouden. Als het pictogram zich in
een groep bevindt, bijvoorbeeld in de **pictogramtegel**, selecteer het dan eerst afzonderlijk door
erop te dubbelklikken.

**Vraag:** De pijlpunt kan bij mijn lijn niet worden ingeschakeld.

Antwoord: Pijlpunten zijn alleen beschikbaar bij pijlen. Verwijder de lijn en
teken deze opnieuw met **Pijl** (A), of verbind twee vormen met
**Verbinden**.

**Vraag:** Bij het toevoegen van tekst aan een vorm ontbreekt de uitlijning.

Antwoord: Tekst in vormen staat op de pagina altijd gecentreerd. De
uitlijning is alleen beschikbaar voor vrije tekst. Als u tekst links- of
bovenuitgelijnd in een vorm wilt hebben, plaatst u er vrije tekst boven en
groepeert u beide.

**Vraag:** „Verbinden“ of „Gelijke breedte“ is geblokkeerd.

Antwoord: **Verbinden** vereist precies twee geselecteerde vormen (rechthoek,
ellips, ruit, vrije tekst, afbeelding of pictogram); lijnen, pijlen en geblokkeerde elementen
tellen niet mee. **Gelijke breedte** en **Gelijke hoogte** vereisen ten minste
twee afzonderlijke vormen, afbeeldingen of teksten; groepen, lijnen en pijlen tellen
niet mee.

**Vraag:** Ctrl+Z maakt een ingevoegd pictogram of een bouwsteen niet ongedaan.

Antwoord: Pictogrammen, bouwstenen en afbeeldingen worden door de editor in de afbeelding zelf
ingevoegd, niet als tekenstap van het vlak; op dezelfde manier vervangt hij pictogrammen. Dit geldt ook voor **Tekstopmaak**,
**vet** en **verticale uitlijning**. Maak dergelijke stappen ongedaan met
**Ongedaan maken** bovenaan het venster.

**Vraag:** Een tekstkader uit InDesign lijkt op het vlak lager dan op de pagina.

Antwoord: Bij het openen toont het vlak vrije tekst alleen zo hoog als
de regels ervan. De hoogte van het kader blijft echter opgeslagen en de
pagina lijnt de tekst daarin uit (**Verticale uitlijning**). Het kader
blijft behouden bij verplaatsen, draaien, dupliceren en bij **Gelijke breedte**;
de tekst wordt dan alleen opnieuw ingedeeld. **Gelijke hoogte** maakt een tekst
even hoog als het hoogste geselecteerde element.

**Vraag:** In het tabblad „Mobiel“ is de werkbalk vergrendeld.

Antwoord: Er is nog geen aparte mobiele lay-out; het tabblad toont de
desktopafbeelding verkleind. Klik op **Eigen mobiele versie
maken**.
</name>