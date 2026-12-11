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

/**
 * Die Hilfe des Fensters in der Leiste des Rahmens. Tasten und den Satz zu
 * „Übernehmen“ ergänzt der Rahmen selbst; hier steht nur, was es nur in
 * diesem Widget gibt.
 */

import React, { ReactElement } from "react";

export function IllustrationEditorHelp(): ReactElement {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5" data-testid="illustration-editor-help">
      <li>
        <strong>Desktop</strong> und <strong>Mobil</strong> sind zwei eigene Layouts derselben Elemente. Ohne
        Mobil-Layout zeigt das Handy die Desktop-Grafik verkleinert; „Eigene Mobil-Version erstellen“ kopiert sie
        zum Umbauen.
      </li>
      <li>
        Texte, Formen, Linien und Pfeile zeichnen Sie direkt auf der Fläche. Text ändern wirkt in allen Layouts;
        Löschen im Reiter <strong>Desktop</strong> entfernt überall, im Reiter <strong>Mobil</strong> blendet es nur
        aus. Verschieben und Größe wirken nur im gewählten Reiter.
      </li>
      <li>
        Die <strong>Farbleiste</strong> über der Fläche färbt die Auswahl mit den MAN-Farben; jede andere Farbe
        geht über das Farbfeld.
      </li>
      <li>
        <strong>Bilder</strong> kommen nur aus der Mediathek: „Bild einfügen“ oder ein Bild aus der Leiste auf
        die Fläche ziehen. Aus der Zwischenablage eingefügte Bilder werden entfernt.
      </li>
      <li>Schriftgrößen je Textformat, Hintergrund und Alternativtext stehen rechts unter „Einstellungen“.</li>
    </ul>
  );
}
