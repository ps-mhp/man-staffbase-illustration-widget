# FAQ

**Frage:** Der Import meldet „Die Datei ist kein IDML-Paket (ZIP nicht lesbar).“

Antwort: Die gewählte Datei ist keine IDML-Datei, oft eine `.indd`. Öffnen
Sie die Grafik in InDesign und exportieren Sie sie über **Datei →
Exportieren** im Format **InDesign Markup (IDML)**.

**Frage:** Bei einem Bild steht „In Illustrator als PNG/SVG exportieren oder mit PDF-Kompatibilität speichern“.

Antwort: Der Import wandelt `.ai`-Dateien im Browser in PNG um. Das geht nur,
wenn die Datei mit PDF-Kompatibilität gespeichert ist (in Illustrator
**Datei → Speichern unter**, Option **PDF-kompatible Datei erstellen**; das
ist Standard). Speichern Sie die Datei so neu, oder exportieren Sie sie als
SVG oder PNG und wählen Sie diese Datei mit **Datei wählen**.

**Frage:** Kann ich eine `.ai`-Datei aus der Mediathek wählen?

Antwort: Ja. Unter „Alle Formate“ zeigt die Mediathek-Leiste alle Medien.
Bei **Aus Mediathek**, **Bild einfügen** und **Bilder ohne Datei** lassen
sich Bilder sowie `.ai`- und PDF-Dateien wählen oder auf die Liste ziehen.
Eine gewählte `.ai` wird aus der Mediathek geladen, in PNG umgewandelt („wird
umgewandelt …“), als neues Bild hochgeladen und eingesetzt; die `.ai` selbst
bleibt unverändert. Andere Dateien (etwa `.docx` oder Videos) sind blass
markiert („Kann hier nicht verwendet werden“) und werden mit einer Meldung
abgelehnt.

**Frage:** Welche Datei nimmt der Import, wenn es ein Bild mehrfach gibt?

Antwort: Die schärfste: zuerst die Datei mit genau dem Namen aus InDesign
(etwa die `.ai` selbst), dann eine `.svg`, dann ein Pixelbild (`.png`,
`.jpg`, `.webp`), zuletzt eine `.pdf`. Lässt sich die beste nicht umwandeln,
nimmt der Import die nächste. Das PNG wird doppelt so breit wie der
Rahmen in InDesign erzeugt, höchstens 4096 px.

**Frage:** Ich habe nur die IDML und den HTML-Export, keine `.ai`-Dateien.

Antwort: Das reicht; der HTML-Export ist nur dafür da. Im Ordner `<Name>-web-resources/image` des HTML-Exports
liegt jedes verknüpfte Bild als PNG mit demselben Namen. Ziehen Sie den
Ordner zusammen mit der IDML-Datei in den Import.

**Frage:** Warum reicht der HTML-Export nicht?

Antwort: Der HTML-Export enthält die Bilder, aber nicht, wo und wie gedreht
sie und die Texte auf der Fläche stehen. Diese Angaben stehen nur in der
IDML-Datei. Sie bleibt deshalb die Quelle; der HTML-Export liefert nur die
Bilder.

**Frage:** Im Import steht „Nicht zugeordnet: Datei.png“.

Antwort: Der Dateiname gleicht keinem Bild aus InDesign; die Datei wurde
nicht hochgeladen. Benennen Sie sie wie das Bild in InDesign (die Endung ist
egal) oder wählen Sie sie beim passenden Bild mit **Datei wählen**.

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

**Frage:** Nach der Übersetzung ist ein Text kleiner oder ragt über seinen Rahmen.

Antwort: Die Übersetzung ist länger als der Rahmen. Das Widget verkleinert
die Schrift dann bis auf 75 %; was danach noch übersteht, bleibt sichtbar,
statt abgeschnitten zu werden. Vergrößern Sie den Textrahmen in InDesign
oder im Editor und lassen Sie Puffer (siehe [Vorgaben für
Infografiken](vorgaben.md)).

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

**Frage:** Warum fehlen Deckkraft, Handzeichnung oder andere Schriften?

Antwort: Die Seite zeichnet nur, was die Grafik speichern kann. Nicht
unterstützt sind Deckkraft, Füllmuster, der handgezeichnete Stil, andere
Schriften, Links, Zuschneiden von Bildern, runde Ecken an Linien, Rauten und
Bildern, gebogene Pfeile sowie gestrichelte Formen. Die
[Werkzeugleiste](toolbar.md) bietet sie deshalb nicht an. Kommen sie auf
anderem Weg auf die Fläche, etwa über das Kontextmenü, setzt der Editor sie
sofort zurück. Jede Pfeilspitze wird zum gefüllten Dreieck, gepunktete
Linien werden gestrichelt. Frei wählbar bleiben Farben, Strichstärke,
gestrichelte Linien und Pfeile, runde Ecken an Rechtecken, rechtwinklige
Pfeile, Gruppen und Sperre.

**Frage:** Ein Element lässt sich nicht anklicken.

Antwort: Es ist gesperrt. Klicken Sie auf eine leere Stelle der Fläche,
damit nichts gewählt ist, und dann in der Gruppe **Einfügen** auf **Alle
entsperren**. Die entsperrten Elemente sind danach gewählt; sperren Sie, was
gesperrt bleiben soll, wieder mit **Sperren**. Zeichenfläche und
Hintergrundbild bleiben immer gesperrt.

**Frage:** Wie tausche ich ein Icon aus?

Antwort: Wählen Sie das Icon und klicken Sie in der Gruppe **Einfügen** auf
**Icon ersetzen**. Wählen Sie ein anderes Icon und klicken Sie auf
**Ersetzen**. Farbe, Lage, Höhe, Gruppe und Sperre bleiben. Liegt das Icon in
einer Gruppe, etwa in der **Icon-Kachel**, wählen Sie es zuerst mit
Doppelklick einzeln.

**Frage:** Die Pfeilspitze lässt sich an meiner Linie nicht einschalten.

Antwort: Pfeilspitzen gibt es nur an Pfeilen. Löschen Sie die Linie und
zeichnen Sie mit **Pfeil** (A) neu, oder verbinden Sie zwei Formen mit
**Verbinden**.

**Frage:** Bei der Beschriftung einer Form fehlt die Ausrichtung.

Antwort: Beschriftungen in Formen stehen auf der Seite immer mittig. Die
Ausrichtung gibt es nur für freie Texte. Brauchen Sie einen links- oder
obenbündigen Text in einer Form, legen Sie einen freien Text darüber und
gruppieren Sie beide.

**Frage:** „Verbinden“ oder „Gleiche Breite“ ist gesperrt.

Antwort: **Verbinden** braucht genau zwei gewählte Formen (Rechteck,
Ellipse, Raute, freier Text, Bild oder Icon); Linien, Pfeile und Gesperrtes
zählen nicht. **Gleiche Breite** und **Gleiche Höhe** brauchen mindestens
zwei einzelne Formen, Bilder oder Texte; Gruppen, Linien und Pfeile zählen
nicht.

**Frage:** Strg+Z nimmt ein eingefügtes Icon oder einen Baustein nicht zurück.

Antwort: Icons, Bausteine und Bilder fügt der Editor in die Grafik selbst
ein, nicht als Zeichenschritt der Fläche; ebenso ersetzt er Icons. Das gilt auch für **Textformat**,
**Fett** und **Ausrichtung senkrecht**. Nehmen Sie solche Schritte mit
**Rückgängig** im Kopf des Fensters zurück.

**Frage:** Ein Textrahmen aus InDesign wirkt auf der Fläche niedriger als auf der Seite.

Antwort: Beim Öffnen zeigt die Fläche einen freien Text nur so hoch wie
seine Zeilen. Die Höhe seines Rahmens bleibt trotzdem gespeichert, und die
Seite richtet den Text darin aus (**Ausrichtung senkrecht**). Der Rahmen
bleibt auch beim Verschieben, Drehen, Duplizieren und bei **Gleiche Breite**
erhalten; der Text bricht dann nur neu um. **Gleiche Höhe** macht einen Text
so hoch wie das höchste gewählte Element.

**Frage:** Im Reiter „Mobil“ ist die Werkzeugleiste gesperrt.

Antwort: Es gibt noch kein eigenes Mobil-Layout; der Reiter zeigt die
Desktop-Grafik verkleinert. Klicken Sie auf **Eigene Mobil-Version
erstellen**.
