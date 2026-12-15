# Instellingen

In het configuratievenster van de widget staat slechts één knop: **Illustratie
bewerken**. Deze opent het venster **Illustratie bewerken** op volledig scherm, waarin
alles wordt beheerd. Het venster wordt ook automatisch geopend wanneer je de
instellingen opent. Met **Toepassen** wordt alles samen opgeslagen in het
veld `illustration`.

## Opbouw van het venster

| Gedeelte | Inhoud |
| --- | --- |
| Kop | Naam van de widget, status („1 element gewijzigd · 1 afbeelding zonder bestand“), Ongedaan maken/Opnieuw, schakelaar **Editor · Desktop · Tablet · Mobiel** voor het voorbeeld, Help, **Annuleren** en **Toepassen**. |
| Midden | De tabbladen **Desktop** en **Mobiel**, daarnaast **Importeren vanuit InDesign (.idml)**; daaronder de werkbalk (zie [Werkbalk](toolbar.md)) en het tekengebied. |
| Rechts | **Instellingen** van de geselecteerde lay-out en de gehele afbeelding. |

**Ongedaan maken** en **Opnieuw** in de koptekst maken alle bewerkingsstappen
ongedaan, ook gewijzigde instellingen; Ctrl+Z op het tekengebied maakt alleen
tekenstappen ongedaan. Geïnterificeerde of vervangen pictogrammen, bouwstenen en afbeeldingen, evenals
**Tekstopmaak**, **Vet** en **Verticale uitlijning** uit de werkbalk
worden alleen ongedaan gemaakt met **Ongedaan maken** in de koptekst. Teksten in vormen krijgen bij elke
update van het werkgebied een vaste identificatiecode; eerdere Ctrl+Z-stappen voor
deze teksten werken daarna niet meer.

## Instellingen rechts

| Instelling | Sectie | Beschrijving |
| --- | --- | --- |
| Breedte (px), hoogte (px) | Tekengebied desktop / mobiel | Grootte van het tekengebied van de geselecteerde lay-out. De afbeelding wordt op de pagina altijd geschaald naar de beschikbare breedte; de getallen bepalen de beeldverhouding en hoe groot het lettertype in verhouding lijkt. Nieuwe tekengebieden zijn 1000 × 600 px. |
| Achtergrondkleur | Tekengebied | Kleur achter alle elementen, per lay-out. **Geen** maakt het tekengebied transparant. |
| Achtergrondafbeelding | Tekengebied | Een afbeelding uit de mediabibliotheek die het gebied vult, per lay-out. Geselecteerd via **Achtergrondafbeelding kiezen** (daarna **Achtergrondafbeelding wijzigen**), verwijderd via **Achtergrondafbeelding verwijderen**. |
| Verborgen op mobiel | alleen in het tabblad Mobiel | Elementen die alleen op de desktop verschijnen, elk met **Opnieuw weergeven**. Bevestig hiervoor indien nodig de melding „2 nieuwe elementen van de desktop overnemen?“ met **Overnemen**. |
| Afbeeldingen zonder bestand | verschijnen indien nodig | Afbeeldingen die nog geen bestand uit de mediabibliotheek hebben, bijvoorbeeld na een import, elk met **Bestand selecteren**. Ze blijven leeg op de pagina. |
| Tekstformaten | Tekstformaten | De lettergrootte in px per alinea-opmaak (veld „‹Opmaak›: lettergrootte (px)“), voor alle teksten in dit formaat. |
| Als de afbeelding te smal wordt | Weergave | `Schaal aanpassen` (standaard): de afbeelding wordt verder verkleind. `Link „Infographic weergeven“`: in plaats van de afbeelding verschijnt een tegel die deze in volledig scherm opent. |
| Mobiele lay-out vanaf (px) | Weergave | Vanaf welke breedte van de widget de mobiele lay-out van toepassing is. Standaard 600. Zonder mobiele lay-out heeft dit geen effect. |
| Alternatieve tekst | Weergave | Beschrijft de afbeelding voor schermlezers. De teksten van de afbeelding blijven bovendien als tekst leesbaar. |

## Wat wordt vertaald

De automatische vertaling omvat alle teksten van de afbeelding, de
alternatieve tekst en de beschrijvingen van de afbeeldingen. Positie, grootte en kleuren
blijven ongewijzigd; een vertaalde, langere tekst wordt in zijn vorm
afgebroken. Als deze niet meer past, verkleint de pagina het lettertype tot 75 %;
wat dan nog uitsteekt, blijft zichtbaar (zie [Richtlijnen voor
infographics](richtlijnen.md)).
