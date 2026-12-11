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
 * Was der Konfigurationsdialog zeigt: ein Vollbild-Fenster im gemeinsamen
 * Rahmen von `@man/config-ui` am Feld `illustration`.
 *
 * Der Editor kommt erst, wenn ein Dialog ihn zeigt: Excalidraw und
 * `@man/config-ui` gehören nicht ins Seitenbündel, das jede Leserin lädt.
 * Hier bleiben nur Rahmen-Optionen und Status.
 */

import * as React from "react";
import { Shapes } from "lucide-react";

import { FieldModalShellOptions, startFieldModalInjector } from "@shared/config-modal";
import { LoadBoundary, retryableLazy } from "@shared/lazy-retry";

import { ILLUSTRATION_ATTRIBUTE } from "./configuration-schema";
import { illustrationChangesStatus } from "./editor-rules";
import { emptyConfig, parseConfig, serializeConfig } from "./model/config";
import { IllustrationConfig } from "./model/types";

const loadEditor = () => import("./editor/illustration-editor");

/**
 * Nachladbar mit Wiederholung, nicht `React.lazy`: das merkt sich ein
 * gescheitertes Laden bis zum Neuladen der Seite (`@shared/lazy-retry`).
 */
const LazyIllustrationEditor = retryableLazy(() =>
  loadEditor().then((module) => ({ default: module.IllustrationEditor })),
);

/** Die Hilfe aus demselben Chunk wie der Editor. */
const LazyIllustrationEditorHelp = retryableLazy(() =>
  loadEditor().then((module) => ({ default: module.IllustrationEditorHelp })),
);

const LOADING = <p className="p-6 text-sm text-muted-foreground">Editor wird geladen …</p>;

/** Was der gemeinsame Rahmen von der Illustration wissen muss. Offengelegt für Tests. */
export const illustrationEditorShell: FieldModalShellOptions<IllustrationConfig> = {
  widgetName: "Illustration",
  title: "Illustration bearbeiten",
  icon: Shapes,
  preview: true,
  help: (
    <LoadBoundary what="Die Hilfe">
      <React.Suspense fallback={null}>
        <LazyIllustrationEditorHelp />
      </React.Suspense>
    </LoadBoundary>
  ),
  statusText: illustrationChangesStatus,
};

/**
 * Wartet auf den Konfigurationsdialog des Widgets und setzt das Fenster an
 * die Stelle des Feldes `illustration`.
 *
 * @param root der zu beobachtende Teilbaum; standardmäßig das Dokument.
 * @returns eine Funktion, die die Beobachtung beendet und alles abbaut.
 */
export function startIllustrationDialog(root: ParentNode = document): () => void {
  return startFieldModalInjector<IllustrationConfig>({
    fieldKey: ILLUSTRATION_ATTRIBUTE,
    root,
    reopenLabel: "Illustration bearbeiten",
    modalTestId: "illustration-editor-modal",
    reopenTestId: "illustration-editor-reopen",
    parse: (raw) => parseConfig(raw) ?? emptyConfig(),
    serialize: serializeConfig,
    shell: illustrationEditorShell,
    render: ({ value, onChange }) => (
      <React.Suspense fallback={LOADING}>
        <LazyIllustrationEditor value={value} onChange={onChange} />
      </React.Suspense>
    ),
  });
}
