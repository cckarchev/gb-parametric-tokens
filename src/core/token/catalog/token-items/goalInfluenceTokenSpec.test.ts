import { describe, expect, it } from "vitest";

import { DEFAULT_SHARED_CONFIG } from "./defaultSharedConfig";
import { buildGoalInfluenceTokenSpec } from "./goalInfluenceTokenSpec";
import type { GoalInfluenceTuning } from "./tokenItem";

const GUILD_ICON_SCALE = 1.5;
const BOTTOM_CENTER_ANGLE_DEG = 270;

const buildSpec = (overrides: Partial<GoalInfluenceTuning> = {}) =>
  buildGoalInfluenceTokenSpec("Brewers", GUILD_ICON_SCALE, {
    ...DEFAULT_SHARED_CONFIG,
    goalInfluence: { ...DEFAULT_SHARED_CONFIG.goalInfluence, ...overrides },
  });

describe("buildGoalInfluenceTokenSpec", () => {
  it("reads Goal and Influence by default", () => {
    const texts = buildSpec().lines.map((line) => line.text);

    expect(texts).toEqual(["Goal", "Influence"]);
  });

  it("prints the edited texts, without the spaces around them", () => {
    const spec = buildSpec({ topText: " Gol ", bottomText: "+1 INF" });

    expect(spec.lines.map((line) => line.text)).toEqual(["Gol", "+1 INF"]);
  });

  it("keeps the bottom text at the bottom when the top one is empty", () => {
    const spec = buildSpec({ topText: "" });

    expect(spec.lines).toHaveLength(1);
    expect(spec.lines[0]).toMatchObject({
      text: "Influence",
      centerAngleDeg: BOTTOM_CENTER_ANGLE_DEG,
    });
  });

  it("keeps the crest clear of the text while one line is left", () => {
    const spec = buildSpec({ bottomText: "" });

    expect(spec.lines.map((line) => line.text)).toEqual(["Goal"]);
    expect(spec.icons[0].scale).toBeCloseTo(
      DEFAULT_SHARED_CONFIG.ringBadge.crestScale * GUILD_ICON_SCALE,
    );
  });

  it("gives the disc to the crest, at its own scale, when both texts are blank", () => {
    const noTextCrestScale = 1.2;
    const spec = buildSpec({ topText: "", bottomText: "  ", noTextCrestScale });

    expect(spec.lines).toEqual([]);
    expect(spec.shape).toEqual(DEFAULT_SHARED_CONFIG.goalInfluenceShape);
    expect(spec.icons[0].scale).toBeCloseTo(
      noTextCrestScale * GUILD_ICON_SCALE,
    );
    // Measured from the default size, so the setting still makes it smaller or
    // bigger.
    expect(spec.icons[0].rimReach?.referenceScale).toBeCloseTo(
      DEFAULT_SHARED_CONFIG.goalInfluence.noTextCrestScale * GUILD_ICON_SCALE,
    );
  });

  it("prints only the crest, whatever the texts say, when the text is off", () => {
    const spec = buildSpec({ textEnabled: false });

    expect(spec).toEqual(buildSpec({ topText: "", bottomText: "" }));
  });

  it("doesn't take the crest to the rim while there is text around it", () => {
    expect(buildSpec().icons[0].rimReach).toBeUndefined();
  });
});
