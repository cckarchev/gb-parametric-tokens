import { TEXT_COLOR_GROUP_ID } from "../../mesh/colorGroups";
import type { FitPolicy, TokenSpec } from "../../types";
import type { SharedConfig } from "./tokenItem";
import { buildRimRingDecoration, sharedTokenFields } from "./tokenSpecParts";

// "MP" (Momentum Points) is the text printed on the Momentum token itself, not
// a separate token kind: there is no "MP token" in the catalog, only this one.
const MOMENTUM_TEXT = "MP";
// "MP" is fixed and two characters long, so it always fits: no tracking, no
// shrinking, no wrap. This replaces the shared fitPolicy rather than adjusting
// it (see sharedTokenFields).
const MOMENTUM_FIT_POLICY: FitPolicy = {
  minTracking: 0,
  maxTracking: 0,
  minScale: 1,
  allowTwoLines: false,
};

// Fixed text "MP" (Momentum Points) plus a thin border ring, no icon: a
// physical chip you stack to count Momentum, not a token that reads its own
// numeric value.
export const buildMomentumTokenSpec = (
  sharedConfig: SharedConfig,
): TokenSpec => ({
  version: 1,
  shape: sharedConfig.discShape,
  textLayout: "flat",
  lines: [
    {
      text: MOMENTUM_TEXT,
      sizeMm: sharedConfig.momentum.textSizeMm,
      colorGroup: TEXT_COLOR_GROUP_ID,
    },
  ],
  icons: [],
  decorations: [
    buildRimRingDecoration(sharedConfig.discShape, sharedConfig.momentum),
  ],
  ...sharedTokenFields(sharedConfig, MOMENTUM_FIT_POLICY),
  fontId: sharedConfig.momentum.fontId,
});
