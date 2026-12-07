import { TEXT_COLOR_GROUP_ID } from "../../mesh/colorGroups";
import type {
  DiscShapeSpec,
  FitPolicy,
  IconSpec,
  TokenSpec,
} from "../../types";
import type { RimRingTuning, SharedConfig } from "./tokenItem";

// For a catalog entry that sets no iconScale of its own.
export const DEFAULT_ICON_SCALE = 1;

// Every icon a guild token wears is built here, so iconOverflowBehavior is
// applied in one place.
export const buildIconSpec = (
  iconId: string,
  side: IconSpec["side"],
  scale: number,
  sharedConfig: SharedConfig,
): IconSpec => ({
  iconId,
  side,
  scale,
  colorGroup: TEXT_COLOR_GROUP_ID,
  ...(sharedConfig.iconOverflowBehavior === "none"
    ? {}
    : { overflowBehavior: sharedConfig.iconOverflowBehavior }),
});

// Between a crest alone on its disc and the rim.
const CREST_RIM_INSET_MM = 0.5;

// For a disc that is all crest: one with room to spare is enlarged toward the
// rim. referenceScale is the crest's default scale, so the crest size setting
// keeps working from there.
export const withCrestNearRim = (
  spec: TokenSpec,
  referenceScale: number,
): TokenSpec => {
  const rimReach = { referenceScale, insetMm: CREST_RIM_INSET_MM };

  return { ...spec, icons: spec.icons.map((icon) => ({ ...icon, rimReach })) };
};

// A thin border ring whose outer edge sits ringInsetMm in from the rim. The
// ring decoration's radiusMm is its centerline, hence the half width.
export const buildRimRingDecoration = (
  discShape: DiscShapeSpec,
  tuning: RimRingTuning,
) => {
  const discRadiusMm = discShape.diameterMm / 2;
  const radiusMm = discRadiusMm - tuning.ringInsetMm - tuning.ringWidthMm / 2;

  return {
    type: "ring" as const,
    radiusMm,
    widthMm: tuning.ringWidthMm,
    colorGroup: TEXT_COLOR_GROUP_ID,
  };
};

// The style and printing fields every token spec takes from the shared config.
//
// fitPolicyOverride is for fixed text that never needs fitting (Momentum's
// "MP"). A parameter, rather than a key written after the spread, keeps the
// override visible at the call site.
export const sharedTokenFields = (
  sharedConfig: SharedConfig,
  fitPolicyOverride?: FitPolicy,
): Pick<
  TokenSpec,
  "style" | "colorGroups" | "printProfileId" | "fitPolicy"
> => ({
  style: sharedConfig.style,
  colorGroups: sharedConfig.colorGroups,
  printProfileId: sharedConfig.printProfileId,
  fitPolicy: fitPolicyOverride ?? sharedConfig.fitPolicy,
});

// The catalog's iconScale (see GuildCatalog) only makes sense for the guild's
// own crest, so a token wearing a custom icon of its own is left at the plain
// default.
export const guildCrestScale = (
  iconId: string,
  guildIconId: string,
  guildIconScale: number,
): number => (iconId === guildIconId ? guildIconScale : 1);
