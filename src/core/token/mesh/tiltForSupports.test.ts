import { describe, expect, it } from "vitest";

import { getManifoldModule } from "./manifoldModule";
import { tiltForSupports } from "./tiltForSupports";
import type { TokenPart } from "./tokenPart";

const BASE_SIZE_MM = 20;
const BASE_THICKNESS_MM = 3;
const MARK_SIZE_MM = 1;
const MARK_OFFSET_MM = 5;
const PRECISION_DIGITS = 3;

type Position = [number, number, number];

const buildBoxPart = async (
  colorGroupId: string,
  size: Position,
  center: Position,
): Promise<TokenPart> => {
  const wasm = await getManifoldModule();

  return {
    colorGroupId,
    manifold: wasm.Manifold.cube(size, true).translate(center),
  };
};

const buildBase = () =>
  buildBoxPart(
    "base",
    [BASE_SIZE_MM, BASE_SIZE_MM, BASE_THICKNESS_MM],
    [0, 0, BASE_THICKNESS_MM / 2],
  );

const buildMark = (center: Position) =>
  buildBoxPart("text", [MARK_SIZE_MM, MARK_SIZE_MM, MARK_SIZE_MM], center);

const centerOf = ({ manifold }: TokenPart): Position => {
  const { min, max } = manifold.boundingBox();

  return [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
};

// How much higher than the token's origin a mark at `center` ends up.
const tiltedRise = async (center: Position): Promise<number> => {
  const [, origin, mark] = tiltForSupports([
    await buildBase(),
    await buildMark([0, 0, 0]),
    await buildMark(center),
  ]);

  return centerOf(mark)[2] - centerOf(origin)[2];
};

describe("tiltForSupports", () => {
  it("rests the token's lowest point on the plate", async () => {
    const tilted = tiltForSupports([
      await buildBase(),
      await buildMark([0, 0, BASE_THICKNESS_MM]),
    ]);
    const lowestZ = Math.min(
      ...tilted.map((part) => part.manifold.boundingBox().min[2]),
    );

    expect(lowestZ).toBeCloseTo(0, PRECISION_DIGITS);
  });

  it("raises the right end and the arc's hump, and keeps the relief facing up", async () => {
    const armMm = 10;

    // 45 degrees on X, then 45 on Y.
    expect(await tiltedRise([armMm, 0, 0])).toBeCloseTo(
      armMm * Math.SQRT1_2,
      PRECISION_DIGITS,
    );
    expect(await tiltedRise([0, armMm, 0])).toBeCloseTo(
      armMm / 2,
      PRECISION_DIGITS,
    );
    expect(await tiltedRise([0, 0, armMm])).toBeCloseTo(
      armMm / 2,
      PRECISION_DIGITS,
    );
  });

  it("turns every part together, keeping its color group and volume", async () => {
    const markCenter: Position = [
      MARK_OFFSET_MM,
      MARK_OFFSET_MM,
      BASE_THICKNESS_MM,
    ];
    const parts = [await buildBase(), await buildMark(markCenter)];
    const distanceBefore = Math.hypot(
      markCenter[0],
      markCenter[1],
      markCenter[2] - BASE_THICKNESS_MM / 2,
    );

    const tilted = tiltForSupports(parts);
    const [base, mark] = tilted.map(centerOf);
    const distanceAfter = Math.hypot(
      mark[0] - base[0],
      mark[1] - base[1],
      mark[2] - base[2],
    );

    expect(distanceAfter).toBeCloseTo(distanceBefore, PRECISION_DIGITS);
    expect(tilted.map((part) => part.colorGroupId)).toEqual(["base", "text"]);
    expect(tilted[0].manifold.volume()).toBeCloseTo(
      parts[0].manifold.volume(),
      1,
    );
  });
});
