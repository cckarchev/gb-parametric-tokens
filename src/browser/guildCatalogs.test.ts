import { describe, expect, it } from "vitest";

import manifestData from "@/../public/icons/manifest.json";

import { guildCatalogs } from "./guildCatalogs";

describe("guildCatalogs", () => {
  it("only points generic tokens at icons that exist in the icon manifest", () => {
    const knownIconIds = new Set(manifestData.map((entry) => entry.id));
    const unknownIconIds = guildCatalogs
      .flatMap((catalog) => catalog.genericTokens)
      .flatMap((token) => token.iconId ?? [])
      .filter((iconId) => !knownIconIds.has(iconId));

    expect(unknownIconIds).toEqual([]);
  });
});
