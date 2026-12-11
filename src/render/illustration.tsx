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

import React, { ReactElement, useEffect } from "react";
import { useHotStyle } from "@shared/hot-style";

import { ILLUSTRATION_WIDGET_TAG } from "../model/config";
import { IllustrationConfig } from "../model/types";
import styles from "../styles/illustration.scss";
import { chooseLayout } from "./choose-layout";
import { ensureFontFaces } from "./font-face";
import { FitSummary, IllustrationSvg } from "./illustration-svg";
import { LinkFallback } from "./link-fallback";
import { useContainerWidth } from "./use-container-width";

export interface IllustrationProps {
  config: IllustrationConfig | null;
  /** Inhaltssprache (BCP 47) für die Silbentrennung; ohne gilt die Sprache der Seite. */
  lang?: string;
  /** Siehe `IllustrationSvg`; nur die Vorschau im Editor nutzt es. */
  onFitChange?: (summary: FitSummary) => void;
}

/** Leseansicht: wählt das Layout nach eigener Breite und zeigt SVG oder Kachel. */
export function Illustration({ config, lang, onFitChange }: IllustrationProps): ReactElement {
  const css = useHotStyle(styles, ILLUSTRATION_WIDGET_TAG, "styles/illustration.scss");
  const [ref, width] = useContainerWidth();
  const choice = config === null ? null : chooseLayout(config, width);

  useEffect(() => {
    void ensureFontFaces();
  }, []);

  let body: ReactElement;
  if (config === null || choice === null) {
    body = <p className="illustration__placeholder">Noch keine Grafik angelegt.</p>;
  } else if (choice.mode === "link") {
    body = <LinkFallback config={config} layout={choice.layout} css={css} lang={lang} onFitChange={onFitChange} />;
  } else {
    body = <IllustrationSvg config={config} layout={choice.layout} lang={lang} onFitChange={onFitChange} />;
  }

  return (
    <div className="illustration" ref={ref}>
      <style>{css}</style>
      {body}
    </div>
  );
}
