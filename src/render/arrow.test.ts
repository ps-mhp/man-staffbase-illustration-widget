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

import { arrowHead, elbowPath } from "./arrow";

describe("arrowHead", () => {
  it("zeigt in Richtung der Linie", () => {
    expect(arrowHead([10, 0], [0, 0], 4)).toBe("10,0 6,2 6,-2");
    expect(arrowHead([0, 10], [0, 0], 4)).toBe("0,10 -2,6 2,6");
  });

  it("übersteht gleiche Punkte", () => {
    expect(arrowHead([5, 5], [5, 5], 4)).toBe("5,5 1,7 1,3");
  });
});

describe("elbowPath", () => {
  it("rundet Ecken wie Excalidraw mit höchstens 16 px", () => {
    expect(elbowPath([[0, 0], [100, 0], [100, 80]], 16)).toBe("M0 0 L84 0 Q100 0 100 16 L100 80");
  });

  it("nimmt an kurzen Strecken höchstens die halbe Länge", () => {
    expect(elbowPath([[0, 0], [10, 0], [10, 40], [50, 40]], 16)).toBe("M0 0 L5 0 Q10 0 10 5 L10 24 Q10 40 26 40 L50 40");
  });

  it("zeichnet zwei Punkte als gerade Strecke", () => {
    expect(elbowPath([[0, 0], [40, 0]], 16)).toBe("M0 0 L40 0");
  });

  it("rundet in jede Richtung", () => {
    expect(elbowPath([[100, 100], [100, 20], [0, 20]], 16)).toBe("M100 100 L100 36 Q100 20 84 20 L0 20");
  });
});
