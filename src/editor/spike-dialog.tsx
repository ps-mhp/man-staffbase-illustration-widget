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

import React from "react";
import { startFieldModalInjector } from "@shared/config-modal";
import { LoadBoundary, retryableLazy } from "@shared/lazy-retry";

import { ILLUSTRATION_ATTRIBUTE } from "../configuration-schema";

const LazyHost = retryableLazy(() => import(/* webpackChunkName: "illustration-editor" */ "./excalidraw-host"));

/** Nur Machbarkeitstest: Excalidraw im Shadow Root des Config-Modals. */
export function startSpikeDialog(): () => void {
  return startFieldModalInjector<string>({
    fieldKey: ILLUSTRATION_ATTRIBUTE,
    reopenLabel: "Illustration bearbeiten",
    parse: (raw) => raw,
    serialize: (value) => value,
    shell: { widgetName: "Illustration", title: "Illustration (Machbarkeitstest)" },
    render: () => (
      <LoadBoundary what="Der Editor">
        <React.Suspense fallback={<p>Editor wird geladen …</p>}>
          <LazyHost />
        </React.Suspense>
      </LoadBoundary>
    ),
  });
}
