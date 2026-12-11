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

import { ensureFontFaces, FONT_STYLE_ID } from "./font-face";

describe("ensureFontFaces", () => {
  it("hängt @font-face einmal ins Dokument", async () => {
    await Promise.all([ensureFontFaces(), ensureFontFaces()]);
    await ensureFontFaces();
    const styles = document.querySelectorAll(`#${FONT_STYLE_ID}`);
    expect(styles).toHaveLength(1);
    expect(styles[0]?.textContent).toContain("Man Europe Condensed");
    expect(styles[0]?.textContent).toContain("ManEuropeCondensed_Regular.woff2");
  });
});
