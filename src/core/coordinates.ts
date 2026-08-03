import type { EclipticCoordinate, EquatorialCoordinate, GalacticCoordinate } from "../types.js";
import { clamp, degreesToRadians, normalizeDegrees, radiansToDegrees } from "./angles.js";
import { equatorialToVector, multiplyMatrixVector, vectorToEquatorial, type Matrix3 } from "./vectors.js";

const J2000_OBLIQUITY_DEGREES = 23.439291111;
const EQUATORIAL_TO_GALACTIC: Matrix3 = [
  [-0.0548755604, -0.8734370902, -0.4838350155],
  [0.4941094279, -0.4448296300, 0.7469822445],
  [-0.8676661490, -0.1980763734, 0.4559837762],
];
const GALACTIC_TO_EQUATORIAL: Matrix3 = [
  [EQUATORIAL_TO_GALACTIC[0][0], EQUATORIAL_TO_GALACTIC[1][0], EQUATORIAL_TO_GALACTIC[2][0]],
  [EQUATORIAL_TO_GALACTIC[0][1], EQUATORIAL_TO_GALACTIC[1][1], EQUATORIAL_TO_GALACTIC[2][1]],
  [EQUATORIAL_TO_GALACTIC[0][2], EQUATORIAL_TO_GALACTIC[1][2], EQUATORIAL_TO_GALACTIC[2][2]],
];

export function meanObliquityDegrees(julianCenturyTt: number): number {
  const t = julianCenturyTt;
  const arcseconds = 84_381.406 - 46.836769 * t - 0.0001831 * t ** 2
    + 0.00200340 * t ** 3 - 0.000000576 * t ** 4 - 0.0000000434 * t ** 5;
  return arcseconds / 3_600;
}

export function equatorialToEcliptic(
  coordinate: EquatorialCoordinate,
  obliquityDegrees = J2000_OBLIQUITY_DEGREES,
): EclipticCoordinate {
  const ra = degreesToRadians(coordinate.rightAscensionDegrees);
  const dec = degreesToRadians(coordinate.declinationDegrees);
  const eps = degreesToRadians(obliquityDegrees);
  const longitude = Math.atan2(
    Math.sin(ra) * Math.cos(eps) + Math.tan(dec) * Math.sin(eps),
    Math.cos(ra),
  );
  const latitude = Math.asin(clamp(
    Math.sin(dec) * Math.cos(eps) - Math.cos(dec) * Math.sin(eps) * Math.sin(ra),
    -1,
    1,
  ));
  return { longitudeDegrees: normalizeDegrees(radiansToDegrees(longitude)), latitudeDegrees: radiansToDegrees(latitude) };
}

export function eclipticToEquatorial(
  coordinate: EclipticCoordinate,
  obliquityDegrees = J2000_OBLIQUITY_DEGREES,
): EquatorialCoordinate {
  const longitude = degreesToRadians(coordinate.longitudeDegrees);
  const latitude = degreesToRadians(coordinate.latitudeDegrees);
  const eps = degreesToRadians(obliquityDegrees);
  const ra = Math.atan2(
    Math.sin(longitude) * Math.cos(eps) - Math.tan(latitude) * Math.sin(eps),
    Math.cos(longitude),
  );
  const dec = Math.asin(clamp(
    Math.sin(latitude) * Math.cos(eps) + Math.cos(latitude) * Math.sin(eps) * Math.sin(longitude),
    -1,
    1,
  ));
  return { rightAscensionDegrees: normalizeDegrees(radiansToDegrees(ra)), declinationDegrees: radiansToDegrees(dec) };
}

export function equatorialToGalactic(coordinate: EquatorialCoordinate): GalacticCoordinate {
  const v = multiplyMatrixVector(EQUATORIAL_TO_GALACTIC, equatorialToVector(coordinate));
  const longitude = Math.atan2(v[1], v[0]);
  return {
    longitudeDegrees: normalizeDegrees(radiansToDegrees(longitude)),
    latitudeDegrees: radiansToDegrees(Math.asin(clamp(v[2], -1, 1))),
  };
}

export function galacticToEquatorial(coordinate: GalacticCoordinate): EquatorialCoordinate {
  const l = degreesToRadians(coordinate.longitudeDegrees);
  const b = degreesToRadians(coordinate.latitudeDegrees);
  const cosB = Math.cos(b);
  return vectorToEquatorial(multiplyMatrixVector(GALACTIC_TO_EQUATORIAL, [cosB * Math.cos(l), cosB * Math.sin(l), Math.sin(b)]));
}
