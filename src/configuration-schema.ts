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

import { UiSchema } from "@rjsf/utils";
import { JSONSchema7 } from "json-schema";

import { ILLUSTRATION_ATTRIBUTE } from "./model/config";

export { ILLUSTRATION_ATTRIBUTE };

export const configurationSchema: JSONSchema7 = {
  properties: {
    [ILLUSTRATION_ATTRIBUTE]: { type: "string", title: "Illustration", default: "" },
  },
};

export const uiSchema: UiSchema = {
  [ILLUSTRATION_ATTRIBUTE]: { "ui:widget": "textarea" },
};

/** Alle Attribute des Widgets; `widgets-json.test.ts` gleicht sie mit `widgets.json` ab. */
export const ALL_ATTRIBUTES: string[] = Object.keys(configurationSchema.properties ?? {});
