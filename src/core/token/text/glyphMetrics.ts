import type { Font } from "opentype.js";

import { findFontEntry } from "./fontCatalog";

// How tall a line of all-caps text stands above its baseline, in the font named
// by fontId (undefined is the body font).
export const estimateAscentMm = (
  sizeMm: number,
  fontId: string | undefined,
): number => {
  const { ascentRatio } = findFontEntry(fontId).metrics;

  return sizeMm * ascentRatio;
};

// How far the text's lowest letter ("g", "y", a comma) hangs below its baseline.
export const measureDescentMm = (
  font: Font,
  text: string,
  sizeMm: number,
): number => {
  const lowestUnits = Math.min(
    0,
    ...font.stringToGlyphs(text).map((glyph) => glyph.getBoundingBox().y1),
  );

  return (-lowestUnits / font.unitsPerEm) * sizeMm;
};
