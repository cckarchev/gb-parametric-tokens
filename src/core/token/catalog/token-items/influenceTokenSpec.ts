import type { TokenSpec } from "../../types";
import { buildCrestDiscTokenSpec } from "./crestDiscTokenSpec";
import { DEFAULT_TOKEN_TUNING } from "./defaultSharedConfig";
import type { SharedConfig } from "./tokenItem";
import { guildCrestScale, withCrestNearRim } from "./tokenSpecParts";

// One unnumbered chip, printed as many times as the selection's copies:
// Influence is counted by stacking chips. It wears the guild's crest, so it
// takes guildIconScale like any other crest.
export const buildInfluenceTokenSpec = (
  guildIconId: string,
  guildIconScale: number,
  sharedConfig: SharedConfig,
): TokenSpec => {
  const { influenceIconId } = sharedConfig;
  const crestDisc = buildCrestDiscTokenSpec(
    influenceIconId,
    guildIconId,
    guildIconScale,
    sharedConfig,
  );
  const defaultCrestScale =
    DEFAULT_TOKEN_TUNING.discToken.crestScale *
    guildCrestScale(influenceIconId, guildIconId, guildIconScale);

  return withCrestNearRim(crestDisc, defaultCrestScale);
};
