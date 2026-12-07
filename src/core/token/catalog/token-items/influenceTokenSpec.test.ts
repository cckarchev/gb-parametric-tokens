import { describe, expect, it } from "vitest";

import { DEFAULT_SHARED_CONFIG } from "./defaultSharedConfig";
import { buildInfluenceTokenSpec } from "./influenceTokenSpec";

const GUILD_ICON_ID = "Brewers";
const GUILD_ICON_SCALE = 1.5;

describe("buildInfluenceTokenSpec", () => {
  it("takes the crest close to the rim, measured from its default size", () => {
    const spec = buildInfluenceTokenSpec(GUILD_ICON_ID, GUILD_ICON_SCALE, {
      ...DEFAULT_SHARED_CONFIG,
      influenceIconId: GUILD_ICON_ID,
      discToken: { crestScale: 0.5 },
    });

    expect(spec.icons[0].rimReach?.referenceScale).toBeCloseTo(
      DEFAULT_SHARED_CONFIG.discToken.crestScale * GUILD_ICON_SCALE,
    );
  });
});
