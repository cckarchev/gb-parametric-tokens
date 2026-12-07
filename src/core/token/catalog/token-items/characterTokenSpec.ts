import { TEXT_COLOR_GROUP_ID } from "../../mesh/colorGroups";
import type { LineSpec, TokenSpec } from "../../types";
import type { CatalogEffect } from "../catalogTypes";
import { buildRingTokenSpec } from "./ringTokenSpec";
import type { SharedConfig } from "./tokenItem";
import { buildIconSpec, sharedTokenFields } from "./tokenSpecParts";

// How small long text may start from (see LineSpec.longTextSizeMm): at these
// sizes every name and effect in the catalog fits on one line.
const LONG_NAME_SIZE_MM = 3;
const LONG_EFFECT_SIZE_MM = 1.9;
// A wrapped name is two lines of the same size, so each is smaller than the
// name of a name and effect pair.
const WRAPPED_NAME_SCALE = 0.8;

const buildArcLine = (
  text: string,
  sizeMm: number,
  longTextSizeMm: number,
): LineSpec => ({
  text,
  sizeMm,
  longTextSizeMm,
  colorGroup: TEXT_COLOR_GROUP_ID,
});

// The name, plus the effect line below it when the config shows a second line.
const arcTextLines = (
  effect: CatalogEffect,
  sharedConfig: SharedConfig,
): TokenSpec["lines"] => {
  const { balanceNameScale, balanceEffectScale, singleLineNameSizeMm } =
    sharedConfig.characterToken;
  const secondLineText = sharedConfig.showSecondLine
    ? effect.effect
    : undefined;
  const isSingleLine = secondLineText === undefined;

  // A lone name gets the whole band, so it prints larger. With two lines,
  // balanceTwoLineSizes shrinks the name a touch and grows the effect text, so
  // the token reads more evenly instead of the effect text looking like an
  // afterthought.
  const twoLineNameSizeMm = sharedConfig.balanceTwoLineSizes
    ? sharedConfig.nameSizeMm * balanceNameScale
    : sharedConfig.nameSizeMm;
  const nameSizeMm = isSingleLine ? singleLineNameSizeMm : twoLineNameSizeMm;

  const nameLine = buildArcLine(effect.name, nameSizeMm, LONG_NAME_SIZE_MM);

  if (secondLineText === undefined) {
    const canWrap = !sharedConfig.showSecondLine && sharedConfig.wrapLongNames;

    return canWrap
      ? [
          {
            ...nameLine,
            wrapSizeMm: sharedConfig.nameSizeMm * WRAPPED_NAME_SCALE,
          },
        ]
      : [nameLine];
  }

  const effectSizeMm = sharedConfig.balanceTwoLineSizes
    ? sharedConfig.effectSizeMm * balanceEffectScale
    : sharedConfig.effectSizeMm;
  const effectLine = buildArcLine(
    secondLineText,
    effectSizeMm,
    LONG_EFFECT_SIZE_MM,
  );

  return [nameLine, effectLine];
};

export const buildCharacterTokenSpec = (
  effect: CatalogEffect,
  guildIconId: string,
  guildIconScale: number,
  sharedConfig: SharedConfig,
): TokenSpec => {
  if (effect.layout === "ring") {
    return buildRingTokenSpec(
      effect.name,
      effect.effect,
      guildIconId,
      guildIconScale,
      sharedConfig,
    );
  }

  const { crestScale, fontId } = sharedConfig.characterToken;
  const iconScale = crestScale * guildIconScale;

  return {
    version: 1,
    shape: sharedConfig.arcShape,
    textLayout: "arc",
    lines: arcTextLines(effect, sharedConfig),
    icons: [
      buildIconSpec(guildIconId, "left", iconScale, sharedConfig),
      buildIconSpec(guildIconId, "right", iconScale, sharedConfig),
    ],
    decorations: [],
    ...sharedTokenFields(sharedConfig),
    fontId,
  };
};
