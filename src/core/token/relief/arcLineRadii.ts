import type { InkExtent } from "../text/glyphMetrics";

// A fixed gap, not proportional to the band width, tuned for the default arc
// shape and text sizes. Remeasure if either changes.
const TWO_LINE_GAP_MM = 0.5;
// Gap kept between a letter that hangs from the outer line and the tallest one
// below it.
const DESCENT_GAP_MM = 0.2;
// Two lines too tall to keep this far from both edges shrink until they do.
// Engraved, it is the wall left at the edge of the ribbon, which chips if thin.
const MIN_EDGE_MARGIN_MM = 0.8;

export type LineHeight = { capAscentMm: number; ink: InkExtent };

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
export const computeLineRadiiMm = (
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
export const computeBandScale = (
  bandWidthMm: number,
  lines: LineHeight[],
): number => {
  const roomMm = bandWidthMm - 2 * MIN_EDGE_MARGIN_MM;

  if (lines.length !== 2 || roomMm <= 0) {
    return 1;
  }

  const [outerLine, innerLine] = lines;

  return Math.min(1, roomMm / computePairHeightMm(outerLine, innerLine));
};
