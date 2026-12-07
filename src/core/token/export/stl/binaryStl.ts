import type { Manifold } from "manifold-3d";

// Binary STL: an 80-byte header, the triangle count, then one record per
// triangle (normal, three vertices, and two attribute bytes left at zero).
const HEADER_BYTES = 80;
const COUNT_BYTES = 4;
const FLOAT_BYTES = 4;
const AXES = 3;
const VECTOR_BYTES = AXES * FLOAT_BYTES;
const ATTRIBUTE_BYTES = 2;
const VERTICES_PER_TRIANGLE = 3;
const TRIANGLE_BYTES =
  VECTOR_BYTES + VERTICES_PER_TRIANGLE * VECTOR_BYTES + ATTRIBUTE_BYTES;

type Vec3 = [number, number, number];

const subtract = (a: Vec3, b: Vec3): Vec3 => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
];

const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

// A sliver too thin to have a direction gets a zero normal, which readers
// replace with their own.
const computeNormal = ([a, b, c]: Vec3[]): Vec3 => {
  const normal = cross(subtract(b, a), subtract(c, a));
  const length = Math.hypot(...normal);

  if (length === 0) {
    return [0, 0, 0];
  }

  return [normal[0] / length, normal[1] / length, normal[2] / length];
};

const writeVector = (view: DataView, offset: number, vector: Vec3) => {
  vector.forEach((value, axis) => {
    view.setFloat32(offset + axis * FLOAT_BYTES, value, true);
  });
};

export const buildBinaryStl = (solid: Manifold): Uint8Array<ArrayBuffer> => {
  const { numProp, triVerts, vertProperties } = solid.getMesh();
  const triangleCount = triVerts.length / VERTICES_PER_TRIANGLE;
  const trianglesOffset = HEADER_BYTES + COUNT_BYTES;
  const bytes = new Uint8Array(
    trianglesOffset + triangleCount * TRIANGLE_BYTES,
  );
  const view = new DataView(bytes.buffer);

  const readVertex = (vertexIndex: number): Vec3 => {
    const start = vertexIndex * numProp;

    return [
      vertProperties[start],
      vertProperties[start + 1],
      vertProperties[start + 2],
    ];
  };

  view.setUint32(HEADER_BYTES, triangleCount, true);

  for (let triangle = 0; triangle < triangleCount; triangle++) {
    const firstIndex = triangle * VERTICES_PER_TRIANGLE;
    const vertices = [
      readVertex(triVerts[firstIndex]),
      readVertex(triVerts[firstIndex + 1]),
      readVertex(triVerts[firstIndex + 2]),
    ];
    const vectors = [computeNormal(vertices), ...vertices];
    const triangleOffset = trianglesOffset + triangle * TRIANGLE_BYTES;

    vectors.forEach((vector, index) => {
      writeVector(view, triangleOffset + index * VECTOR_BYTES, vector);
    });
  }

  return bytes;
};
