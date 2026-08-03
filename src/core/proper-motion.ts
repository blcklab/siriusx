import type { CatalogStar, EquatorialCoordinate } from "../types.js";
import { clamp, degreesToRadians, normalizeDegrees, radiansToDegrees } from "./angles.js";
import { julianYear } from "./time.js";
import { vectorToEquatorial, type Vector3 } from "./vectors.js";

const MILLIARCSECONDS_PER_RADIAN = 206_264_806.24709636;
const SECONDS_PER_JULIAN_YEAR = 31_557_600;
const KILOMETERS_PER_PARSEC = 3.0856775814913673e13;

/**
 * Propagates a catalog direction using full linear space motion when parallax
 * and radial velocity are available, otherwise falls back to angular proper
 * motion. This is deterministic and suitable for stellar visualisation and
 * observation planning; it does not model binary acceleration.
 */
export function propagateProperMotion(star: CatalogStar, date: Date): EquatorialCoordinate {
  const epoch = star.epochJulianYear ?? 2000;
  const years = julianYear(date) - epoch;
  const ra = degreesToRadians(star.rightAscensionDegrees);
  const dec = degreesToRadians(clamp(star.declinationDegrees, -90, 90));
  const muRa = (star.properMotionRaMasPerYear ?? 0) / MILLIARCSECONDS_PER_RADIAN;
  const muDec = (star.properMotionDecMasPerYear ?? 0) / MILLIARCSECONDS_PER_RADIAN;
  const cosDec = Math.cos(dec);
  const direction: Vector3 = [cosDec * Math.cos(ra), cosDec * Math.sin(ra), Math.sin(dec)];

  if (star.parallaxMas !== undefined && star.parallaxMas > 0 && Number.isFinite(star.parallaxMas)) {
    const distanceParsecs = 1_000 / star.parallaxMas;
    const raBasis: Vector3 = [-Math.sin(ra), Math.cos(ra), 0];
    const decBasis: Vector3 = [-Math.cos(ra) * Math.sin(dec), -Math.sin(ra) * Math.sin(dec), Math.cos(dec)];
    const radialPcPerYear = (star.radialVelocityKmPerSecond ?? 0) * SECONDS_PER_JULIAN_YEAR / KILOMETERS_PER_PARSEC;
    const position: Vector3 = [direction[0] * distanceParsecs, direction[1] * distanceParsecs, direction[2] * distanceParsecs];
    const velocity: Vector3 = [
      direction[0] * radialPcPerYear + distanceParsecs * (muRa * raBasis[0] + muDec * decBasis[0]),
      direction[1] * radialPcPerYear + distanceParsecs * (muRa * raBasis[1] + muDec * decBasis[1]),
      direction[2] * radialPcPerYear + distanceParsecs * (muRa * raBasis[2] + muDec * decBasis[2]),
    ];
    return vectorToEquatorial([
      position[0] + velocity[0] * years,
      position[1] + velocity[1] * years,
      position[2] + velocity[2] * years,
    ]);
  }

  const declination = clamp(star.declinationDegrees + radiansToDegrees(muDec * years), -90, 90);
  const raShift = Math.abs(cosDec) < 1e-12 ? 0 : radiansToDegrees(muRa * years / cosDec);
  return { rightAscensionDegrees: normalizeDegrees(star.rightAscensionDegrees + raShift), declinationDegrees: declination };
}

export function distanceParsecsFromParallax(parallaxMas: number | undefined): number | undefined {
  if (parallaxMas === undefined || !Number.isFinite(parallaxMas) || parallaxMas <= 0) return undefined;
  return 1_000 / parallaxMas;
}
