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

import { setPublicPathFromBundle } from "@shared/public-path";

// Muss vor jedem dynamischen `import()` laufen, damit nachgeladene Teile von
// dem CDN kommen, von dem das Bundle stammt, und nicht von der Wirtsseite.
setPublicPathFromBundle("illustration-widget.js");
import React from "react";
import ReactDOM from "react-dom/client";

import { BaseBlock, BlockDefinition, BlockFactory, ExternalBlockDefinition } from "widget-sdk";
import { startWidget } from "@shared/dev-mode/start-widget";
import { getTranslationRegistry } from "@shared/translation/registry";

import { configurationSchema, ILLUSTRATION_ATTRIBUTE, uiSchema } from "./configuration-schema";
import { IllustrationWidget, IllustrationWidgetProps } from "./illustration-widget";
import { ILLUSTRATION_WIDGET_TAG } from "./model/config";
import { illustrationTranslationProvider } from "./translation-provider";
import { startIllustrationDialog } from "./illustration-dialog";
import icon from "../resources/illustration-widget.svg";
import pkg from "../package.json";

const widgetAttributes: string[] = [ILLUSTRATION_ATTRIBUTE];

const factory: BlockFactory = (BaseBlockClass, _widgetApi) => {
  return class IllustrationWidgetBlock extends BaseBlockClass implements BaseBlock {
    private _root: ReactDOM.Root | null = null;

    public renderBlock(container: HTMLElement): void {
      this._root ??= ReactDOM.createRoot(container);
      this._root.render(
        <IllustrationWidget
          {...this.parseAttributes<IllustrationWidgetProps>()}
          contentLanguage={this.contentLanguage}
        />,
      );
    }

    public static get observedAttributes(): string[] {
      return widgetAttributes;
    }

    public attributeChangedCallback(...args: [string, string | undefined, string | undefined]): void {
      super.attributeChangedCallback.apply(this, args);
    }
  };
};

const blockDefinition: BlockDefinition = {
  name: ILLUSTRATION_WIDGET_TAG,
  factory: factory,
  attributes: widgetAttributes,
  blockLevel: "block",
  configurationSchema: configurationSchema,
  uiSchema: uiSchema,
  label: "Illustration",
  iconUrl: icon,
};

const externalBlockDefinition: ExternalBlockDefinition = {
  blockDefinition,
  author: pkg.author,
  version: pkg.version,
};

/**
 * Anmelden über `startWidget`: Es fragt zuerst, ob ein lokaler
 * Entwicklungsserver dieses Widget ausliefert. Editor und Übersetzung hängen
 * am Anmelden, nicht am Laden (siehe `hotspot-image-widget/src/index.tsx`).
 * Die Abfrage davor lässt das Modul in Jest laden, wo es keine Wirtsseite gibt.
 */
if (typeof window.defineBlock === "function") {
  void startWidget({
    name: ILLUSTRATION_WIDGET_TAG,
    version: pkg.version,
    register: () => {
      startIllustrationDialog();
      getTranslationRegistry().register(illustrationTranslationProvider);
      window.defineBlock(externalBlockDefinition);
    },
  });
}
