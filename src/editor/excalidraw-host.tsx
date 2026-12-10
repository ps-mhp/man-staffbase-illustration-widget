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

import React, { ReactElement } from "react";
import { Excalidraw } from "@excalidraw/excalidraw";
import excalidrawCss from "@excalidraw/excalidraw/index.css";

import editorCss from "../styles/editor.scss";

/** Schriftfamilie 2 = „Normal“ (Helvetica), keine Handzeichnungs-Schrift. */
const NORMAL_FONT = 2;

export default function ExcalidrawHost(): ReactElement {
  return (
    <div className="illustration-editor__canvas">
      <style>{excalidrawCss}</style>
      <style>{editorCss}</style>
      <Excalidraw
        handleKeyboardGlobally={false}
        UIOptions={{
          canvasActions: {
            export: false,
            loadScene: false,
            saveToActiveFile: false,
            saveAsImage: false,
            toggleTheme: null,
          },
        }}
        initialData={{ appState: { currentItemRoughness: 0, currentItemFontFamily: NORMAL_FONT } }}
      />
    </div>
  );
}
