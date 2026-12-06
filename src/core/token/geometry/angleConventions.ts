// Angle where a token's front-facing content is centered, shared by mesh
// building, preview rendering, and the token worker so they all agree on which
// side is "up".
export const CENTER_ANGLE_DEG = 90;

// The bottom of a ring badge, where its second line is centered.
export const BOTTOM_CENTER_ANGLE_DEG = 270;

export const HALF_TURN_DEG = 180;
export const FULL_TURN_DEG = 360;

export const DEGREES_PER_RADIAN = HALF_TURN_DEG / Math.PI;

// A point's polar angle says which way "away from the center" points there; a
// glyph or an icon sitting at that point is upright when its own local +y axis
// points that same way. The two differ by exactly a quarter turn, so this is
// what converts one into the other: subtract it to aim the ascender outward,
// add it to aim it inward (see text/arcPlacement.ts's ArcOrientation).
export const RADIAL_TO_UPRIGHT_OFFSET_DEG = 90;

// The same direction as angleDeg, expressed in 0..360. The remainder alone
// keeps the sign of a negative angle, so a full turn is added before taking it
// again.
export const normalizeAngleDeg = (angleDeg: number): number => {
  const remainderDeg = angleDeg % FULL_TURN_DEG;

  return (remainderDeg + FULL_TURN_DEG) % FULL_TURN_DEG;
};
