import type { EquatorialCoordinate } from "../types.js";
import { degreesToRadians } from "./angles.js";
import { julianDate } from "./time.js";
import {
  equatorialToVector,
  multiplyMatrices,
  multiplyMatrixVector,
  rotationX,
  rotationZ,
  vectorToEquatorial,
  type Matrix3,
} from "./vectors.js";

/*
 * Fukushima–Williams coefficients and matrix sequence are independently
 * implemented from IAU SOFA pfw06/obl06/fw2m computations. SiriusX omits
 * nutation here and is not SOFA software; see SOFA-NOTICE.md.
 */
const JULIAN_DATE_J2000 = 2_451_545.0;
const ARCSECONDS_TO_RADIANS = degreesToRadians(1 / 3_600);

/** IAU 2006 Fukushima–Williams frame-bias and precession matrix. */
export function precessionMatrixIau2006(julianDateTt: number): Matrix3 {
  const t = (julianDateTt - JULIAN_DATE_J2000) / 36_525;
  const gamb = (-0.052928
    + (10.556378
      + (0.4932044
        + (-0.00031238
          + (-0.000002788 + 0.0000000260 * t) * t) * t) * t) * t) * ARCSECONDS_TO_RADIANS;
  const phib = (84_381.412819
    + (-46.811016
      + (0.0511268
        + (0.00053289
          + (-0.000000440 - 0.0000000176 * t) * t) * t) * t) * t) * ARCSECONDS_TO_RADIANS;
  const psib = (-0.041775
    + (5_038.481484
      + (1.5584175
        + (-0.00018522
          + (-0.000026452 - 0.0000000148 * t) * t) * t) * t) * t) * ARCSECONDS_TO_RADIANS;
  const epsa = (84_381.406
    + (-46.836769
      + (-0.0001831
        + (0.00200340
          + (-0.000000576 - 0.0000000434 * t) * t) * t) * t) * t) * ARCSECONDS_TO_RADIANS;

  return multiplyMatrices(
    rotationX(-epsa),
    multiplyMatrices(
      rotationZ(-psib),
      multiplyMatrices(rotationX(phib), rotationZ(gamb)),
    ),
  );
}

/** Converts an ICRS/GCRS direction to the mean equator and equinox of date. */
export function precessIcrsToMeanOfDate(
  coordinate: EquatorialCoordinate,
  date: Date,
  ttMinusUtcSeconds = 69.184,
): EquatorialCoordinate {
  const jdTt = julianDate(date) + ttMinusUtcSeconds / 86_400;
  return vectorToEquatorial(
    multiplyMatrixVector(precessionMatrixIau2006(jdTt), equatorialToVector(coordinate)),
  );
}
