import { describe, expect, it } from "vitest";

import { DEFAULT_SHARED_CONFIG } from "../catalog/token-items/defaultSharedConfig";
import {
  computeInnerRadiusMm,
  computeOuterRadiusMm,
} from "../geometry/studPlacement";
import { PRINT_PROFILES } from "../printProfiles";
import { arcSpec } from "../testSpecs";
import { estimateAscentMm } from "../text/glyphMetrics";
import { loadTestFont } from "../text/testFont";
import type { LineSpec } from "../types";
import { layoutArcTextLines } from "./arcTextLayout";

const { arcShape, fitPolicy } = DEFAULT_SHARED_CONFIG;
const WRAP_SIZE_MM = 4;

const layout = (text: string, wrapSizeMm: number | undefined) => {
  const line: LineSpec = { text, sizeMm: 6, longTextSizeMm: 3, wrapSizeMm };
  const placedLines = layoutArcTextLines(
    {
      spec: { ...arcSpec, shape: arcShape, fitPolicy, lines: [line] },
      font: loadTestFont(),
      printProfile: PRINT_PROFILES.resin,
    },
    arcShape,
    [],
  );

  return placedLines.flatMap(({ fit }) => fit.lines);
};

describe("layoutArcTextLines wrapping", () => {
  it("wraps a long name into two lines of one size, bigger than it fits on one", () => {
    const [oneLine] = layout("Unpredictable Movement", undefined);
    const [outer, inner] = layout("Unpredictable Movement", WRAP_SIZE_MM);

    expect([outer.text, inner.text]).toEqual(["Unpredictable", "Movement"]);
    expect(outer.sizeMm).toBeCloseTo(inner.sizeMm);
    expect(outer.sizeMm).toBeGreaterThan(oneLine.sizeMm);
  });

  it("keeps both wrapped lines inside the band, apart from each other", () => {
    const [outer, inner] = layout("Unpredictable Movement", WRAP_SIZE_MM);
    const topOf = (line: typeof outer) =>
      line.radiusMm + estimateAscentMm(line.sizeMm, undefined);

    expect(inner.radiusMm).toBeGreaterThan(computeInnerRadiusMm());
    expect(outer.radiusMm).toBeGreaterThan(topOf(inner));
    expect(topOf(outer)).toBeLessThan(computeOuterRadiusMm(arcShape));
  });

  it("makes room for letters that hang below either line", () => {
    const [plainOuter, plainInner] = layout(
      "Unforeseeable Movement",
      WRAP_SIZE_MM,
    );
    const [, hangingInner] = layout("Unforeseeable Judgement", WRAP_SIZE_MM);
    const [hangingOuter, innerBelowIt] = layout(
      "Unforgettable Movement",
      WRAP_SIZE_MM,
    );

    expect(hangingInner.radiusMm).toBeGreaterThan(plainInner.radiusMm);
    expect(hangingOuter.radiusMm - innerBelowIt.radiusMm).toBeGreaterThan(
      plainOuter.radiusMm - plainInner.radiusMm,
    );
  });

  it("leaves a name on one line when wrapping wouldn't make it clearly bigger", () => {
    const texts = layout("Iron Fist", WRAP_SIZE_MM).map((line) => line.text);

    expect(texts).toEqual(["Iron Fist"]);
  });

  it("leaves a single long word on one line", () => {
    const texts = layout("Counterintelligence", WRAP_SIZE_MM);

    expect(texts).toHaveLength(1);
  });
});
