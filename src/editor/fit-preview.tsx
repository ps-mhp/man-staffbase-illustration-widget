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

import React, { ReactElement, useState } from "react";

import { Note } from "@man/config-ui/form/note";

import type { IllustrationConfig } from "../model/types";
import { Illustration } from "../render/illustration";
import type { FitSummary } from "../render/illustration-svg";

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Kurzer Hinweis für die Vorschau; `null`, wenn alle Texte unverändert passen. */
export function fitNotice({ shrunk, overflowing }: FitSummary): string | null {
  const parts = [
    overflowing > 0 ? count(overflowing, "Text passt", "Texte passen") + " nicht vollständig" : null,
    shrunk > 0 ? count(shrunk, "Text wurde", "Texte wurden") + " verkleinert" : null,
  ].filter((part): part is string => part !== null);
  return parts.length === 0 ? null : `${parts.join(" · ")}.`;
}

/**
 * Vorschau im Editor: markiert eingepasste (gelb) und überlaufende (rot) Texte
 * per CSS (`editor.scss`) und nennt die Anzahl. Die Seite selbst zeigt nichts davon.
 */
export function FitPreview({ config }: { config: IllustrationConfig }): ReactElement {
  const [summary, setSummary] = useState<FitSummary>({ shrunk: 0, overflowing: 0 });
  const notice = fitNotice(summary);
  return (
    <>
      {notice !== null && (
        <Note tone="warning" data-testid="illustration-fit-notice">
          {notice}
        </Note>
      )}
      <div className="illustration-editor__fit-preview">
        <Illustration config={config} onFitChange={setSummary} />
      </div>
    </>
  );
}
