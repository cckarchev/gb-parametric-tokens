import { describe, expect, it } from "vitest";

import { PRINT_PROFILES } from "../printProfiles";
import type { IconSpec, TokenSpec, Vec2 } from "../types";
import {
  buildCenterIconComponents,
  requireDiscShape,
} from "./computeReliefComponentsShared";

const spec = (shape: TokenSpec["shape"]): TokenSpec => ({
  version: 1,
  shape,
  textLayout: "flat",
  lines: [],
  icons: [],
  decorations: [],
  style: { relief: "raised", reliefHeightMm: 0.6, baseThicknessMm: 3 },
  colorGroups: [],
  printProfileId: "fdm-04",
  fitPolicy: {
    minTracking: 0,
    maxTracking: 0,
    minScale: 1,
    allowTwoLines: false,
  },
});

describe("requireDiscShape", () => {
  it("returns the disc shape itself", () => {
    const discShape = { type: "disc", diameterMm: 25 } as const;

    expect(requireDiscShape(spec(discShape), "someCaller")).toEqual(discShape);
  });

  it("names the calling builder in the error, so a thrown stack points at the right layout", () => {
    const arcShape = {
      type: "arc",
      ribbonWidthMm: 15,
      ribbonLengthMm: 32,
      studDiameterMm: 24,
    } as const;

    expect(() =>
      requireDiscShape(spec(arcShape), "computeRingReliefComponents"),
    ).toThrow('computeRingReliefComponents requires a disc shape, got "arc"');
  });
});

describe("buildCenterIconComponents", () => {
  const squareSvg = '<svg><path d="M0 0L10 0L10 10L0 10Z"/></svg>';
  const discDiameterMm = 40;

  const buildContours = async (offsetMm?: Vec2): Promise<Vec2[][]> => {
    const icon: IconSpec = {
      iconId: "square",
      side: "center",
      scale: 0.5,
      offsetMm,
    };
    const [component] = await buildCenterIconComponents(
      [icon],
      discDiameterMm,
      PRINT_PROFILES.resin,
      async (iconId) => ({
        svgSource: squareSvg,
        resolvedId: iconId,
        substituted: false,
      }),
      [],
    );

    return component.contours;
  };

  it("moves the icon off the disc center by its offset", async () => {
    const centered = await buildContours();
    const moved = await buildContours([1, 2]);

    const expected = centered.map((contour) =>
      contour.map(([x, y]) => [x + 1, y + 2]),
    );

    expect(moved).toEqual(expected);
  });
});
