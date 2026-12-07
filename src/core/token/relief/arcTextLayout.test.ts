import { describe, expect, it } from "vitest";

import { DEFAULT_SHARED_CONFIG } from "../catalog/token-items/defaultSharedConfig";
import {
  computeInnerRadiusMm,
  computeOuterRadiusMm,
} from "../geometry/studPlacement";
import { PRINT_PROFILES } from "../printProfiles";
import { arcSpec } from "../testSpecs";
import { estimateAscentMm, measureInkExtent } from "../text/glyphMetrics";
import { loadTestFont } from "../text/testFont";
import type { LineSpec } from "../types";
import { layoutArcTextLines } from "./arcTextLayout";

const { arcShape: defaultArcShape, fitPolicy } = DEFAULT_SHARED_CONFIG;
// Shorter than the default, for the room the crests take on a real token: there
// are none here.
const CRESTLESS_LENGTH_RATIO = 0.9;
const arcShape = {
  ...defaultArcShape,
  ribbonLengthMm: defaultArcShape.ribbonLengthMm * CRESTLESS_LENGTH_RATIO,
};
const WRAP_SIZE_MM = 4;
const NAME_SIZE_MM = 5;
// What engraved text needs beside it for the ribbon's edge not to chip.
const STURDY_WALL_MM = 0.7;

const layoutLines = (lines: LineSpec[]) => {
  const placedLines = layoutArcTextLines(
    {
      spec: { ...arcSpec, shape: arcShape, fitPolicy, lines },
      font: loadTestFont(),
      printProfile: PRINT_PROFILES.resin,
    },
    arcShape,
    [],
  );

  return placedLines.flatMap(({ fit }) => fit.lines);
};

const layout = (text: string, wrapSizeMm: number | undefined) =>
  layoutLines([{ text, sizeMm: 6, longTextSizeMm: 3, wrapSizeMm }]);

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

describe("layoutArcTextLines name and effect", () => {
  const layoutPair = (name: string, effect = "+1 TAC") =>
    layoutLines([
      { text: name, sizeMm: NAME_SIZE_MM },
      { text: effect, sizeMm: 3.5 },
    ]);

  it("shrinks a pair too tall for the band, and only that one", () => {
    const smallNameSizeMm = 4;
    const [tallName] = layoutPair("Help", "Free play");
    const [smallName] = layoutLines([
      { text: "Help", sizeMm: smallNameSizeMm },
      { text: "+1 TAC", sizeMm: 2.5 },
    ]);

    expect(tallName.sizeMm).toBeLessThan(NAME_SIZE_MM);
    expect(smallName.sizeMm).toBeCloseTo(smallNameSizeMm);
  });

  it("leaves a sturdy wall between the tallest pair's ink and both edges", () => {
    const [name, effect] = layoutPair("Help", "Free play");
    const font = loadTestFont();
    const nameInk = measureInkExtent(font, name.text, name.sizeMm);
    const effectInk = measureInkExtent(font, effect.text, effect.sizeMm);
    const outerWallMm =
      computeOuterRadiusMm(arcShape) - name.radiusMm - nameInk.ascentMm;
    const innerWallMm =
      effect.radiusMm - effectInk.descentMm - computeInnerRadiusMm();

    expect(outerWallMm).toBeGreaterThan(STURDY_WALL_MM);
    expect(innerWallMm).toBeGreaterThan(STURDY_WALL_MM);
  });

  it("moves the lines apart only when a letter of the name hangs below it", () => {
    const [plainName, plainEffect] = layoutPair("Iron Fist");
    const [hangingName, hangingEffect] = layoutPair("Eye Spy");

    expect(hangingName.radiusMm - hangingEffect.radiusMm).toBeGreaterThan(
      plainName.radiusMm - plainEffect.radiusMm,
    );
  });
});
