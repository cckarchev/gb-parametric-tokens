import { describe, expect, it } from "vitest";

import { buildExportNames, toSafeName } from "./exportNames";

describe("toSafeName", () => {
  it("turns spaces and symbols into single hyphens, with none at the ends", () => {
    expect(toSafeName("Topping Out! (+1 INF / -2 MOV)")).toBe(
      "Topping-Out-1-INF-2-MOV",
    );
  });

  it("drops accents and apostrophes without splitting the word", () => {
    expect(toSafeName("Señor's Café")).toBe("Senors-Cafe");
    expect(toSafeName("Hunter’s Prey")).toBe("Hunters-Prey");
  });

  it("still returns a name when nothing in the text is usable", () => {
    expect(toSafeName("!?")).toBe("token");
  });
});

describe("buildExportNames", () => {
  it("puts the character before the token's name", () => {
    const names = buildExportNames([
      { group: "Tapper", name: "Commanding Aura" },
      { name: "Goal Influence" },
    ]);

    expect(names).toEqual(["Tapper_Commanding-Aura", "Goal-Influence"]);
  });

  it("numbers names that end up the same, ignoring case", () => {
    const names = buildExportNames([
      { name: "Aura (+1)" },
      { name: "Aura (-1)" },
      { name: "AURA 1" },
    ]);

    expect(names).toEqual(["Aura-1", "Aura-1-2", "AURA-1-3"]);
  });

  it("never numbers a name into one already taken", () => {
    const names = buildExportNames([
      { name: "Aura 2" },
      { name: "Aura" },
      { name: "Aura!" },
    ]);

    expect(names).toEqual(["Aura-2", "Aura", "Aura-3"]);
  });
});
