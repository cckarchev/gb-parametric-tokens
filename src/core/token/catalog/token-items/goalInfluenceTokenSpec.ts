import type { TokenSpec } from "../../types";
import { buildCrestDiscTokenSpec } from "./crestDiscTokenSpec";
import { buildRingTokenSpec } from "./ringTokenSpec";
import type { SharedConfig } from "./tokenItem";

const toLineText = (text: string): string | undefined => {
  const trimmedText = text.trim();

  return trimmedText === "" ? undefined : trimmedText;
};

export const buildGoalInfluenceTokenSpec = (
  guildIconId: string,
  guildIconScale: number,
  sharedConfig: SharedConfig,
): TokenSpec => {
  const { goalInfluence, goalInfluenceShape } = sharedConfig;
  const topText = toLineText(goalInfluence.topText);
  const bottomText = toLineText(goalInfluence.bottomText);
  const hasText = topText !== undefined || bottomText !== undefined;

  // Without text it is a plain crest disc, like Influence, at its own size.
  if (!hasText) {
    return buildCrestDiscTokenSpec(guildIconId, guildIconId, guildIconScale, {
      ...sharedConfig,
      discShape: goalInfluenceShape,
      discToken: { crestScale: goalInfluence.noTextCrestScale },
    });
  }

  return buildRingTokenSpec(
    topText,
    bottomText,
    guildIconId,
    guildIconScale,
    sharedConfig,
  );
};
