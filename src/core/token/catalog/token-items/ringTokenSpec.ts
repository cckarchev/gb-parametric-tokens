import { BOTTOM_CENTER_ANGLE_DEG } from "../../geometry/angleConventions";
import { TEXT_COLOR_GROUP_ID } from "../../mesh/colorGroups";
import type { LineSpec, TokenSpec } from "../../types";
import { computeRingTextRadii } from "./ringTextRadii";
import type { SharedConfig } from "./tokenItem";
import { buildIconSpec, sharedTokenFields } from "./tokenSpecParts";

// The round badge with a centered crest and two curved lines, as on Goal
// Influence and any effect with the "ring" layout.
export const buildRingTokenSpec = (
  topText: string | undefined,
  bottomText: string | undefined,
  guildIconId: string,
  guildIconScale: number,
  sharedConfig: SharedConfig,
): TokenSpec => {
  const { textSizeMm, textInsetMm, crestScale, fontId } =
    sharedConfig.ringBadge;
  // The text's ink sits textInsetMm in from the rim.
  const radii = computeRingTextRadii(
    sharedConfig.goalInfluenceShape.diameterMm,
    textInsetMm,
    textSizeMm,
    fontId,
  );

  const lines: LineSpec[] = [];

  if (topText !== undefined) {
    lines.push({
      text: topText,
      sizeMm: textSizeMm,
      radiusMm: radii.topMm,
      colorGroup: TEXT_COLOR_GROUP_ID,
    });
  }

  if (bottomText !== undefined) {
    lines.push({
      text: bottomText,
      sizeMm: textSizeMm,
      radiusMm: radii.bottomMm,
      // Explicit, so it stays at the bottom when there is no top line.
      centerAngleDeg: BOTTOM_CENTER_ANGLE_DEG,
      colorGroup: TEXT_COLOR_GROUP_ID,
    });
  }

  return {
    version: 1,
    shape: sharedConfig.goalInfluenceShape,
    textLayout: "ring",
    lines,
    // At guildIconScale 1 the default crest scale still clears the text.
    icons: [
      buildIconSpec(
        guildIconId,
        "center",
        crestScale * guildIconScale,
        sharedConfig,
      ),
    ],
    // No ring border, unlike Momentum: around a guild crest, which isn't round,
    // it reads as a second circle.
    decorations: [],
    ...sharedTokenFields(sharedConfig),
    fontId,
  };
};
