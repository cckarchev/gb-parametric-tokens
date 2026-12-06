import type { DiscShapeSpec, TokenSpec } from "../../types";
import type { CatalogGenericToken } from "../catalogTypes";
import { buildCrestDiscTokenSpec } from "./crestDiscTokenSpec";
import type { MarkerTuning, SharedConfig } from "./tokenItem";
import { buildRimRingDecoration } from "./tokenSpecParts";

const DEFAULT_ICON_SCALE = 1;
// Between a marker's ring and the closest point of its icon.
const RING_ICON_GAP_MM = 0.8;

const withMarkerRing = (
  spec: TokenSpec,
  shape: DiscShapeSpec,
  marker: MarkerTuning,
): TokenSpec => {
  const ring = buildRimRingDecoration(shape, marker);
  const ringInnerRadiusMm = ring.radiusMm - ring.widthMm / 2;
  const limitDiameterMm = 2 * (ringInnerRadiusMm - RING_ICON_GAP_MM);
  const icons = spec.icons.map((icon) => ({ ...icon, limitDiameterMm }));

  return { ...spec, icons, decorations: [ring] };
};

// A pitch marker's size is part of the rules, so it ignores the shared disc
// diameter, and an icon too big for it shrinks instead of growing the disc.
const buildMarkerSpec = (
  diameterMm: number,
  iconId: string,
  guildIconId: string,
  guildIconScale: number,
  sharedConfig: SharedConfig,
): TokenSpec => {
  const shape: DiscShapeSpec = { type: "disc", diameterMm };
  const spec = buildCrestDiscTokenSpec(iconId, guildIconId, guildIconScale, {
    ...sharedConfig,
    discShape: shape,
    iconOverflowBehavior: "shrink",
  });

  return sharedConfig.marker.ringEnabled
    ? withMarkerRing(spec, shape, sharedConfig.marker)
    : spec;
};

export const buildGenericTokenSpec = (
  generic: CatalogGenericToken,
  guildIconId: string,
  guildIconScale: number,
  sharedConfig: SharedConfig,
): TokenSpec => {
  const { diameterMm, iconOffsetMm, iconScale = DEFAULT_ICON_SCALE } = generic;
  const iconId = generic.iconId ?? guildIconId;
  const crestScale = sharedConfig.discToken.crestScale * iconScale;
  const scaledConfig: SharedConfig = {
    ...sharedConfig,
    discToken: { ...sharedConfig.discToken, crestScale },
  };

  const spec =
    diameterMm === undefined
      ? buildCrestDiscTokenSpec(
          iconId,
          guildIconId,
          guildIconScale,
          scaledConfig,
        )
      : buildMarkerSpec(
          diameterMm,
          iconId,
          guildIconId,
          guildIconScale,
          scaledConfig,
        );

  if (iconOffsetMm === undefined) {
    return spec;
  }

  const icons = spec.icons.map((icon) => ({ ...icon, offsetMm: iconOffsetMm }));

  return { ...spec, icons };
};
