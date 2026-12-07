import type { RimReach, Vec2 } from "../types";
import { computeBounds } from "./computeBounds";
import { flipContoursY } from "./contourTransforms";

type IconPlacementOptions = {
  targetDiameterMm: number;
  scale: number;
  // Shrinks an icon that would reach past the circle until it fits (behavior
  // "shrink"). `overflowsCircle` is reported either way.
  constrainToCircle: boolean;
  // See IconSpec. The circle defaults to targetDiameterMm's.
  limitDiameterMm?: number;
  // Where the caller will move the icon afterwards. Not applied here, only
  // counted when checking the circle.
  offsetMm?: Vec2;
  // See IconSpec.
  rimReach?: RimReach;
};

type PlaceIconResult = {
  contours: Vec2[][];
  // Whether the icon, fitted by its bounding box, reaches past the circle,
  // whether or not constrainToCircle then corrected it.
  overflowsCircle: boolean;
};

// A tiny tolerance so an icon whose farthest point already sits exactly on the
// inscribed circle (the box fit and the circle fit agree) isn't flagged as
// overflowing from float noise alone.
const OVERFLOW_EPSILON = 1e-9;

const NO_OFFSET: Vec2 = [0, 0];

// The largest scale that keeps a point, given from the icon's center, inside a
// circle the icon sits offsetMm away from: the positive root of
// |scale * point + offset| = radius.
const computeCircleFitScale = (
  point: Vec2,
  offsetMm: Vec2,
  radiusMm: number,
): number => {
  const pointLengthSquared = point[0] ** 2 + point[1] ** 2;

  if (pointLengthSquared === 0) {
    return Number.POSITIVE_INFINITY;
  }

  const offsetLengthSquared = offsetMm[0] ** 2 + offsetMm[1] ** 2;
  const projection = point[0] * offsetMm[0] + point[1] * offsetMm[1];
  const discriminant =
    projection ** 2 +
    pointLengthSquared * (radiusMm ** 2 - offsetLengthSquared);

  return (Math.sqrt(discriminant) - projection) / pointLengthSquared;
};

// The raw artwork's scale factor that puts its farthest point on the circle.
const computeReachScaleFactor = (
  contours: Vec2[][],
  center: Vec2,
  offsetMm: Vec2,
  radiusMm: number,
): number =>
  Math.min(
    ...contours.flatMap((contour) =>
      contour.map(([x, y]) =>
        computeCircleFitScale(
          [x - center[0], y - center[1]],
          offsetMm,
          radiusMm,
        ),
      ),
    ),
  );

const NO_ENLARGEMENT = 1;

// How much bigger than asked an icon is drawn to come close to the rim (see
// RimReach). fullSizeScaleFactor is the raw artwork's at scale 1.
const computeEnlargement = (
  { referenceScale }: RimReach,
  fullSizeScaleFactor: number,
  reachScaleFactor: number,
): number =>
  Math.max(
    NO_ENLARGEMENT,
    reachScaleFactor / (fullSizeScaleFactor * referenceScale),
  );

export const placeIcon = (
  contours: Vec2[][],
  options: IconPlacementOptions,
): PlaceIconResult => {
  const flipped = flipContoursY(contours);
  const bounds = computeBounds(flipped);

  const boundsWidth = bounds.max[0] - bounds.min[0];
  const boundsHeight = bounds.max[1] - bounds.min[1];
  const largestDimension = Math.max(boundsWidth, boundsHeight);

  const center: Vec2 = [
    (bounds.min[0] + bounds.max[0]) / 2,
    (bounds.min[1] + bounds.max[1]) / 2,
  ];

  const {
    limitDiameterMm = options.targetDiameterMm,
    offsetMm = NO_OFFSET,
    rimReach,
  } = options;

  const fullSizeScaleFactor = options.targetDiameterMm / largestDimension;
  const enlargement = rimReach
    ? computeEnlargement(
        rimReach,
        fullSizeScaleFactor,
        computeReachScaleFactor(
          flipped,
          center,
          offsetMm,
          options.targetDiameterMm / 2 - rimReach.insetMm,
        ),
      )
    : NO_ENLARGEMENT;
  const boxFitScaleFactor = fullSizeScaleFactor * options.scale * enlargement;
  // Not multiplied by options.scale: the limit is the physical circle, whatever
  // size the icon was asked to be.
  const circleFitScaleFactor = computeReachScaleFactor(
    flipped,
    center,
    offsetMm,
    limitDiameterMm / 2,
  );

  const overflowsCircle =
    circleFitScaleFactor < boxFitScaleFactor - OVERFLOW_EPSILON;
  const scaleFactor = options.constrainToCircle
    ? Math.min(boxFitScaleFactor, circleFitScaleFactor)
    : boxFitScaleFactor;

  const placedContours = flipped.map((contour) =>
    contour.map(
      ([x, y]): Vec2 => [
        (x - center[0]) * scaleFactor,
        (y - center[1]) * scaleFactor,
      ],
    ),
  );

  return { contours: placedContours, overflowsCircle };
};
