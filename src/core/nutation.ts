import type { EquatorialCoordinate } from "../types.js";
import { degreesToRadians, normalizeDegrees } from "./angles.js";
import { meanObliquityDegrees } from "./coordinates.js";
import { equatorialToVector, multiplyMatrices, multiplyMatrixVector, rotationX, rotationZ, vectorToEquatorial, type Matrix3 } from "./vectors.js";

export interface NutationAngles {
  readonly longitudeDegrees: number;
  readonly obliquityDegrees: number;
  readonly meanObliquityDegrees: number;
  readonly trueObliquityDegrees: number;
}

/**
 * Compact visual-astronomy nutation model using the dominant luni-solar terms.
 * It is intentionally smaller than the full IAU 2000A series and is exposed
 * with an explicit accuracy boundary.
 */
export function nutationAngles(julianCenturyTt: number): NutationAngles {
  const t = julianCenturyTt;
  const omega = degreesToRadians(normalizeDegrees(125.04452 - 1_934.136261 * t + 0.0020708 * t ** 2 + t ** 3 / 450_000));
  const meanSunLongitude = degreesToRadians(normalizeDegrees(280.4665 + 36_000.7698 * t));
  const meanMoonLongitude = degreesToRadians(normalizeDegrees(218.3165 + 481_267.8813 * t));
  const deltaPsiArcseconds = -17.20 * Math.sin(omega)
    - 1.32 * Math.sin(2 * meanSunLongitude)
    - 0.23 * Math.sin(2 * meanMoonLongitude)
    + 0.21 * Math.sin(2 * omega);
  const deltaEpsilonArcseconds = 9.20 * Math.cos(omega)
    + 0.57 * Math.cos(2 * meanSunLongitude)
    + 0.10 * Math.cos(2 * meanMoonLongitude)
    - 0.09 * Math.cos(2 * omega);
  const mean = meanObliquityDegrees(t);
  return {
    longitudeDegrees: deltaPsiArcseconds / 3_600,
    obliquityDegrees: deltaEpsilonArcseconds / 3_600,
    meanObliquityDegrees: mean,
    trueObliquityDegrees: mean + deltaEpsilonArcseconds / 3_600,
  };
}

export function nutationMatrix(julianCenturyTt: number): Matrix3 {
  const angles = nutationAngles(julianCenturyTt);
  const mean = degreesToRadians(angles.meanObliquityDegrees);
  const trueObliquity = degreesToRadians(angles.trueObliquityDegrees);
  const longitude = degreesToRadians(angles.longitudeDegrees);
  return multiplyMatrices(rotationX(-trueObliquity), multiplyMatrices(rotationZ(-longitude), rotationX(mean)));
}

export function applyNutation(coordinate: EquatorialCoordinate, julianCenturyTt: number): EquatorialCoordinate {
  return vectorToEquatorial(multiplyMatrixVector(nutationMatrix(julianCenturyTt), equatorialToVector(coordinate)));
}
