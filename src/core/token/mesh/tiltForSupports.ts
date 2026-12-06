import type { TokenPart } from "./tokenPart";

// About X first, then Y. The token ends up standing on its left end with the
// arc's hump and the relief facing up, so supports only touch its back and
// edge and each layer stays small.
const TILT_X_DEG = 45;
const TILT_Y_DEG = -45;

// A token's parts turned as one piece, its lowest point resting on z = 0.
export const tiltForSupports = (parts: TokenPart[]): TokenPart[] => {
  const tiltedParts = parts.map((part) => ({
    ...part,
    manifold: part.manifold.rotate(TILT_X_DEG, TILT_Y_DEG),
  }));
  const lowestZ = Math.min(
    ...tiltedParts.map((part) => part.manifold.boundingBox().min[2]),
  );

  return tiltedParts.map((part) => ({
    ...part,
    manifold: part.manifold.translate(0, 0, -lowestZ),
  }));
};
