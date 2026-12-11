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

import React, { ReactElement, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { startFocusTrap } from "@shared/modal-focus-trap";

import { IllustrationConfig, Layout } from "../model/types";
import { FitSummary, IllustrationSvg } from "./illustration-svg";

interface LinkFallbackProps {
  config: IllustrationConfig;
  layout: Layout;
  /** Stile der Leseansicht; das Overlay hängt außerhalb und braucht sie selbst. */
  css: string;
  /** Inhaltssprache (BCP 47), siehe `IllustrationSvg`. */
  lang?: string;
}

interface TeaserProps extends LinkFallbackProps {
  /** Nur die Kachel meldet; sie zeigt dasselbe Layout wie das Vollbild. */
  onFitChange?: (summary: FitSummary) => void;
}

interface OverlayProps extends LinkFallbackProps {
  onClose: () => void;
}

function Overlay({ config, layout, css, lang, onClose }: OverlayProps): ReactElement {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Fokus bleibt im Overlay, die Seite dahinter scrollt nicht mit.
  useEffect(() => {
    const stopFocusTrap = dialogRef.current === null ? () => {} : startFocusTrap(dialogRef.current);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      stopFocusTrap();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div ref={dialogRef} className="illustration-overlay" role="dialog" aria-modal="true" aria-label={config.altText || "Infografik"}>
      <style>{css}</style>
      <button ref={closeRef} type="button" className="illustration-overlay__close" onClick={onClose}>
        Schließen
      </button>
      <div className="illustration-overlay__scroll">
        <IllustrationSvg config={config} layout={layout} lang={lang} naturalSize />
      </div>
    </div>
  );
}

/** Kachel „Infografik anzeigen“; öffnet die Grafik in natürlicher Größe zum Scrollen und Zoomen. */
export function LinkFallback({ config, layout, css, lang, onFitChange }: TeaserProps): ReactElement {
  const [open, setOpen] = useState(false);
  const teaserRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    teaserRef.current?.focus();
  }, []);

  return (
    <>
      <button
        ref={teaserRef}
        type="button"
        className="illustration__teaser"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <IllustrationSvg config={config} layout={layout} lang={lang} onFitChange={onFitChange} decorative />
        <span className="illustration__teaser-label">Infografik anzeigen</span>
      </button>
      {open && createPortal(<Overlay config={config} layout={layout} css={css} lang={lang} onClose={close} />, document.body)}
    </>
  );
}
