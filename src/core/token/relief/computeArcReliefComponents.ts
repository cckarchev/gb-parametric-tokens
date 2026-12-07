import type { Font } from "opentype.js";

import {
  CENTER_ANGLE_DEG,
  RADIAL_TO_UPRIGHT_OFFSET_DEG,
} from "../geometry/angleConventions";
import {
  computeEffectiveStudDiameterMm,
  computeStudPlacements,
} from "../geometry/studPlacement";
import type { ReliefComponent } from "../mesh/reliefComponent";
import { layoutArcText } from "../text/layoutArcText";
import type { ArcShapeSpec, LineSpec, PrintProfile, TokenSpec } from "../types";
import {
  type ArcTextContext,
  type LineFit,
  layoutArcTextLines,
} from "./arcTextLayout";
import {
  buildIconComponent,
  type LoadIconSource,
} from "./computeReliefComponentsShared";

const studIconComponents = (
  spec: TokenSpec,
  shape: ArcShapeSpec,
  printProfile: PrintProfile,
  loadIconSource: LoadIconSource,
  warnings: string[],
): Promise<ReliefComponent[]> => {
  const studPlacements = computeStudPlacements(shape, CENTER_ANGLE_DEG);

  return Promise.all(
    spec.icons
      .filter((icon) => icon.side === "left" || icon.side === "right")
      .map((icon) => {
        const studPlacement =
          icon.side === "left" ? studPlacements.left : studPlacements.right;
        // Same "outward" convention arcPlacement.ts's mathRotationDeg uses
        // for arc text, via the same offset: keeping the stud icons on it makes
        // them turn with the arc exactly like the letters beside them do,
        // instead of staying screen-upright as the stud sweeps around.
        const rotationDeg =
          studPlacement.angleDeg - RADIAL_TO_UPRIGHT_OFFSET_DEG;

        return buildIconComponent(
          icon,
          computeEffectiveStudDiameterMm(shape),
          studPlacement.position,
          printProfile,
          loadIconSource,
          warnings,
          rotationDeg,
        );
      }),
  );
};

const lineComponent = (
  { font, printProfile }: ArcTextContext,
  line: LineSpec,
  fit: LineFit,
  warnings: string[],
): ReliefComponent => {
  if (fit.truncated) {
    warnings.push(`Line "${line.text}" was truncated to fit.`);
  }

  const contours = fit.lines.flatMap((outputLine) =>
    layoutArcText(
      font,
      {
        text: outputLine.text,
        sizeMm: outputLine.sizeMm,
        radiusMm: outputLine.radiusMm,
        centerAngleDeg: CENTER_ANGLE_DEG,
        trackingMm: outputLine.trackingMm,
      },
      printProfile.bezierToleranceMm,
      "mathYUp",
    ),
  );

  return {
    contours,
    colorGroup: line.colorGroup,
    source: { kind: "text", text: line.text },
  };
};

export const computeArcReliefComponents = async (
  spec: TokenSpec,
  font: Font,
  printProfile: PrintProfile,
  loadIconSource: LoadIconSource,
  warnings: string[],
): Promise<ReliefComponent[]> => {
  const shape = spec.shape;

  if (shape.type !== "arc") {
    throw new Error("computeArcReliefComponents requires an arc shape");
  }

  const context: ArcTextContext = { spec, font, printProfile };
  const iconComponents = await studIconComponents(
    spec,
    shape,
    printProfile,
    loadIconSource,
    warnings,
  );

  const crestContours = iconComponents.flatMap(
    (component) => component.contours,
  );

  const lineComponents = layoutArcTextLines(context, shape, crestContours).map(
    ({ line, fit }) => lineComponent(context, line, fit, warnings),
  );

  return [...iconComponents, ...lineComponents];
};
