import type { Font } from "opentype.js";

import { CENTER_ANGLE_DEG } from "../geometry/angleConventions";
import { computeCrestFreeSweepDeg } from "../geometry/crestFreeSweep";
import {
  computeInnerRadiusMm,
  computeOuterRadiusMm,
  computeSweepDeg,
} from "../geometry/studPlacement";
import { autoFitLine, splitAtMiddleWhitespace } from "../text/autoFit";
import { estimateAscentMm, measureDescentMm } from "../text/glyphMetrics";
import type {
  ArcShapeSpec,
  LineSpec,
  PrintProfile,
  TokenSpec,
  Vec2,
} from "../types";

// How much bigger a name must get to be worth wrapping in two lines.
const MIN_WRAP_GAIN = 1.15;
const STUD_TEXT_CLEARANCE_DEG = 6;
// Gap kept between a line of text and the crest beside it, so a long name
// shrinks before it touches one.
const CREST_TEXT_CLEARANCE_MM = 0.3;

// A fixed gap, not proportional to the band width, tuned for the default arc
// shape and text sizes. Remeasure if either changes.
const TWO_LINE_GAP_MM = 0.5;
// Gap kept below a letter that hangs from the outer line of a wrapped name.
const DESCENT_GAP_MM = 0.2;

// descentMm is the room kept for letters that hang below the baseline.
type LineHeight = { sizeMm: number; descentMm: number };

// Baseline radius of each line on the ribbon (one or two lines). A line
// takes up its ascent outward from the baseline and, with two lines, its
// descent inward.
// - One line: centered on the band.
// - Two lines: at least TWO_LINE_GAP_MM apart, with equal margins to the inner and outer
//   edges.
const computeLineRadiiMm = (
  innerRadiusMm: number,
  outerRadiusMm: number,
  lines: LineHeight[],
  fontId: string | undefined,
): number[] => {
  const midRadiusMm = (innerRadiusMm + outerRadiusMm) / 2;

  if (lines.length !== 2) {
    return lines.map(
      ({ sizeMm }) => midRadiusMm - estimateAscentMm(sizeMm, fontId) / 2,
    );
  }

  const [nameLine, effectLine] = lines;
  const nameAscentMm = estimateAscentMm(nameLine.sizeMm, fontId);
  const effectAscentMm = estimateAscentMm(effectLine.sizeMm, fontId);
  const gapMm = Math.max(TWO_LINE_GAP_MM, nameLine.descentMm + DESCENT_GAP_MM);
  const bandWidthMm = outerRadiusMm - innerRadiusMm;
  const marginMm =
    (bandWidthMm -
      nameAscentMm -
      gapMm -
      effectAscentMm -
      effectLine.descentMm) /
    2;

  const effectRadiusMm = innerRadiusMm + marginMm + effectLine.descentMm;
  const nameRadiusMm = effectRadiusMm + effectAscentMm + gapMm;

  return [nameRadiusMm, effectRadiusMm];
};

// What laying out an arc token's text lines needs.
export type ArcTextContext = {
  spec: TokenSpec;
  font: Font;
  printProfile: PrintProfile;
};

export type LineFit = ReturnType<typeof autoFitLine>;

type PlacedLine = { line: LineSpec; fit: LineFit };

// The stud clearance alone doesn't know how big the crest is: a big crest, or a
// big line, can still reach into it. So each line is also held to the arc the
// crests leave free at its own height. A shrunk line re-centers inside its
// nominal height, so measuring there is enough.
const nominalLineFits = (
  { spec, font, printProfile }: ArcTextContext,
  crestContours: Vec2[][],
  nominalLineRadiiMm: number[],
  availableSweepDeg: number,
): LineFit[] =>
  spec.lines.map((line, lineIndex) => {
    const lineRadiusMm = line.radiusMm ?? nominalLineRadiiMm[lineIndex];
    const lineTopRadiusMm =
      lineRadiusMm + estimateAscentMm(line.sizeMm, spec.fontId);
    const crestFreeSweepDeg = computeCrestFreeSweepDeg(
      crestContours,
      CENTER_ANGLE_DEG,
      lineRadiusMm,
      lineTopRadiusMm,
      CREST_TEXT_CLEARANCE_MM,
    );
    const lineSweepDeg = Math.min(
      availableSweepDeg,
      crestFreeSweepDeg ?? availableSweepDeg,
    );

    return autoFitLine(
      font,
      {
        text: line.text,
        sizeMm: line.sizeMm,
        longTextSizeMm: line.longTextSizeMm,
        radiusMm: lineRadiusMm,
        availableSweepDeg: lineSweepDeg,
      },
      spec.fitPolicy,
      printProfile,
    );
  });

// Lines with an explicit radiusMm, or that autoFitLine split in two, keep their
// own radii.
const recenteredFit = (
  line: LineSpec,
  nominalFit: LineFit,
  actualRadiusMm: number,
): LineFit => {
  const shouldRecenter =
    line.radiusMm === undefined && nominalFit.lines.length === 1;

  if (!shouldRecenter) {
    return nominalFit;
  }

  return {
    ...nominalFit,
    lines: [{ ...nominalFit.lines[0], radiusMm: actualRadiusMm }],
  };
};

const largestSizeMm = (fit: LineFit): number =>
  Math.max(...fit.lines.map((line) => line.sizeMm));

// The lines of the spec as they are, fitted and centered on the band.
const placeLines = (
  context: ArcTextContext,
  shape: ArcShapeSpec,
  crestContours: Vec2[][],
  computeDescentMm: (text: string, sizeMm: number) => number,
): PlacedLine[] => {
  const { spec } = context;
  const availableSweepDeg =
    computeSweepDeg(shape) - 2 * STUD_TEXT_CLEARANCE_DEG;
  const computeRadiiMm = (sizesMm: number[]): number[] =>
    computeLineRadiiMm(
      computeInnerRadiusMm(),
      computeOuterRadiusMm(shape),
      sizesMm.map((sizeMm, index) => ({
        sizeMm,
        descentMm: computeDescentMm(spec.lines[index].text, sizeMm),
      })),
      spec.fontId,
    );

  const nominalFits = nominalLineFits(
    context,
    crestContours,
    computeRadiiMm(spec.lines.map((line) => line.sizeMm)),
    availableSweepDeg,
  );

  // autoFitLine may shrink a line, and a shrunk line centered for its nominal
  // size drifts toward the inner edge. Re-center from the sizes actually
  // rendered.
  const actualRadiiMm = computeRadiiMm(nominalFits.map(largestSizeMm));

  return spec.lines.map((line, index) => ({
    line,
    fit: recenteredFit(line, nominalFits[index], actualRadiiMm[index]),
  }));
};

// A lone line wrapped in two, both at the size the tighter one fits at, or
// undefined when it can't be wrapped.
const placeWrapped = (
  context: ArcTextContext,
  shape: ArcShapeSpec,
  crestContours: Vec2[][],
): PlacedLine[] | undefined => {
  const { spec } = context;
  const [line, ...otherLines] = spec.lines;

  if (line?.wrapSizeMm === undefined || otherLines.length > 0) {
    return undefined;
  }

  const halves = splitAtMiddleWhitespace(line.text);

  if (!halves) {
    return undefined;
  }

  const placeHalves = (sizeMm: number): PlacedLine[] => {
    const lines = halves.map((text) => ({ ...line, text, sizeMm }));

    return placeLines(
      { ...context, spec: { ...spec, lines } },
      shape,
      crestContours,
      (text, textSizeMm) => measureDescentMm(context.font, text, textSizeMm),
    );
  };

  const placedHalves = placeHalves(line.wrapSizeMm);
  const commonSizeMm = Math.min(
    ...placedHalves.map(({ fit }) => largestSizeMm(fit)),
  );

  return placeHalves(commonSizeMm);
};

const isOneRowPerLine = (placedLines: PlacedLine[]): boolean =>
  placedLines.every(({ fit }) => fit.lines.length === 1 && !fit.truncated);

export const layoutArcTextLines = (
  context: ArcTextContext,
  shape: ArcShapeSpec,
  crestContours: Vec2[][],
): PlacedLine[] => {
  const placedLines = placeLines(context, shape, crestContours, () => 0);
  const wrappedLines = placeWrapped(context, shape, crestContours);

  if (!wrappedLines || !isOneRowPerLine(wrappedLines)) {
    return placedLines;
  }

  // A line that doesn't fit whole is always better off wrapped here.
  if (!isOneRowPerLine(placedLines)) {
    return wrappedLines;
  }

  const gain =
    largestSizeMm(wrappedLines[0].fit) / largestSizeMm(placedLines[0].fit);

  return gain >= MIN_WRAP_GAIN ? wrappedLines : placedLines;
};
