# FAQ

**Frage:** Der Import meldet „Die Datei ist kein IDML-Paket (ZIP nicht lesbar).“

Antwort: Die gewählte Datei ist keine IDML-Datei, oft eine `.indd`. Öffnen
Sie die Grafik in InDesign und exportieren Sie sie über **Datei →
Exportieren** im Format **InDesign Markup (IDML)**.

**Frage:** Bei einem verknüpften Bild steht „Als SVG oder PNG exportieren“.

Antwort: Das Bild ist eine Illustrator-Datei (`.ai`), die Browser nicht
anzeigen können. Exportieren Sie die Grafik in InDesign zusätzlich über
**Datei → Exportieren** als **HTML** und wählen oder ziehen Sie die Bilder
aus dem Ordner `<Name>-web-resources/image` in den Import. Sie heißen wie in
InDesign und werden von selbst hochgeladen und zugeordnet. Einzeln geht es
auch: In Illustrator als SVG oder PNG exportieren und mit gleichem Namen in
den Import ziehen.

**Frage:** Der Import meldet „Bitte als PNG oder SVG exportieren (z. B. InDesign → Export → HTML liefert passende PNGs).“

Antwort: Sie haben eine `.ai`-, `.eps`- oder `.pdf`-Datei gewählt. Browser
können sie nicht anzeigen, deshalb lädt der Import sie nicht hoch. Nehmen Sie
die PNGs aus dem HTML-Export von InDesign.

**Frage:** Woher kommen die Bilder?

Antwort: Aus dem HTML-Export von InDesign (**Datei → Exportieren** als
**HTML**). Im Ordner `<Name>-web-resources/image` liegt jedes verknüpfte
Bild als PNG mit demselben Namen. Wählen Sie diese Bilder zusammen mit der
IDML-Datei oder ziehen Sie den Ordner in den Import. Passende Bilder werden
automatisch in die Mediathek hochgeladen und zugeordnet.

**Frage:** Warum reicht der HTML-Export nicht?

Antwort: Der HTML-Export enthält die Bilder, aber nicht, wo und wie gedreht
sie und die Texte auf der Fläche stehen. Diese Angaben stehen nur in der
IDML-Datei. Sie bleibt deshalb die Quelle; der HTML-Export liefert nur die
Bilder.

**Frage:** Im Import steht „„Datei.png“ passt zu keinem verknüpften Bild.“

Antwort: Der Dateiname gleicht keinem Bild aus InDesign; die Datei wurde
nicht hochgeladen. Benennen Sie sie wie das Bild in InDesign (die Endung ist
egal) oder ordnen Sie sie über **Wählen** beim passenden Bild zu.

**Frage:** Im Kopf des Fensters steht „1 Bild ohne Datei“.

Antwort: Ein Bild hat noch keine Datei aus der Mediathek und bleibt auf der
Seite leer. Wählen Sie die Datei rechts unter **Bilder ohne Datei** mit
**Datei wählen**. Sie können trotzdem übernehmen.

**Frage:** Über der Fläche steht „Eingefügte Bilder ohne Mediathek-Datei wurden entfernt.“

Antwort: Bilder aus der Zwischenablage oder vom Desktop landen nicht in
der Mediathek und könnten auf der Seite nicht erscheinen. Laden Sie das
Bild in die Mediathek und fügen Sie es über **Bild einfügen** ein.

**Frage:** Im Editor sieht die Schrift anders aus als auf der Seite.

Antwort: Der Editor zeigt Texte in Helvetica, die Seite in MAN Europe
Condensed. Zeilen können deshalb an anderer Stelle umbrechen. Prüfen Sie
das Ergebnis in der Ansicht **Desktop** oder **Mobil** im Kopf des Fensters.

**Frage:** Ich habe auf Mobil ein Element gelöscht, auf dem Desktop ist es noch da.

Antwort: Das ist gewollt. Auf Mobil gelöscht heißt „auf Mobil
ausgeblendet“. Rechts unter **Auf Mobil ausgeblendet** holen Sie es mit
**Wieder einblenden** zurück. Löschen Sie es im Reiter **Desktop**,
verschwindet es überall.

**Frage:** Nach dem Bearbeiten ist ein Wort nicht mehr fett oder farbig.

Antwort: Eine Zeile, die Sie auf der Fläche ändern, übernimmt Format, Farbe
und Fettung ihres ersten Wortes; Wechsel mitten in der Zeile gehen dabei
verloren. Unveränderte Zeilen behalten ihre Hervorhebungen. Ändern Sie
Zeilen mit gemischter Hervorhebung deshalb möglichst in InDesign und
importieren Sie neu.

**Frage:** Auf dem Handy erscheint statt der Grafik „Infografik anzeigen“.

Antwort: Die Grafik wäre zu klein zum Lesen, und unter **Wenn die Grafik zu
schmal wird** ist der Link eingestellt. Legen Sie ein eigenes Mobil-Layout
an oder stellen Sie auf **Skalieren** um.

**Frage:** Eine Einstellung aus der Leiste der Fläche springt sofort zurück.

Antwort: Die Seite zeichnet nur, was die Grafik speichern kann. Nicht
unterstützt sind Deckkraft, Füllmuster, der handgezeichnete Stil, Gruppen,
Links, Sperren, Zuschneiden von Bildern, runde Ecken an Linien, Rauten und
Bildern, gebogene und gewinkelte Pfeile sowie gestrichelte Formen. Der Editor
setzt sie zurück; die meisten davon blendet er gar nicht erst ein. Jede
Pfeilspitze wird zum gefüllten Dreieck, gepunktete Linien werden
gestrichelt. Farben, Strichstärke, gestrichelte Linien und runde Ecken an
Rechtecken bleiben frei wählbar.
