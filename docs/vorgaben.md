# Vorgaben für Infografiken (InDesign und Editor)

Die Texte einer Infografik bleiben echte Texte: Sie werden mit der Seite
übersetzt und in der Schrift der Seite gesetzt. Damit das in jeder Sprache
gut aussieht, beachten Sie beim Anlegen der Grafik die folgenden Vorgaben.

## Textrahmen

- **Lassen Sie Puffer.** Planen Sie jeden Textrahmen mindestens 30 % breiter
  und höher, als der deutsche Text braucht. Übersetzungen sind oft länger
  (Französisch, Spanisch, Italienisch bis etwa +30 %), deutsche
  Zusammensetzungen sind lange Einzelwörter.
- **Passen Sie Rahmen nicht auf den Text ein.** Verwenden Sie in InDesign
  nicht **Objekt → Anpassen → Rahmen an Inhalt anpassen**. Nutzen Sie die
  **Automatische Größenanpassung** (Textrahmenoptionen) nur in
  Wachstumsrichtung, etwa „nur Höhe“ mit fester Oberkante.
- **Keine manuellen Zeilenumbrüche im Fließtext.** Ein Umbruch mit
  Umschalt+Eingabe passt nur zur deutschen Fassung und steht in jeder
  Übersetzung an der falschen Stelle. Lassen Sie den Text im Rahmen
  umbrechen; neue Absätze (Eingabe) sind in Ordnung.
- **Abstand halten.** Setzen Sie Beschriftungen nicht dicht an andere
  Elemente oder an den Rand der Grafik. Ein längerer Text braucht Platz zum
  Wachsen: Oben ausgerichteter Text wächst nach unten, unten ausgerichteter
  nach oben, mittig ausgerichteter in beide Richtungen.

## Text, der übersetzt werden soll

- **Text muss Text bleiben.** Wandeln Sie Text nicht in Pfade um und setzen
  Sie ihn nicht in Bilder (etwa in eine `.ai`-Datei). Solcher Text wird
  nicht übersetzt und nicht gefunden.
- **Schriftgröße.** Auf der Seite gilt die Webgröße je Absatzformat
  (`Infografik_Text` ist mit 14 px vorbelegt, `Infografik_Head` mit 28 px).
  Planen Sie keinen Text kleiner als 14 px Webgröße. Wird die Grafik auf
  schmalen Bildschirmen so klein, dass die kleinste Schrift unter 11 px
  fiele, greift die Einstellung **Wenn die Grafik zu schmal wird**.
- **Schrift.** Auf der Seite stehen alle Texte in MAN Europe Condensed
  (normal und fett), im Editor in Helvetica. Andere Schriften aus InDesign
  werden ersetzt; ihre Laufweite kann abweichen. Auch deshalb braucht jeder
  Rahmen Puffer.

## Im Editor zeichnen

- **Textformate.** Nutzen Sie `Infografik_Text` und `Infografik_Head`. Jeder
  Baustein legt sie an, falls sie fehlen (14 px bzw. 28 px fett).
- **Puffer auch im Editor.** Ein Text, den Sie per Klick schreiben, ist
  genau so breit wie der deutsche Text. Ziehen Sie ihn danach an der Seite
  breiter; dann bricht er im Rahmen um und hat Platz für Übersetzungen. Die
  Platzhalter der Bausteine sind kurz; lassen Sie beim Ersetzen Puffer.
- **Farben.** Die MAN-Farben stehen in der Farbwahl der Gruppe **Stil**
  oben.

## Bilder

- Speichern Sie `.ai`-Dateien mit PDF-Kompatibilität (Illustrator:
  **Datei → Speichern unter**, Option **PDF-kompatible Datei erstellen**)
  oder liefern Sie die Bilder als PNG oder SVG.
- Ändern Sie die Dateinamen der Verknüpfungen nicht. Der Import ordnet die
  Bilder über den Dateinamen zu.

## Lieferung

- Eine IDML-Datei pro Grafik.
- Liefern Sie einen Ordner mit der IDML-Datei und allen verknüpften Bildern,
  am einfachsten über **Datei → Verpacken** in InDesign.
- Farben: Verwenden Sie bevorzugt die MAN-Farben (Anthrazit, Rot, Gelb,
  Grün, Blau, Silber, Weiß, Schwarz). Andere Farben sind möglich.

## Mobilgeräte

- Unter 600 px Breite des Widgets (einstellbar) zeigt die Seite das
  Mobil-Layout, sonst die verkleinerte Desktop-Grafik. Legen Sie für breite
  Grafiken mit kleiner Schrift ein eigenes Mobil-Layout an (siehe
  [Schritt für Schritt](usage.md)).
- Im Mobil-Layout gilt dieselbe Regel: Textrahmen mit Puffer, Abstand zu
  anderen Elementen.

## Was das Widget selbst abfängt

- **Verkleinern bis 75 %, nie unter 11 px.** Passt ein Text in der Sprache
  der Seite nicht in seinen Rahmen, verkleinert das Widget seine Schrift
  schrittweise, höchstens auf 75 %. Die kleinste Schrift des Textes bleibt
  dabei auf dem Bildschirm mindestens 11 px groß; ist sie schon so klein,
  wird nicht verkleinert. Ein einzelnes Wort, das breiter als der Rahmen
  ist, zählt ebenso wie zu viele Zeilen.
- **Silbentrennung.** Texte werden nach der Sprache des Inhalts getrennt.
- **Nie abschneiden.** Was auch verkleinert nicht passt, läuft sichtbar über
  den Rahmen hinaus, statt abgeschnitten zu werden. Es kann dann andere
  Elemente überdecken. Auf der Seite wird nur am rechten und linken Rand
  des Widgets abgeschnitten, damit die Seite nicht seitlich scrollt. In der
  Vollbildansicht hat die Grafik ringsum einen Rand von 4 rem (64 px);
  Überlauf nach oben oder links bleibt erreichbar, solange er in diesen Rand passt; weiter reichender wird
  dort abgeschnitten.
- **Hinweis in der Vorschau.** Die Vorschau im Editor umrandet verkleinerte
  Texte gelb und überlaufende rot und nennt ihre Anzahl. Auf der Seite
  erscheint davon nichts.
- Das ersetzt keinen Puffer: Prüfen Sie die Grafik nach dem Import in den
  Ansichten **Desktop** und **Mobil** im Kopf des Fensters. Die Vorschau
  zeigt die Schrift der Seite, die Fläche des Editors nicht.
