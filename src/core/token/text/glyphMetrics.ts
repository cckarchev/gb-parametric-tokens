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

// How far a text's ink reaches from its baseline: up to its tallest letter (a
// "k" stands above the capitals) and down to its lowest ("g", a comma).
export type InkExtent = { ascentMm: number; descentMm: number };

export const measureInkExtent = (
  font: Font,
  text: string,
  sizeMm: number,
): InkExtent => {
  const bounds = font
    .stringToGlyphs(text)
    .map((glyph) => glyph.getBoundingBox());
  const highestUnits = Math.max(0, ...bounds.map(({ y2 }) => y2));
  const lowestUnits = Math.min(0, ...bounds.map(({ y1 }) => y1));
  const mmPerUnit = sizeMm / font.unitsPerEm;

  return {
    ascentMm: highestUnits * mmPerUnit,
    descentMm: -lowestUnits * mmPerUnit,
  };
};
