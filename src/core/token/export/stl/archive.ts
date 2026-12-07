import { zipSync } from "fflate";
import type { Manifold } from "manifold-3d";

import { BASE_COLOR_GROUP_ID } from "../../mesh/colorGroups";
import type { TokenPart } from "../../mesh/tokenPart";
import type { ReliefStyle } from "../../types";
import { buildBinaryStl } from "./binaryStl";

export type StlArchiveItem = {
  // Already safe for a file name (see exportNames.ts).
  name: string;
  parts: TokenPart[];
  copies: number;
  relief: ReliefStyle;
};

// An STL has no colors, so the parts become one solid. Filling an inlay's
// pockets would leave a blank token: they stay empty, as if engraved.
const fuseParts = (parts: TokenPart[], relief: ReliefStyle): Manifold => {
  const printedParts =
    relief === "inlay"
      ? parts.filter((part) => part.colorGroupId === BASE_COLOR_GROUP_ID)
      : parts;
  const [firstSolid, ...otherSolids] = printedParts.map(
    (part) => part.manifold,
  );

  return otherSolids.reduce((fused, solid) => fused.add(solid), firstSolid);
};

const stlFileName = ({ name, copies }: StlArchiveItem): string =>
  copies === 1 ? `${name}.stl` : `${name}_x${copies}.stl`;

// One STL per token. Its copies are only noted in the file name, for the slicer
// to duplicate.
export const buildStlArchive = (items: StlArchiveItem[]): Uint8Array => {
  const files = items.map((item): [string, Uint8Array] => [
    stlFileName(item),
    buildBinaryStl(fuseParts(item.parts, item.relief)),
  ]);

  return zipSync(Object.fromEntries(files));
};
