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
 * Das Fenster im gemeinsamen Rahmen, eingehängt in ein echtes RJSF-Formular
 * mit dem Schema des Widgets. Excalidraw selbst ist ersetzt: jsdom hat kein
 * Canvas, und die Fläche testen `editor/*.test.tsx`.
 */

import * as React from "react";
import { act, render } from "@testing-library/react";
import Form from "@rjsf/mui";
import validator from "@rjsf/validator-ajv8";

import { clickElement, modalRoot, queryAllInModal, queryInModal, settleEditor } from "@shared/ui/config-modal.testing";

import { configurationSchema, uiSchema } from "./configuration-schema";
import { illustrationEditorShell, startIllustrationDialog } from "./illustration-dialog";
import { emptyConfig, parseConfig, serializeConfig } from "./model/config";
import { sampleConfig } from "./model/config.testing";

jest.mock("./editor/excalidraw-host", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return {
    ExcalidrawCanvas: () => mockReact.createElement("div", { "data-testid": "canvas" }),
    applySceneColor: jest.fn(),
  };
});

const fieldValue = (container: HTMLElement): string =>
  container.querySelector<HTMLTextAreaElement>("#root_illustration")?.value ?? "";

async function open(formData: Record<string, string>): Promise<{ container: HTMLElement; stop: () => void }> {
  const { container } = render(
    <Form schema={configurationSchema} uiSchema={uiSchema} validator={validator} formData={formData} />,
  );
  let stop = (): void => {};
  await act(async () => {
    stop = startIllustrationDialog(container);
  });
  await settleEditor('[data-testid="illustration-editor"]', 6);
  return { container, stop };
}

const button = (text: string): HTMLElement | undefined =>
  queryAllInModal<HTMLElement>("button").find((element) => element.textContent?.trim() === text);

describe("startIllustrationDialog", () => {
  it("öffnet den Editor im gemeinsamen Rahmen", async () => {
    const { stop } = await open({ illustration: "" });

    expect(modalRoot()?.textContent).toContain("Illustration");
    expect(modalRoot()?.querySelector("h1")).toHaveTextContent("Illustration bearbeiten");
    expect(queryInModal('[data-testid="illustration-editor"]')).not.toBeNull();
    expect(button("Leere Zeichenfläche")).toBeDefined();

    await act(async () => stop());
  });

  it("schreibt eine neue Zeichenfläche beim Übernehmen ins Feld", async () => {
    const { container, stop } = await open({ illustration: "" });

    await clickElement(button("Leere Zeichenfläche"));
    expect(queryInModal('[data-testid="canvas"]')).not.toBeNull();
    await clickElement(queryInModal('[data-testid="config-shell-apply"]'));

    expect(parseConfig(fieldValue(container))?.layouts.desktop).toMatchObject({ width: 1000, height: 600 });
    await act(async () => stop());
  });

  it("lässt eine gespeicherte Grafik durch Öffnen und Übernehmen unverändert", async () => {
    const saved = serializeConfig(sampleConfig());
    const { container, stop } = await open({ illustration: saved });

    expect(queryInModal('[data-testid="canvas"]')).not.toBeNull();
    await clickElement(queryInModal('[data-testid="config-shell-apply"]'));

    expect(fieldValue(container)).toBe(saved);
    await act(async () => stop());
  });
});

describe("illustrationEditorShell", () => {
  it("heißt wie das Widget, zeigt eine Vorschau und nennt Änderungen", () => {
    expect(illustrationEditorShell).toMatchObject({
      widgetName: "Illustration",
      title: "Illustration bearbeiten",
      preview: true,
    });
    expect(illustrationEditorShell.validate).toBeUndefined();
    expect(illustrationEditorShell.statusText?.(sampleConfig(), emptyConfig())).toBe("4 Elemente geändert");
  });
});
