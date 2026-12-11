# Werkzeugleiste

Die Werkzeugleiste steht über der Zeichenfläche, unter den Reitern
**Desktop** und **Mobil**. Sie ist in Gruppen geteilt: **Werkzeuge**,
**Stil**, **Anordnen**, **Einfügen**, **Bausteine** und rechts die
**Ansicht**. Ein Knopf, der zur Auswahl nicht passt, ist blass und gesperrt.
Im Reiter **Mobil** ohne eigenes Mobil-Layout ist die ganze Leiste gesperrt.

Die Tooltips nennen die Tastenkürzel; die Kürzel wirken auf der Fläche. Auf
dem Mac drücken Sie ⌘ statt Strg und ⌥ statt Alt.

## Werkzeuge

| Knopf | Kürzel | Wirkung |
| --- | --- | --- |
| **Auswahl** | V | Elemente wählen und verschieben. Mehrere wählen Sie mit Umschalt+Klick oder indem Sie einen Rahmen aufziehen. |
| **Hand** | H | Die Ansicht verschieben, ohne etwas zu wählen. |
| **Rechteck**, **Ellipse**, **Raute** | R, O, D | Form auf der Fläche aufziehen. |
| **Linie**, **Pfeil** | L, A | Linie oder Pfeil ziehen. Beginnt oder endet ein Pfeil auf einer Form, dockt er dort an. |
| **Verbinden** | – | Verbindet zwei gewählte Formen mit einem angedockten Pfeil, von der zuerst gewählten zur zweiten. Der Pfeil ist danach gewählt. |
| **Text** | T | Auf die Fläche klicken und schreiben. |
| **Bild einfügen** | – | Ein Bild aus der Mediathek in die Mitte der Fläche setzen. Das Bild ist danach gewählt. |
| **Werkzeug behalten** | Q | Das Werkzeug bleibt nach dem Zeichnen aktiv; sonst springt die Leiste zurück zur **Auswahl**. |

Das aktive Werkzeug ist markiert, auch wenn Sie es per Kürzel gewählt
haben.

**Verbinden** ist nur aktiv, wenn genau zwei Formen gewählt sind:
Rechtecke, Ellipsen, Rauten, freie Texte, Bilder oder Icons. Linien, Pfeile
und gesperrte Elemente zählen nicht. Wählen Sie die erste Form per Klick und
die zweite mit Umschalt+Klick. Bei einem aufgezogenen Rahmen führt der Pfeil
von der unteren zur oberen Form. Ein angedockter Pfeil folgt, wenn Sie eine
der Formen verschieben.

## Stil

Die Gruppe zeigt nur, was zur Auswahl passt. Ohne Auswahl zeigt sie, was zum
gewählten Zeichenwerkzeug passt, und stellt damit das nächste Element ein.
Haben die gewählten Elemente verschiedene Werte, ist kein Knopf gedrückt
(„gemischt“); ein Klick gilt dann für alle passenden Elemente.

| Bedienelement | gilt für | Hinweis |
| --- | --- | --- |
| **Linie und Text** (Farbe) | alle Elemente | Farbe von Linie und Text. Ein Icon nimmt diese Farbe an. Die MAN-Farben stehen oben, jede andere Farbe lässt sich frei wählen. |
| **Füllung** (Farbe) | Rechteck, Ellipse, Raute | Farbe der Fläche einer Form. |
| **Strichstärke**: Dünn, Mittel, Dick | Formen mit Linie, Linien, Pfeile | Zwischenwerte, etwa aus InDesign, zeigen den nächsten Knopf gedrückt. Ein Klick setzt den Wert des Knopfes. |
| **Strichart**: Durchgezogen, Gestrichelt | Linien, Pfeile | |
| **Ecken**: Eckig, Abgerundet | Rechtecke | |
| **Pfeilspitze am Anfang**, **Pfeilspitze am Ende** | Pfeile | Die Spitze ist immer ein gefülltes Dreieck. |
| **Verbinder**: Gerade, Rechtwinklig | Pfeile | Rechtwinklig führt der Pfeil in Winkeln. Angedockte Enden wandern dabei zur Mitte der nächsten Seite ihrer Form. |
| **Textformat** | freie Texte, Beschriftungen in Formen | Die Liste zeigt die Textformate der Grafik mit ihrer Größe, etwa „Infografik_Text (14 px)“. Die Schrift folgt danach dem Format. |
| **Fett** | freie Texte, Beschriftungen in Formen | Gesperrt, wenn das Textformat schon fett ist. |
| **Ausrichtung waagerecht**: Linksbündig, Zentriert, Rechtsbündig | freie Texte | |
| **Ausrichtung senkrecht**: Oben, Mittig, Unten | freie Texte | |

Grenzen:

- **Pfeilspitzen** gibt es nur an Pfeilen, nicht an Linien. Für eine Linie
  mit Spitze zeichnen Sie einen Pfeil.
- **Rechtwinklig** gibt es nur für Pfeile.
- **Ausrichtung** gibt es nur für freie Texte. Beschriftungen in Formen
  stehen auf der Seite immer mittig.
- **Textformat**, **Fett** und **Ausrichtung senkrecht** sind gesperrt,
  solange Sie einen Text bearbeiten. Klicken Sie neben den Text, um die
  Eingabe zu beenden.
- Deckkraft, Füllmuster, Handzeichnung, andere Schriften und andere
  Pfeilspitzen bietet die Leiste nicht an, weil die Seite sie nicht zeichnen
  kann (siehe [FAQ](faq.md)).

## Anordnen

| Bedienelement | Kürzel | Wirkung |
| --- | --- | --- |
| **Ebene** (Menü) | – | **Ganz nach vorn**, **Eine Ebene nach vorn**, **Eine Ebene zurück**, **Ganz nach hinten**. Zeichenfläche und Hintergrundbild bleiben immer ganz hinten. |
| **Ausrichten** (Menü) | Strg+Umschalt+Pfeiltaste | **Links**, **Waagerecht mittig**, **Rechts**, **Oben**, **Senkrecht mittig**, **Unten ausrichten**. Mehrere Elemente richten sich aneinander aus, ein einzelnes Element oder eine einzelne Gruppe an der Zeichenfläche. Die Kürzel gelten für links, rechts, oben und unten. |
| **Waagerecht verteilen**, **Senkrecht verteilen** (im Menü Ausrichten) | Alt+H, Alt+V | Gleiche Abstände zwischen den Elementen, ab drei Elementen. |
| **Gleiche Breite**, **Gleiche Höhe** (im Menü Ausrichten) | – | Alle gewählten Formen, Bilder und Texte werden so breit bzw. hoch wie das größte. Die linke obere Ecke bleibt stehen. Texte brechen sofort in der neuen Breite um und behalten ihren Rahmen; **Gleiche Höhe** macht auch einen freien Text höher. |
| **Um 90° drehen** | – | Im Uhrzeigersinn. Ein Element dreht um seine Mitte, eine Gruppe um ihre Mitte, mehrere Elemente gemeinsam um die Mitte der Auswahl. |
| **Duplizieren** | Strg+D | Kopie 10 px versetzt; danach ist die Kopie gewählt. Kopierte Texte behalten die Höhe ihres Rahmens. |
| **Löschen** | Entf | Löscht die Auswahl. Im Reiter **Mobil** blendet es die Elemente nur auf Mobil aus. |

Dabei gilt:

- Eine gewählte **Gruppe** zählt als ein Element: Sie wird als Ganzes
  ausgerichtet, verteilt, gedreht und dupliziert.
- **Gleiche Breite** und **Gleiche Höhe** brauchen mindestens zwei einzelne
  Formen, Bilder oder Texte. Gruppen, Linien und Pfeile bleiben, wie sie
  sind.
- **Gesperrte** Elemente zählen nicht und bewegen sich nicht.
- **Angedockte** Pfeile und Linien folgen ihren Formen.
- Ein Menüeintrag, der nichts bewirkt, ist gesperrt, etwa **Ganz nach vorn**
  für das oberste Element.

## Einfügen

| Bedienelement | Kürzel | Wirkung |
| --- | --- | --- |
| **Icon einfügen** (Menü) | – | Öffnet den Icon-Explorer mit Suche und „Zuletzt verwendet“. Ein Klick wählt ein Icon, Doppelklick oder **Einfügen** fügt es ein. Das Icon kommt 48 px groß in die Mitte des sichtbaren Bereichs, in der zuletzt gewählten Linienfarbe (sonst MAN-Anthrazit), und ist danach gewählt. |
| **Icon ersetzen** (Menü) | – | Steht statt **Icon einfügen**, wenn genau ein Icon gewählt ist. Das bisherige Icon ist im Icon-Explorer vorgewählt; Doppelklick oder **Ersetzen** tauscht es aus. Farbe, Mitte, Höhe, Drehung, Gruppe und Sperre bleiben, die Breite folgt der Form des neuen Icons. |
| **Gruppieren** | Strg+G | Fasst mindestens zwei gewählte Elemente zu einer Gruppe zusammen. Gedrückt, wenn eine Gruppe gewählt ist. |
| **Gruppe lösen** | Strg+Umschalt+G | Löst die gewählte Gruppe auf. |
| **Sperren** | Strg+Umschalt+L | Gesperrte Elemente lassen sich nicht mehr wählen, verschieben oder anordnen. Gedrückt, wenn alles Gewählte gesperrt ist; ein Klick entsperrt dann. |
| **Alle entsperren** | – | Nur ohne Auswahl und wenn etwas gesperrt ist: entsperrt alle Elemente und wählt sie. |

- Ein Klick auf ein Element einer Gruppe wählt die ganze Gruppe. Ein
  Doppelklick wählt das Element einzeln.
- Ein Icon färben Sie über **Linie und Text** in der Gruppe **Stil**.
- Gruppen und Sperre gelten nur im Editor und je Layout. Die Seite zeigt die
  Elemente wie ohne sie.

## Bausteine

**Bausteine** fügt fertige Infografik-Vorlagen ein. Jeder Eintrag im Menü
zeigt eine kleine Vorschau.

| Baustein | Inhalt |
| --- | --- |
| **Kennzahl** | Große Zahl mit Beschriftung |
| **Schrittkette** | Drei nummerierte Schritte mit Pfeilen |
| **Zeitstrahl** | Linie mit vier Marken, Datum und Text |
| **Legende** | Drei Farbpunkte mit Text |
| **Callout** | Hinweis im Rahmen mit Pfeil |
| **Icon-Kachel** | Icon mit Überschrift und Text auf einer Kachel |
| **Vergleich** | Zwei Spalten mit Überschrift und Punkten |

- Der Baustein kommt in die Mitte des sichtbaren Bereichs des gewählten
  Reiters, als Gruppe in MAN-Farben, und ist danach gewählt.
- Die Texte sind Platzhalter wie „Kennzahl“ oder „Beschreibung“. Ein
  Doppelklick wählt einen Teil des Bausteins, ein weiterer Doppelklick auf
  einen Text bearbeitet ihn. Die Platzhalter werden mit der Seite übersetzt
  wie jeder andere Text.
- Die Texte nutzen die Textformate `Infografik_Head` und `Infografik_Text`.
  Fehlt eines, legt der Baustein es an (28 px fett bzw. 14 px). Vorhandene
  Formate bleiben unverändert.
- In schmalen Layouts, etwa im Reiter **Mobil**, stehen die Teile von
  **Schrittkette**, **Zeitstrahl** und **Vergleich** untereinander.
- Das Icon der **Icon-Kachel** tauschen Sie, indem Sie es mit Doppelklick
  einzeln wählen und auf **Icon ersetzen** klicken. Die Gruppe bleibt
  erhalten.

## Ansicht

| Knopf | Kürzel | Wirkung |
| --- | --- | --- |
| **Verkleinern**, **Vergrößern** | Strg+−, Strg++ | Zoom in Schritten von 10 %. |
| Prozentanzeige | Strg+0 | Zeigt den Zoom; ein Klick setzt ihn auf 100 % zurück. |
| **Alles einpassen** | Umschalt+1 | Zeigt alle Elemente, höchstens mit 100 %. |
| **Raster** | Strg+' | Raster ein- oder ausblenden; Elemente rasten daran ein. |
| **Einrasten** | Alt+S | Elemente rasten an anderen Elementen ein. |

Raster und Einrasten schließen sich aus. Die Ansicht ändert nichts an der
Grafik.

## Rückgängig

Die Leiste hat keine eigenen Knöpfe zum Rückgängigmachen. **Rückgängig** und
**Wiederholen** im Kopf des Fensters nehmen jeden Schritt zurück.

Strg+Z auf der Fläche nimmt Zeichenschritte und die meisten Schritte der
Leiste zurück, etwa Farben, Strich, Anordnen, Gruppieren, Sperren und
Verbinden. Eingefügte oder ersetzte Icons, Bausteine und Bilder sowie **Textformat**,
**Fett** und **Ausrichtung senkrecht** nimmt nur **Rückgängig** im Kopf des
Fensters zurück.
