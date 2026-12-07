import { unzipSync } from "fflate";
import { describe, expect, it } from "vitest";

import { getManifoldModule } from "../../mesh/manifoldModule";
import type { TokenPart } from "../../mesh/tokenPart";
import { buildStlArchive, type StlArchiveItem } from "./archive";
import { buildBinaryStl } from "./binaryStl";

const BASE_SIZE_MM = 10;
const RELIEF_SIZE_MM = 2;
const RELIEF_OVERLAP_MM = 0.5;

const buildParts = async (): Promise<TokenPart[]> => {
  const { Manifold } = await getManifoldModule();

  return [
    { colorGroupId: "base", manifold: Manifold.cube(BASE_SIZE_MM) },
    {
      colorGroupId: "text",
      manifold: Manifold.cube(RELIEF_SIZE_MM).translate(
        1,
        1,
        BASE_SIZE_MM - RELIEF_OVERLAP_MM,
      ),
    },
  ];
};

const buildItem = async (
  overrides: Partial<StlArchiveItem> = {},
): Promise<StlArchiveItem> => ({
  name: "Token",
  parts: await buildParts(),
  copies: 1,
  relief: "raised",
  ...overrides,
});

describe("buildStlArchive", () => {
  it("holds one STL per token, with the copies to print in its name", async () => {
    const archive = buildStlArchive([
      await buildItem({ name: "Momentum", copies: 6 }),
      await buildItem({ name: "Tapper_Commanding-Aura" }),
    ]);

    expect(Object.keys(unzipSync(archive))).toEqual([
      "Momentum_x6.stl",
      "Tapper_Commanding-Aura.stl",
    ]);
  });

  it("fuses the color parts into one solid", async () => {
    const item = await buildItem();
    const [base, relief] = item.parts;
    const files = unzipSync(buildStlArchive([item]));

    expect(files["Token.stl"]).toEqual(
      buildBinaryStl(base.manifold.add(relief.manifold)),
    );
  });

  it("leaves an inlay's pockets empty, since filling them in one color would hide the text", async () => {
    const item = await buildItem({ relief: "inlay" });
    const files = unzipSync(buildStlArchive([item]));

    expect(files["Token.stl"]).toEqual(buildBinaryStl(item.parts[0].manifold));
  });
});
