# Einstellungen

Im Konfigurationsdialog des Widgets steht nur ein Knopf: **Illustration
bearbeiten**. Er öffnet das Vollbild-Fenster **Illustration bearbeiten**, in
dem alles gepflegt wird. Das Fenster öffnet sich beim Öffnen der
Einstellungen auch von selbst. **Übernehmen** speichert alles zusammen im
Feld `illustration`.

## Aufbau des Fensters

| Bereich | Inhalt |
| --- | --- |
| Kopf | Name des Widgets, Status („1 Element geändert · 1 Bild ohne Datei“), Rückgängig/Wiederholen, Umschalter **Editor · Desktop · Tablet · Mobil** für die Vorschau, Hilfe, **Abbrechen** und **Übernehmen**. |
| Mitte | Die Reiter **Desktop** und **Mobil**, daneben **Aus InDesign importieren (.idml)**; darunter die Werkzeugleiste (siehe [Werkzeugleiste](toolbar.md)) und die Zeichenfläche. |
| Rechts | **Einstellungen** des gewählten Layouts und der ganzen Grafik. |

**Rückgängig** und **Wiederholen** im Kopf nehmen ganze Bearbeitungsschritte
zurück, auch geänderte Einstellungen; Strg+Z auf der Fläche nimmt nur
Zeichenschritte zurück. Eingefügte oder ersetzte Icons, Bausteine und Bilder sowie
**Textformat**, **Fett** und **Ausrichtung senkrecht** aus der Werkzeugleiste
nimmt nur **Rückgängig** im Kopf zurück. Beschriftungen in Formen erhalten bei jeder
Aktualisierung der Fläche eine feste Kennung; ältere Strg+Z-Schritte für
diese Beschriftungen wirken danach nicht mehr.

## Einstellungen rechts

| Einstellung | Abschnitt | Beschreibung |
| --- | --- | --- |
| Breite (px), Höhe (px) | Zeichenfläche Desktop / Mobil | Größe der Fläche des gewählten Layouts. Die Grafik wird auf der Seite immer auf die verfügbare Breite skaliert; die Zahlen bestimmen das Seitenverhältnis und wie groß Schrift im Verhältnis wirkt. Neue Flächen sind 1000 × 600 px. |
| Hintergrundfarbe | Zeichenfläche | Farbe hinter allen Elementen, je Layout. **Keine** lässt die Fläche durchsichtig. |
| Hintergrundbild | Zeichenfläche | Ein Bild aus der Mediathek, das die Fläche füllt, je Layout. Gewählt über **Hintergrundbild wählen** (danach **Hintergrundbild ändern**), entfernt über **Hintergrundbild entfernen**. |
| Auf Mobil ausgeblendet | nur im Reiter Mobil | Elemente, die nur auf dem Desktop erscheinen, je mit **Wieder einblenden**. Dazu bei Bedarf der Hinweis „2 neue Elemente aus Desktop übernehmen?“ mit **Übernehmen**. |
| Bilder ohne Datei | erscheint bei Bedarf | Bilder, die noch keine Datei aus der Mediathek haben, etwa nach einem Import, je mit **Datei wählen**. Sie bleiben auf der Seite leer. |
| Textformate | Textformate | Die Schriftgröße in px je Absatzformat (Feld „‹Format›: Schriftgröße (px)“), für alle Texte dieses Formats. |
| Wenn die Grafik zu schmal wird | Darstellung | `Skalieren` (voreingestellt): die Grafik wird weiter verkleinert. `Link „Infografik anzeigen“`: statt der Grafik erscheint eine Kachel, die sie im Vollbild öffnet. |
| Mobil-Layout unter (px) | Darstellung | Ab welcher Breite des Widgets das Mobil-Layout gilt. Voreingestellt 600. Ohne Mobil-Layout ohne Wirkung. |
| Alternativtext | Darstellung | Beschreibt die Grafik für Screenreader. Die Texte der Grafik bleiben zusätzlich als Text lesbar. |

## Was übersetzt wird

Die automatische Übersetzung erfasst alle Texte der Grafik, den
Alternativtext und die Beschreibungen der Bilder. Lage, Größe und Farben
bleiben, wie sie sind; ein übersetzter, längerer Text bricht in seiner Form
um. Passt er nicht mehr, verkleinert die Seite seine Schrift bis auf 75 %;
was dann noch übersteht, bleibt sichtbar (siehe [Vorgaben für
Infografiken](vorgaben.md)).
