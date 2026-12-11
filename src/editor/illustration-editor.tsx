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
 * Der Editor im Config-Modal: Startauswahl, Reiter Desktop | Mobil, die
 * Fläche (Excalidraw), CI-Farbleiste, Bilder aus der Mediathek und die
 * Seitenleiste. Kommt nur im Modal (`illustration-dialog.tsx`).
 */

import React, { ReactElement, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { DropZone } from "@man/config-ui/drop/drop-zone";
import { Note } from "@man/config-ui/form/note";
import { InspectorPanel } from "@man/config-ui/inspector/inspector-panel";
import { ConfigWorkspace } from "@man/config-ui/layout/config-workspace";
import { Button } from "@man/config-ui/primitives/button";
import { ToolTabs, type ToolTab } from "@man/config-ui/toolbar/tool-tabs";
import { FieldModalContentProps } from "@shared/config-modal";
import { useHotStyle } from "@shared/hot-style";
import { MediaClient, createMediaClient } from "@shared/media/media-client";
import { PickedMedia } from "@shared/media/media-picker";
import { useMediaDrop } from "@shared/media/use-media-drop";
import { useMediaPanel } from "@shared/media/use-media-panel";

import { ILLUSTRATION_WIDGET_TAG } from "../model/config";
import { createLayoutFrom } from "../model/layout-ops";
import { Breakpoint, IllustrationConfig } from "../model/types";
import { Illustration } from "../render/illustration";
import { ImportPanel } from "../import/import-panel";
import editorCss from "../styles/editor.scss";
import { ColorBar, usedColors } from "./color-tools";
import {
  BREAKPOINTS,
  BREAKPOINT_LABEL,
  ColorTarget,
  ConfigUpdate,
  addImage,
  hasLayout,
  isEmptyConfig,
  newElementId,
  withBlankCanvas,
} from "./editor-ops";
import { ExcalidrawCanvas, applySceneColor } from "./excalidraw-host";
import { FitPreview } from "./fit-preview";
import { useImageSlotPicker } from "./image-slot";
import { SettingsPanel } from "./settings-panel";

export { IllustrationEditorHelp } from "./illustration-editor-help";

export interface IllustrationEditorProps
  extends Pick<FieldModalContentProps<IllustrationConfig>, "value" | "onChange"> {
  /** Nur für Tests; sonst die Mediathek der Seite. */
  mediaClient?: MediaClient;
}

const TABS: readonly ToolTab<Breakpoint>[] = BREAKPOINTS.map((id) => ({ id, label: BREAKPOINT_LABEL[id] }));

/** Farben des ersten gewählten Elements; `count` 0 = nichts gewählt. */
interface Picked {
  count: number;
  stroke?: string;
  fill?: string;
}

const NOTHING: Picked = { count: 0 };

/**
 * Ändert über den jüngsten Stand. Rückrufe, die die Mediathek beim Öffnen
 * festhält, sähen sonst einen alten Stand und schrieben ihn zurück.
 */
function useConfigUpdate(value: IllustrationConfig, onChange: (config: IllustrationConfig) => void): ConfigUpdate {
  const latest = useRef(value);
  useLayoutEffect(() => {
    latest.current = value;
  }, [value]);
  return useCallback(
    (change) => {
      const next = change(latest.current);
      if (next === latest.current) return;
      latest.current = next;
      onChange(next);
    },
    [onChange],
  );
}

export function IllustrationEditor({ value, onChange, mediaClient }: IllustrationEditorProps): ReactElement {
  const css = useHotStyle(editorCss, ILLUSTRATION_WIDGET_TAG, "styles/editor.scss");
  const client = useMemo(() => mediaClient ?? createMediaClient(), [mediaClient]);
  const panel = useMediaPanel(client);
  const { openMedia } = panel;
  const update = useConfigUpdate(value, onChange);
  const [tab, setTab] = useState<Breakpoint>(value.base);
  const [generation, setGeneration] = useState(0);
  const [importing, setImporting] = useState(false);
  const [picked, setPicked] = useState<Picked>(NOTHING);
  const [foreign, setForeign] = useState(0);
  const apiRef = useRef<ExcalidrawImperativeAPI | null>(null);
  const shown = hasLayout(value, tab);

  const slots = useImageSlotPicker(client, openMedia);
  const { pickImage } = slots;
  const insertImage = useCallback(
    (media: PickedMedia) => update((current) => addImage(current, tab, media, newElementId())),
    [update, tab],
  );
  const drop = useMediaDrop({ client, adapter: slots.adapter, onPick: insertImage, disabled: !shown });

  const switchTab = (next: Breakpoint): void => {
    apiRef.current = null;
    setPicked(NOTHING);
    setTab(next);
  };

  const selectionChanged = useCallback((ids: string[]) => {
    const first = apiRef.current?.getSceneElements().find((element) => element.id === ids[0]);
    setPicked(ids.length === 0 ? NOTHING : { count: ids.length, stroke: first?.strokeColor, fill: first?.backgroundColor });
  }, []);

  const applyColor = (target: ColorTarget, color: string): void => {
    const api = apiRef.current;
    if (api === null) return;
    applySceneColor(api, target, color);
    setPicked((current) => (target === "stroke" ? { ...current, stroke: color } : { ...current, fill: color }));
  };

  const importButton = (variant: "outline" | "ghost") => (
    <Button variant={variant} size="sm" onClick={() => setImporting(true)}>
      Aus InDesign importieren (.idml)
    </Button>
  );

  if (importing) {
    return (
      <div className="illustration-editor" data-testid="illustration-editor">
        <style>{css}</style>
        {/* Im Rahmen, damit die Mediathek als Leiste andockt statt als Overlay. */}
        <ConfigWorkspace className="min-h-0 flex-1">
          <ImportPanel
            current={value}
            client={client}
            pick={pickImage}
            onImport={(config) => {
              update(() => config);
              apiRef.current = null;
              setPicked(NOTHING);
              setTab(config.base);
              setGeneration((current) => current + 1);
              setImporting(false);
            }}
            onCancel={() => setImporting(false)}
          />
        </ConfigWorkspace>
        {panel.overlay}
      </div>
    );
  }

  if (isEmptyConfig(value)) {
    return (
      <div className="illustration-editor" data-testid="illustration-editor">
        <style>{css}</style>
        <ConfigWorkspace className="min-h-0 flex-1">
          <div className="illustration-editor__start">
            <p>Noch keine Grafik. Womit möchten Sie beginnen?</p>
            <div className="illustration-editor__start-actions">
              <Button onClick={() => update(withBlankCanvas)}>Leere Zeichenfläche</Button>
              {importButton("outline")}
            </div>
          </div>
        </ConfigWorkspace>
        {panel.overlay}
      </div>
    );
  }

  const stage = shown ? (
    <DropZone
      zone={drop}
      busy={drop.busy}
      label="Bild auf die Fläche legen"
      className="illustration-editor__stage"
      data-testid="illustration-stage"
    >
      <ExcalidrawCanvas
        key={`${tab}:${generation}`}
        config={value}
        breakpoint={tab}
        onChange={(next) => update(() => next)}
        onApi={(api) => {
          apiRef.current = api;
        }}
        onSelectionChange={selectionChanged}
        onForeignImages={setForeign}
      />
      {drop.error !== null && (
        <p role="alert" className="illustration-editor__error">
          {drop.error}
        </p>
      )}
    </DropZone>
  ) : (
    <div className="illustration-editor__missing">
      <Note>
        <span className="illustration-editor__note-text">
          {`${BREAKPOINT_LABEL[tab]} zeigt bisher die ${BREAKPOINT_LABEL[value.base]}-Grafik, verkleinert.`}
        </span>
        <Button size="sm" onClick={() => update((current) => createLayoutFrom(current, tab))}>
          {`Eigene ${BREAKPOINT_LABEL[tab]}-Version erstellen`}
        </Button>
      </Note>
      <div className={`illustration-editor__preview illustration-editor__preview--${tab}`}>
        <Illustration config={value} />
      </div>
    </div>
  );

  return (
    <div className="illustration-editor" data-testid="illustration-editor">
      <style>{css}</style>
      <ConfigWorkspace
        className="min-h-0 flex-1"
        inspector={
          <InspectorPanel title="Einstellungen">
            <SettingsPanel config={value} breakpoint={tab} update={update} pickImage={pickImage} />
          </InspectorPanel>
        }
        preview={<FitPreview config={value} />}
      >
        <div className="illustration-editor__main">
          <ToolTabs aria-label="Layout" tabs={TABS} value={tab} onChange={switchTab} actions={importButton("ghost")}>
            <div className="illustration-editor__toolbar">
              <ColorBar
                disabled={!shown || picked.count === 0}
                stroke={picked.stroke}
                fill={picked.fill}
                recent={usedColors(value)}
                onApply={applyColor}
              />
              <Button
                variant="outline"
                size="sm"
                disabled={!shown}
                onClick={() => pickImage("Bild einfügen", insertImage)}
              >
                Bild einfügen
              </Button>
            </div>
          </ToolTabs>
          {slots.status !== null && (
            <p role="status" className="illustration-editor__status">
              {slots.status}
            </p>
          )}
          {foreign > 0 && (
            <Note tone="warning" data-testid="illustration-foreign-images">
              <span className="illustration-editor__note-text">
                Eingefügte Bilder ohne Mediathek-Datei wurden entfernt. Bitte über „Bild einfügen“ wählen.
              </span>
              <Button variant="ghost" size="sm" onClick={() => setForeign(0)}>
                Ausblenden
              </Button>
            </Note>
          )}
          {stage}
        </div>
      </ConfigWorkspace>
      {panel.overlay}
    </div>
  );
}
