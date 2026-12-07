import { describe, expect, it } from "vitest";

import { getManifoldModule } from "../../mesh/manifoldModule";
import { buildBinaryStl } from "./binaryStl";

const HEADER_BYTES = 80;
const TRIANGLES_OFFSET = 84;
const BYTES_PER_TRIANGLE = 50;
const BOX_TRIANGLE_COUNT = 12;
const FLOAT_BYTES = 4;
const AXES = [0, 1, 2];
const NORMAL_BYTES = AXES.length * FLOAT_BYTES;
const BOX_SIZE_MM = 2;

const buildBoxView = async (): Promise<DataView> => {
  const { Manifold } = await getManifoldModule();

  return new DataView(buildBinaryStl(Manifold.cube(BOX_SIZE_MM)).buffer);
};

const readVector = (view: DataView, offset: number): number[] =>
  AXES.map((axis) => view.getFloat32(offset + axis * FLOAT_BYTES, true));

describe("buildBinaryStl", () => {
  it("writes the triangle count and one fixed-size record per triangle", async () => {
    const view = await buildBoxView();

    expect(view.getUint32(HEADER_BYTES, true)).toBe(BOX_TRIANGLE_COUNT);
    expect(view.byteLength).toBe(
      TRIANGLES_OFFSET + BOX_TRIANGLE_COUNT * BYTES_PER_TRIANGLE,
    );
  });

  it("writes unit normals that point out of the solid", async () => {
    const view = await buildBoxView();
    const centerMm = BOX_SIZE_MM / 2;

    for (let triangle = 0; triangle < BOX_TRIANGLE_COUNT; triangle++) {
      const offset = TRIANGLES_OFFSET + triangle * BYTES_PER_TRIANGLE;
      const normal = readVector(view, offset);
      const vertex = readVector(view, offset + NORMAL_BYTES);
      const outwardness = normal.reduce(
        (sum, value, axis) => sum + value * (vertex[axis] - centerMm),
        0,
      );

      expect(Math.hypot(...normal)).toBeCloseTo(1);
      expect(outwardness).toBeGreaterThan(0);
    }
  });
});
