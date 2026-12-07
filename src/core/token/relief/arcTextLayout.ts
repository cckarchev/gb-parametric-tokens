import type { Font } from "opentype.js";

import { CENTER_ANGLE_DEG } from "../geometry/angleConventions";
import { computeCrestFreeSweepDeg } from "../geometry/crestFreeSweep";
import {
  computeInnerRadiusMm,
  computeOuterRadiusMm,
  computeSweepDeg,
} from "../geometry/studPlacement";
import { autoFitLine, splitAtMiddleWhitespace } from "../text/autoFit";
import {
  estimateAscentMm,
  type InkExtent,
  measureInkExtent,
} from "../text/glyphMetrics";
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
// Gap kept between a letter that hangs from the outer line and the tallest one
// below it.
const DESCENT_GAP_MM = 0.2;
// Two lines too tall to keep this far from both edges shrink until they do.
const MIN_EDGE_MARGIN_MM = 0.25;

type LineHeight = { capAscentMm: number; ink: InkExtent };

const computeBaselineGapMm = (
  outerLine: LineHeight,
  innerLine: LineHeight,
): number =>
  Math.max(
    innerLine.capAscentMm + TWO_LINE_GAP_MM,
    innerLine.ink.ascentMm + DESCENT_GAP_MM + outerLine.ink.descentMm,
  );

const computePairHeightMm = (
  outerLine: LineHeight,
  innerLine: LineHeight,
): number =>
  outerLine.ink.ascentMm +
  computeBaselineGapMm(outerLine, innerLine) +
  innerLine.ink.descentMm;

// Baseline radius of each line on the ribbon.
// - One line: its capitals centered on the band.
// - Two lines: far enough apart for their letters not to touch, with equal
//   margins from the ink to the inner and outer edges.
const computeLineRadiiMm = (
  innerRadiusMm: number,
  bandWidthMm: number,
  lines: LineHeight[],
): number[] => {
  if (lines.length !== 2) {
    const midRadiusMm = innerRadiusMm + bandWidthMm / 2;

    return lines.map(({ capAscentMm }) => midRadiusMm - capAscentMm / 2);
  }

  const [outerLine, innerLine] = lines;
  const marginMm =
    (bandWidthMm - computePairHeightMm(outerLine, innerLine)) / 2;
  const innerLineRadiusMm = innerRadiusMm + marginMm + innerLine.ink.descentMm;

  return [
    innerLineRadiusMm + computeBaselineGapMm(outerLine, innerLine),
    innerLineRadiusMm,
  ];
};

// How much two lines must shrink to fit across the band, 1 when they do. The
// gaps are taken to shrink too, which leaves the lines a hair closer to the
// edges than MIN_EDGE_MARGIN_MM.
const computeBandScale = (bandWidthMm: number, lines: LineHeight[]): number => {
  const roomMm = bandWidthMm - 2 * MIN_EDGE_MARGIN_MM;

  if (lines.length !== 2 || roomMm <= 0) {
    return 1;
  }

  const [outerLine, innerLine] = lines;

  return Math.min(1, roomMm / computePairHeightMm(outerLine, innerLine));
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

// Lines with an explicit radiusMm, or that autoFitLine split in two, keep the
// place it gave them.
const isFreelyPlaced = (line: LineSpec, fit: LineFit): boolean =>
  line.radiusMm === undefined && fit.lines.length === 1;

const scaleFit = (fit: LineFit, scale: number): LineFit => ({
  ...fit,
  lines: fit.lines.map((line) => ({
    ...line,
    sizeMm: line.sizeMm * scale,
    trackingMm: line.trackingMm * scale,
  })),
});

const moveFit = (fit: LineFit, radiusMm: number): LineFit => ({
  ...fit,
  lines: fit.lines.map((line) => ({ ...line, radiusMm })),
});

const largestSizeMm = (fit: LineFit): number =>
  Math.max(...fit.lines.map((line) => line.sizeMm));

// The lines of the spec as they are, fitted and centered on the band.
const placeLines = (
  context: ArcTextContext,
  shape: ArcShapeSpec,
  crestContours: Vec2[][],
): PlacedLine[] => {
  const { spec } = context;
  const availableSweepDeg =
    computeSweepDeg(shape) - 2 * STUD_TEXT_CLEARANCE_DEG;
  const innerRadiusMm = computeInnerRadiusMm();
  const bandWidthMm = computeOuterRadiusMm(shape) - innerRadiusMm;
  const measureLines = (sizesMm: number[]): LineHeight[] =>
    spec.lines.map(({ text }, index) => ({
      capAscentMm: estimateAscentMm(sizesMm[index], spec.fontId),
      ink: measureInkExtent(context.font, text, sizesMm[index]),
    }));
  const computeRadiiMm = (sizesMm: number[]): number[] =>
    computeLineRadiiMm(innerRadiusMm, bandWidthMm, measureLines(sizesMm));

  const nominalFits = nominalLineFits(
    context,
    crestContours,
    computeRadiiMm(spec.lines.map((line) => line.sizeMm)),
    availableSweepDeg,
  );
  const areFreelyPlaced = spec.lines.every((line, index) =>
    isFreelyPlaced(line, nominalFits[index]),
  );
  const bandScale = areFreelyPlaced
    ? computeBandScale(
        bandWidthMm,
        measureLines(nominalFits.map(largestSizeMm)),
      )
    : 1;
  const fits = nominalFits.map((fit) => scaleFit(fit, bandScale));

  // A line shrunk since it was centered for its nominal size has drifted toward
  // the inner edge. Re-center from the sizes actually rendered.
  const actualRadiiMm = computeRadiiMm(fits.map(largestSizeMm));

  return spec.lines.map((line, index) => ({
    line,
    fit: isFreelyPlaced(line, fits[index])
      ? moveFit(fits[index], actualRadiiMm[index])
      : fits[index],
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
  const placedLines = placeLines(context, shape, crestContours);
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
