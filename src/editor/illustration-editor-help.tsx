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
 * Die Hilfe des Fensters in der Leiste des Rahmens. Die Tasten des Fensters
 * (Übernehmen, Rückgängig …) und den Satz zu „Übernehmen“ ergänzt der Rahmen
 * selbst; hier steht nur, was es nur in diesem Widget gibt: die Layouts, die
 * Werkzeugleiste und Excalidraws Kürzel auf der Fläche, so wie die Tooltips
 * der Leiste sie nennen.
 */

import React, { ReactElement } from "react";

interface Shortcut {
  keys: readonly string[];
  action: string;
}

/** Die wichtigsten Kürzel auf der Fläche; Schreibweise wie in der Tastentabelle des Rahmens. */
const SHORTCUTS: readonly Shortcut[] = [
  { keys: ["V"], action: "Auswahl" },
  { keys: ["H"], action: "Hand" },
  { keys: ["R"], action: "Rechteck" },
  { keys: ["O"], action: "Ellipse" },
  { keys: ["D"], action: "Raute" },
  { keys: ["L"], action: "Linie" },
  { keys: ["A"], action: "Pfeil" },
  { keys: ["T"], action: "Text" },
  { keys: ["Q"], action: "Werkzeug behalten" },
  { keys: ["⌘/Strg", "D"], action: "Duplizieren" },
  { keys: ["Entf"], action: "Löschen" },
  { keys: ["⌘/Strg", "G"], action: "Gruppieren" },
  { keys: ["⇧", "⌘/Strg", "G"], action: "Gruppe lösen" },
  { keys: ["⇧", "⌘/Strg", "L"], action: "Sperren" },
  { keys: ["⇧", "1"], action: "Alles einpassen" },
];

const KBD =
  "inline-flex min-w-6 items-center justify-center rounded border border-b-2 bg-muted px-1.5 font-mono text-xs text-foreground";

function ShortcutTable(): ReactElement {
  return (
    <table className="w-full border-collapse text-sm">
      <caption className="sr-only">Tasten auf der Fläche</caption>
      <tbody>
        {SHORTCUTS.map(({ keys, action }) => (
          <tr key={action} className="border-b last:border-b-0">
            <td className="py-1.5 pr-3 whitespace-nowrap">
              <span className="inline-flex gap-1">
                {keys.map((key) => (
                  <kbd key={key} className={KBD}>
                    {key}
                  </kbd>
                ))}
              </span>
            </td>
            <td className="py-1.5 text-foreground">{action}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function IllustrationEditorHelp(): ReactElement {
  return (
    <div className="flex flex-col gap-5" data-testid="illustration-editor-help">
      <ul className="flex list-disc flex-col gap-2 pl-5">
        <li>
          <strong>Desktop</strong> und <strong>Mobil</strong> sind zwei eigene Layouts derselben Elemente. Ohne
          Mobil-Layout zeigt das Handy die Desktop-Grafik verkleinert; „Eigene Mobil-Version erstellen“ kopiert sie
          zum Umbauen.
        </li>
        <li>
          Die Werkzeugleiste über der Fläche: <strong>Werkzeuge</strong> zum Zeichnen, <strong>Stil</strong> für
          Farben, Strich und Text, <strong>Anordnen</strong>, <strong>Einfügen</strong> für Icons, Gruppen und Sperre,{" "}
          <strong>Bausteine</strong> und rechts die <strong>Ansicht</strong>. Die Leiste zeigt nur, was zur Auswahl
          passt; ohne Auswahl stellt <strong>Stil</strong> das nächste Element ein.
        </li>
        <li>
          Text ändern wirkt in allen Layouts; Löschen im Reiter <strong>Desktop</strong> entfernt überall, im Reiter{" "}
          <strong>Mobil</strong> blendet es nur aus. Verschieben und Größe wirken nur im gewählten Reiter.
        </li>
        <li>
          <strong>Verbinden</strong> legt einen Pfeil zwischen zwei gewählten Formen an, von der zuerst gewählten zur
          zweiten. Er folgt, wenn Sie eine Form verschieben.
        </li>
        <li>
          Gesperrte Elemente lassen sich nicht anklicken. Heben Sie die Auswahl auf und klicken Sie auf{" "}
          <strong>Alle entsperren</strong>.
        </li>
        <li>
          Eingefügte oder ersetzte Icons, Bausteine und Bilder sowie Textformat, Fett und senkrechte Ausrichtung nimmt
          nur{" "}
          <strong>Rückgängig</strong> im Kopf des Fensters zurück, nicht ⌘/Strg Z auf der Fläche.
        </li>
        <li>
          <strong>Bilder</strong> kommen nur aus der Mediathek: „Bild einfügen“ oder ein Bild aus der Leiste auf die
          Fläche ziehen. Aus der Zwischenablage eingefügte Bilder werden entfernt.
        </li>
        <li>Schriftgrößen je Textformat, Hintergrund und Alternativtext stehen rechts unter „Einstellungen“.</li>
      </ul>
      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Tasten auf der Fläche</h3>
        <ShortcutTable />
      </section>
    </div>
  );
}
