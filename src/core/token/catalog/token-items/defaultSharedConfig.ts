import {
  DEFAULT_ARC_SHAPE,
  DEFAULT_COLOR_GROUPS,
  DEFAULT_DISC_SHAPE,
  DEFAULT_FIT_POLICY,
  DEFAULT_STYLE,
} from "../../defaultShapeAndStyle";
import { FALLBACK_ICON_ID } from "../../icons/iconManifest";
import { DEFAULT_PRINT_PROFILE_ID } from "../../printProfiles";
import {
  DEFAULT_BODY_FONT_ID,
  DEFAULT_DISPLAY_FONT_ID,
} from "../../text/fontCatalog";
import type { DiscShapeSpec } from "../../types";
import type { SharedConfig, TokenTuning } from "./tokenItem";

const DEFAULT_GOAL_INFLUENCE_SHAPE: DiscShapeSpec = {
  type: "disc",
  diameterMm: 20,
};
// Measured against the real DEFAULT_ARC_SHAPE's 6mm band via the real pipeline
// (computeReliefComponents): the largest sizes that fit a two-line label like
// "Command" / "-2/-2 MOV" without truncating or overlapping the ribbon edges.
const DEFAULT_NAME_SIZE_MM = 3;
const DEFAULT_EFFECT_SIZE_MM = 1.9;
// A lone name only grows as far as the crests allow: a long one is shrunk to
// fit between them (see computeArcReliefComponents.ts), so this mostly enlarges
// short and medium names.
const DEFAULT_SINGLE_LINE_NAME_SIZE_MM = 3.5;

// Why each value is what it is lives next to where its builder uses it (for
// example why the AOE band is 6mm).
export const DEFAULT_TOKEN_TUNING: TokenTuning = {
  discToken: { crestScale: 0.85 },
  characterToken: {
    crestScale: 0.85,
    balanceNameScale: 0.9,
    balanceEffectScale: 1.2,
    singleLineNameSizeMm: DEFAULT_SINGLE_LINE_NAME_SIZE_MM,
    fontId: DEFAULT_BODY_FONT_ID,
  },
  ringBadge: {
    textSizeMm: 2.2,
    textInsetMm: 1,
    crestScale: 0.65,
    fontId: DEFAULT_BODY_FONT_ID,
  },
  goalInfluence: {
    topText: "Goal",
    bottomText: "Influence",
    noTextCrestScale: 0.85,
  },
  // Two fixed letters never need fitting, so they can wear a rounder, wider
  // face than the condensed one the rest of the text needs.
  momentum: {
    textSizeMm: 6,
    fontId: DEFAULT_DISPLAY_FONT_ID,
    ringInsetMm: 0.8,
    ringWidthMm: 0.6,
  },
  // A little heavier than Momentum's ring, on discs twice its size.
  marker: { ringEnabled: true, ringInsetMm: 1, ringWidthMm: 0.8 },
  condition: { iconScale: 0.72 },
  aoe: {
    bandWidthMm: 6,
    fontId: DEFAULT_BODY_FONT_ID,
    ring: { textSizeMm: 3.5 },
    compactDisc: { textSizeMm: 2.6, textInsetMm: 1.4, crestScale: 0.55 },
    crowfoot: {
      spokeCount: 3,
      spokeWidthMm: 5,
      arcSweepDeg: 40,
      cornerRadiusMm: 1.5,
      filletEnabled: true,
      filletRadiusMm: 3,
      textSizeMm: 4,
      spokeTextCenterClearanceMm: 4,
      spokeTextBandMarginMm: 1,
    },
  },
};

export const DEFAULT_SHARED_CONFIG: SharedConfig = {
  arcShape: DEFAULT_ARC_SHAPE,
  discShape: DEFAULT_DISC_SHAPE,
  goalInfluenceShape: DEFAULT_GOAL_INFLUENCE_SHAPE,
  style: DEFAULT_STYLE,
  fitPolicy: DEFAULT_FIT_POLICY,
  printProfileId: DEFAULT_PRINT_PROFILE_ID,
  colorGroups: DEFAULT_COLOR_GROUPS,
  // Stands in only until a guild has loaded; useTokenGenerator overwrites it
  // with that guild's own icon id.
  influenceIconId: FALLBACK_ICON_ID,
  nameSizeMm: DEFAULT_NAME_SIZE_MM,
  effectSizeMm: DEFAULT_EFFECT_SIZE_MM,
  showSecondLine: true,
  balanceTwoLineSizes: false,
  iconOverflowBehavior: "grow",
  aoeTemplateVariant: "ring",
  tiltForSupports: false,
  ...DEFAULT_TOKEN_TUNING,
};
