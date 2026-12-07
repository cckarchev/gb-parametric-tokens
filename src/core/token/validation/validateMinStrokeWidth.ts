import type { CrossSection } from "manifold-3d";

import {
  OFFSET_ARC_SEGMENTS,
  OFFSET_MITER_LIMIT,
} from "../geometry/circleResolution";
import { getManifoldModule } from "../mesh/manifoldModule";
import type { Vec2 } from "../types";

type MinStrokeWidthValidation = {
  valid: boolean;
  featureCount: number;
  vanishedFeatureCount: number;
};

export const validateMinStrokeWidth = async (
  reliefContours: Vec2[][],
  minStrokeWidthMm: number,
): Promise<MinStrokeWidthValidation> => {
  const wasm = await getManifoldModule();
  const { CrossSection } = wasm;

  const erosionRadiusMm = -minStrokeWidthMm / 2;
  const erode = (section: CrossSection): CrossSection =>
    section.offset(
      erosionRadiusMm,
      "Round",
      OFFSET_MITER_LIMIT,
      OFFSET_ARC_SEGMENTS,
    );

  const relief = new CrossSection(reliefContours, "Positive");

  // Each connected feature is eroded on its own. Eroding the whole relief at
  // once can't tell: a thick icon always survives and hides a vanished glyph,
  // and erosion can split a glyph, so counting pieces before and after doesn't
  // work either.
  //
  // decompose() of an empty section returns one empty section, not an empty
  // list.
  const features = relief.isEmpty()
    ? []
    : relief.decompose().filter((one) => !one.isEmpty());
  const vanishedFeatureCount = features.filter((feature) =>
    erode(feature).isEmpty(),
  ).length;

  return {
    valid: vanishedFeatureCount === 0,
    featureCount: features.length,
    vanishedFeatureCount,
  };
};
