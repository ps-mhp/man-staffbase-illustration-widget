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
import { render, screen } from "@testing-library/react";

import { configurationSchema, uiSchema } from "./configuration-schema";
import { ILLUSTRATION_ATTRIBUTE, serializeConfig } from "./model/config";
import { sampleConfig } from "./model/config.testing";
import { IllustrationWidget } from "./illustration-widget";

describe("IllustrationWidget", () => {
  it("liest die Grafik aus dem Attribut", () => {
    render(<IllustrationWidget illustration={serializeConfig(sampleConfig())} />);
    expect(screen.getByRole("img", { name: "Aufbau einer Batterie" })).toBeInTheDocument();
  });

  it.each([
    ["en_GB", "en-GB"],
    [" de ", "de"],
  ])("setzt die Inhaltssprache %p der Seite als lang %p an die Texte", (contentLanguage, lang) => {
    const { container } = render(
      <IllustrationWidget illustration={serializeConfig(sampleConfig())} contentLanguage={contentLanguage} />,
    );
    expect(container.querySelector(".illustration__text")).toHaveAttribute("lang", lang);
  });

  it.each([undefined, "", "kein lang!"])("lässt lang bei fehlender Inhaltssprache weg (%p)", (contentLanguage) => {
    const { container } = render(
      <IllustrationWidget illustration={serializeConfig(sampleConfig())} contentLanguage={contentLanguage} />,
    );
    expect(container.querySelector(".illustration__text")).not.toHaveAttribute("lang");
  });

  it("zeigt ohne oder mit kaputtem Attribut den Hinweis", () => {
    const { rerender } = render(<IllustrationWidget />);
    expect(screen.getByText("Noch keine Grafik angelegt.")).toBeInTheDocument();
    rerender(<IllustrationWidget illustration="kein json" />);
    expect(screen.getByText("Noch keine Grafik angelegt.")).toBeInTheDocument();
  });
});

describe("Schema", () => {
  it("kennt genau das Attribut illustration, klein geschrieben", () => {
    // Die Wirtsseite schreibt unter dem Schlüssel des Schemas; der DOM macht
    // Attributnamen klein. Eine Abweichung ließe die Grafik stumm leer.
    expect(Object.keys(configurationSchema.properties ?? {})).toEqual([ILLUSTRATION_ATTRIBUTE]);
    expect(ILLUSTRATION_ATTRIBUTE).toBe(ILLUSTRATION_ATTRIBUTE.toLowerCase());
    for (const name of Object.keys(uiSchema)) expect(name).toBe(ILLUSTRATION_ATTRIBUTE);
  });
});
