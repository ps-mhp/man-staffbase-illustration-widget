# Schritt für Schritt

Bevor Sie eine Grafik in InDesign anlegen oder zeichnen: Lesen Sie die
[Vorgaben für Infografiken](vorgaben.md). Textrahmen brauchen Puffer für
Übersetzungen.

## Eine Grafik aus InDesign übernehmen

1. Exportieren Sie die Grafik in InDesign über **Datei → Exportieren** im
   Format **InDesign Markup (IDML)**. Die verknüpften Grafiken (`.ai`,
   `.svg`, `.png`) liegen meist schon im Ordner daneben (**Datei → Verpacken**).
   Nur falls keine `.ai`-Dateien vorliegen: Exportieren Sie zusätzlich über
   **Datei → Exportieren** als **HTML**; der Ordner
   `<Name>-web-resources/image` enthält dann jedes verknüpfte Bild als PNG,
   benannt wie in InDesign (etwa `eMob_Zellchemie_Laden.png` zu
   `eMob_Zellchemie_Laden.ai`).
2. Setzen Sie das Widget **Illustration** auf die Seite und öffnen Sie seine
   Einstellungen. Das Fenster **Illustration bearbeiten** öffnet sich von
   selbst; sonst klicken Sie auf **Illustration bearbeiten**.
3. Klicken Sie auf **Aus InDesign importieren (.idml)**. Ziehen Sie den
   ganzen Ordner mit der IDML-Datei und den Grafiken (`.ai`, `.svg`, `.png`)
   in die Fläche oder klicken Sie auf **Ordner wählen** bzw. **Dateien
   wählen**. Der Import findet die Grafiken über den Dateinamen, wandelt
   `.ai`-Dateien automatisch in PNG um, lädt sie in die Mediathek hoch und
   ordnet sie zu. Andere Dateien im Ordner (etwa `.html` oder die PDF der
   Seite) werden ignoriert.
4. Steht dort „2 Bilder gefunden“, ist alles da. Fehlt ein Bild, steht es
   darunter: wählen Sie es mit **Datei wählen** vom Rechner oder mit **Aus
   Mediathek** – beide nehmen auch `.ai`- und PDF-Dateien und wandeln sie in
   PNG um. Ist eine `.ai` nicht umwandelbar, nimmt der Import eine
   gleichnamige `.svg` oder `.png` aus derselben Auswahl. Bilder ohne Datei
   können Sie auch später zuordnen.
5. Gibt es mehrere gefüllte Flächen, wählen Sie unter **Zeichenfläche**, welche
   den Rahmen der Grafik bildet. Voreingestellt ist die größte.
6. Unter **Schriftgrößen fürs Web** (aufklappen) lassen sich die Größen je
   Absatzformat ändern. `Infografik_Text` ist mit 14 px und `Infografik_Head`
   mit 28 px vorbelegt, alle anderen mit ihrer Druckgröße.
7. Klicken Sie auf **Importieren**, sobald alle Uploads fertig sind. Ersetzt der Import eine vorhandene
   Grafik, bestätigen Sie mit **Ersetzen**.
8. Lesen Sie die Hinweise des Imports (etwa „1 Polygon wurde als Rechteck
   vereinfacht.“) und korrigieren Sie die Grafik bei Bedarf auf der Fläche.
9. Tragen Sie rechts unter **Alternativtext** ein, was die Grafik zeigt.
10. Klicken Sie auf **Übernehmen** und speichern Sie die Seite.

## Eine Grafik selbst zeichnen

Alle Knöpfe der Leiste über der Fläche beschreibt die Seite
[Werkzeugleiste](toolbar.md).

1. Öffnen Sie das Fenster **Illustration bearbeiten** wie oben und klicken
   Sie auf **Leere Zeichenfläche**.
2. Legen Sie rechts unter **Zeichenfläche Desktop** die **Breite (px)** und
   **Höhe (px)** fest und wählen Sie eine **Hintergrundfarbe** oder über
   **Hintergrundbild wählen** ein Hintergrundbild.
3. **Formen:** Wählen Sie in der Gruppe **Werkzeuge** **Rechteck** (R),
   **Ellipse** (O), **Raute** (D) oder **Linie** (L) und ziehen Sie die Form
   auf der Fläche auf. Danach ist wieder die **Auswahl** aktiv. Für mehrere
   Formen nacheinander schalten Sie **Werkzeug behalten** ein.
4. **Farbe und Strich:** Wählen Sie ein Element und stellen Sie es in der
   Gruppe **Stil** ein: **Linie und Text**, **Füllung**, **Strichstärke**,
   **Strichart** und **Ecken**. Die MAN-Farben stehen oben, jede andere
   Farbe lässt sich frei wählen. Ohne Auswahl gilt die Einstellung für das
   nächste Element.
5. **Text:** Wählen Sie **Text** (T), klicken Sie auf die Fläche und
   schreiben Sie. Eine Form beschriften Sie per Doppelklick auf die Form.
   **Textformat**, **Fett** und die Ausrichtung stellen Sie unter **Stil**
   ein.
6. **Verbinder:** Wählen Sie eine Form, dann mit Umschalt+Klick eine zweite,
   und klicken Sie auf **Verbinden**. Der Pfeil führt von der ersten zur
   zweiten Form und folgt, wenn Sie eine der Formen verschieben. Unter
   **Stil** schalten Sie ihn bei **Verbinder** auf **Rechtwinklig**. Auch
   ein Pfeil, den Sie mit **Pfeil** (A) von Form zu Form ziehen, dockt an.
7. **Icons:** Klicken Sie in der Gruppe **Einfügen** auf **Icon einfügen**,
   suchen Sie ein Icon und fügen Sie es mit Doppelklick oder **Einfügen**
   ein. Die Farbe ändern Sie über **Linie und Text**. Ist ein Icon gewählt,
   tauschen Sie es über **Icon ersetzen** aus.
8. **Bausteine:** Unter **Bausteine** fügen Sie fertige Vorlagen ein, etwa
   **Kennzahl**, **Schrittkette** oder **Zeitstrahl**. Ersetzen Sie die
   Platzhaltertexte: Ein Doppelklick wählt einen Teil, ein weiterer
   Doppelklick auf einen Text bearbeitet ihn.
9. **Bilder:** Klicken Sie auf **Bild einfügen** und wählen Sie ein Bild aus
   der Mediathek, oder ziehen Sie es aus der Mediathek auf die Fläche. Das
   Bild ist danach gewählt.
10. **Anordnen:** Wählen Sie mehrere Elemente mit Umschalt+Klick oder einem
    aufgezogenen Rahmen. In der Gruppe **Anordnen** richten Sie sie über
    **Ausrichten** aus oder verteilen sie gleichmäßig; **Ebene** legt
    Elemente nach vorn oder hinten.
11. **Gruppieren:** Wählen Sie zusammengehörige Elemente und klicken Sie auf
    **Gruppieren** (Strg+G). Die Gruppe bewegt, richtet und dreht sich
    danach als Ganzes. Elemente, die nicht verrutschen sollen, etwa einen
    Rahmen im Hintergrund, **sperren** Sie.
12. **Mobil:** Legen Sie bei Bedarf ein eigenes Mobil-Layout an (siehe
    unten).
13. Tragen Sie den **Alternativtext** ein, klicken Sie auf **Übernehmen** und
    speichern Sie die Seite.

Einen Schritt nehmen Sie mit **Rückgängig** im Kopf des Fensters zurück.
Strg+Z auf der Fläche nimmt eingefügte oder ersetzte Icons, Bausteine und Bilder nicht
zurück (siehe [Werkzeugleiste](toolbar.md)).

## Ein eigenes Mobil-Layout anlegen

1. Wechseln Sie über der Fläche auf den Reiter **Mobil**. Ohne eigenes
   Layout zeigt er die Desktop-Grafik verkleinert.
2. Klicken Sie auf **Eigene Mobil-Version erstellen**. Das Mobil-Layout
   beginnt als Kopie des Desktop-Layouts.
3. Ordnen Sie die Elemente für das Handy neu an, etwa untereinander, und
   passen Sie rechts die Größe der Zeichenfläche an. Die Werkzeugleiste
   wirkt jetzt auf das Mobil-Layout; Gruppen und Sperre gelten je Layout.
   Die Bausteine **Schrittkette**, **Zeitstrahl** und **Vergleich** stellen
   ihre Teile in der schmalen Fläche untereinander.
4. Ein Element, das auf dem Handy fehlen soll, löschen Sie auf der Fläche
   des Reiters **Mobil**. Es bleibt im Desktop-Layout und steht rechts unter
   **Auf Mobil ausgeblendet**; dort holen Sie es mit **Wieder einblenden**
   zurück.
5. Kommen im Desktop-Layout später Elemente hinzu, fragt der Abschnitt
   **Auf Mobil ausgeblendet**, ob sie ins Mobil-Layout übernommen werden;
   bestätigen Sie mit **Übernehmen**.
6. Rechts unter **Mobil-Layout unter (px)** legen Sie fest, ab welcher
   Breite des Widgets das Mobil-Layout gilt (voreingestellt 600 px).

## Nachträglich ändern

1. Öffnen Sie die Einstellungen des Widgets; das Fenster zeigt die
   gespeicherte Grafik.
2. Ändern Sie Texte durch Doppelklick auf der Fläche. Ein geänderter Text
   gilt in allen Layouts.
3. Verschieben und Größe ändern wirkt nur im gewählten Reiter.
4. Der Kopf des Fensters nennt, was sich geändert hat (etwa „2 Elemente
   geändert“). **Übernehmen** speichert, **Abbrechen** verwirft.

## Wenn etwas nicht funktioniert

1. Prüfen Sie die Hinweise im Import und im Kopf des Fensters, etwa
   „1 Bild ohne Datei“. Solche Bilder ordnen Sie rechts unter **Bilder ohne
   Datei** mit **Datei wählen** zu.
2. Lässt sich die IDML-Datei nicht lesen, exportieren Sie sie in InDesign
   erneut als IDML; eine `.indd`-Datei funktioniert nicht.
3. Lädt der Editor nicht, klicken Sie im Fenster auf **Erneut versuchen**.
   Hilft das nicht, schließen Sie das Fenster und öffnen Sie die
   Einstellungen erneut.
