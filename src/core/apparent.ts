import type { CatalogStar, EquatorialCoordinate } from "../types.js";
import { clamp, degreesToRadians, normalizeDegrees } from "./angles.js";
import { eclipticToEquatorial, meanObliquityDegrees } from "./coordinates.js";
import { equatorialToVector, vectorToEquatorial, type Vector3 } from "./vectors.js";

const ARCSECONDS_TO_RADIANS = degreesToRadians(1 / 3_600);
const EARTH_ORBITAL_SPEED_OVER_C = 0.000099365;

function dot(left: Vector3, right: Vector3): number {
  return left[0] * right[0] + left[1] * right[1] + left[2] * right[2];
}

function normalize(vector: Vector3): Vector3 {
  const length = Math.hypot(...vector);
  return [vector[0] / length, vector[1] / length, vector[2] / length];
}

/** Low-cost apparent solar longitude, adequate for visual aberration/deflection. */
export function approximateSunEquatorial(julianCenturyTt: number): EquatorialCoordinate {
  const t = julianCenturyTt;
  const meanLongitude = normalizeDegrees(280.46646 + 36_000.76983 * t + 0.0003032 * t ** 2);
  const meanAnomaly = degreesToRadians(normalizeDegrees(357.52911 + 35_999.05029 * t - 0.0001537 * t ** 2));
  const equationOfCenter = (1.914602 - 0.004817 * t - 0.000014 * t ** 2) * Math.sin(meanAnomaly)
    + (0.019993 - 0.000101 * t) * Math.sin(2 * meanAnomaly)
    + 0.000289 * Math.sin(3 * meanAnomaly);
  const longitude = meanLongitude + equationOfCenter;
  return eclipticToEquatorial({ longitudeDegrees: longitude, latitudeDegrees: 0 }, meanObliquityDegrees(t));
}

/** First-order annual aberration using an approximate Earth orbital velocity. */
export function applyAnnualAberration(coordinate: EquatorialCoordinate, julianCenturyTt: number): EquatorialCoordinate {
  const sun = approximateSunEquatorial(julianCenturyTt);
  const sunEclipticLongitude = Math.atan2(
    Math.sin(degreesToRadians(sun.rightAscensionDegrees)) * Math.cos(degreesToRadians(meanObliquityDegrees(julianCenturyTt)))
      + Math.tan(degreesToRadians(sun.declinationDegrees)) * Math.sin(degreesToRadians(meanObliquityDegrees(julianCenturyTt))),
    Math.cos(degreesToRadians(sun.rightAscensionDegrees)),
  );
  const velocityLongitude = sunEclipticLongitude - Math.PI / 2;
  const velocityEquatorial = equatorialToVector(eclipticToEquatorial(
    { longitudeDegrees: normalizeDegrees(velocityLongitude * 180 / Math.PI), latitudeDegrees: 0 },
    meanObliquityDegrees(julianCenturyTt),
  ));
  const beta: Vector3 = [
    velocityEquatorial[0] * EARTH_ORBITAL_SPEED_OVER_C,
    velocityEquatorial[1] * EARTH_ORBITAL_SPEED_OVER_C,
    velocityEquatorial[2] * EARTH_ORBITAL_SPEED_OVER_C,
  ];
  const direction = equatorialToVector(coordinate);
  const projection = dot(direction, beta);
  return vectorToEquatorial(normalize([
    direction[0] + beta[0] - projection * direction[0],
    direction[1] + beta[1] - projection * direction[1],
    direction[2] + beta[2] - projection * direction[2],
  ]));
}

/** Approximate solar gravitational light deflection, capped at the solar limb value. */
export function applySolarDeflection(coordinate: EquatorialCoordinate, julianCenturyTt: number): EquatorialCoordinate {
  const direction = equatorialToVector(coordinate);
  const sunDirection = equatorialToVector(approximateSunEquatorial(julianCenturyTt));
  const cosine = clamp(dot(direction, sunDirection), -1, 1);
  const denominator = Math.max(1e-8, 1 - cosine);
  const scale = Math.min(1.75 * ARCSECONDS_TO_RADIANS, 1.974e-8 / denominator);
  const tangent: Vector3 = [
    sunDirection[0] - cosine * direction[0],
    sunDirection[1] - cosine * direction[1],
    sunDirection[2] - cosine * direction[2],
  ];
  const tangentLength = Math.hypot(...tangent);
  if (tangentLength < 1e-15) return coordinate;
  return vectorToEquatorial(normalize([
    direction[0] + scale * tangent[0] / tangentLength,
    direction[1] + scale * tangent[1] / tangentLength,
    direction[2] + scale * tangent[2] / tangentLength,
  ]));
}

export function applyTopocentricParallax(
  coordinate: EquatorialCoordinate,
  star: CatalogStar,
  observerVectorAu: Vector3,
): EquatorialCoordinate {
  if (star.parallaxMas === undefined || !Number.isFinite(star.parallaxMas) || star.parallaxMas <= 0) return coordinate;
  const parallaxRadians = star.parallaxMas / 1_000 * ARCSECONDS_TO_RADIANS;
  const direction = equatorialToVector(coordinate);
  return vectorToEquatorial(normalize([
    direction[0] - observerVectorAu[0] * parallaxRadians,
    direction[1] - observerVectorAu[1] * parallaxRadians,
    direction[2] - observerVectorAu[2] * parallaxRadians,
  ]));
}
