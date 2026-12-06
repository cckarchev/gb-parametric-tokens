import type { TokenSpec } from "../../types";
import type { CatalogGenericToken } from "../catalogTypes";
import { buildCrestDiscTokenSpec } from "./crestDiscTokenSpec";
import type { SharedConfig } from "./tokenItem";

const DEFAULT_ICON_SCALE = 1;

// A pitch marker's size is part of the rules, so it ignores the shared disc
// diameter, and an icon too big for it shrinks instead of growing the disc.
const withMarkerDiameter = (
  sharedConfig: SharedConfig,
  diameterMm: number,
): SharedConfig => ({
  ...sharedConfig,
  discShape: { type: "disc", diameterMm },
  iconOverflowBehavior: "shrink",
});

export const buildGenericTokenSpec = (
  generic: CatalogGenericToken,
  guildIconId: string,
  guildIconScale: number,
  sharedConfig: SharedConfig,
): TokenSpec => {
  const { diameterMm, iconOffsetMm, iconScale = DEFAULT_ICON_SCALE } = generic;
  const iconId = generic.iconId ?? guildIconId;
  const sizedConfig =
    diameterMm === undefined
      ? sharedConfig
      : withMarkerDiameter(sharedConfig, diameterMm);
  const crestScale = sharedConfig.discToken.crestScale * iconScale;

  const spec = buildCrestDiscTokenSpec(iconId, guildIconId, guildIconScale, {
    ...sizedConfig,
    discToken: { ...sharedConfig.discToken, crestScale },
  });

  if (iconOffsetMm === undefined) {
    return spec;
  }

  const icons = spec.icons.map((icon) => ({ ...icon, offsetMm: iconOffsetMm }));

  return { ...spec, icons };
};
