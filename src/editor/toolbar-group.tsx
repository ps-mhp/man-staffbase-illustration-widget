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
 * Rahmen einer Gruppe in der Werkzeugleiste: Trennstrich davor und eine
 * benannte Gruppe. Der Strich gehört zur Gruppe, damit eine Gruppe, die
 * nichts zeigt (`null`), keinen doppelten Strich hinterlässt; den Strich vor
 * der ersten Gruppe blendet `editor.scss` aus.
 */

import React, { ReactElement, ReactNode } from "react";
import { ToolSeparator } from "@man/config-ui/toolbar/toolbar";

export interface ToolbarGroupFrameProps {
  /** Name der Gruppe für Screenreader, etwa „Werkzeuge“. */
  label: string;
  /** Rückt die Gruppe an den rechten Rand (Ansicht). */
  end?: boolean;
  children: ReactNode;
}

export function ToolbarGroup({ label, end = false, children }: ToolbarGroupFrameProps): ReactElement {
  return (
    <>
      <ToolSeparator
        className={end ? "illustration-toolbar__separator illustration-toolbar__separator--end" : "illustration-toolbar__separator"}
      />
      <div role="group" aria-label={label} className="illustration-toolbar__group">
        {children}
      </div>
    </>
  );
}
