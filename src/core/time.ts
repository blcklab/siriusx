import { normalizeDegrees, radiansToDegrees } from "./angles.js";

/*
 * ERA and GMST coefficient sets are independently implemented from IAU SOFA
 * era00/gmst06 computations. This TypeScript code is not SOFA software and is
 * not endorsed by SOFA; see SOFA-NOTICE.md for derivation and license terms.
 */
const MILLISECONDS_PER_DAY = 86_400_000;
const JULIAN_DATE_UNIX_EPOCH = 2_440_587.5;
const JULIAN_DATE_J2000 = 2_451_545.0;
const DAYS_PER_JULIAN_YEAR = 365.25;
const ARCSECONDS_TO_DEGREES = 1 / 3_600;
const TAU = Math.PI * 2;

/** Converts a JavaScript UTC instant to Julian Date (UTC). */
export function julianDate(date: Date): number {
  const milliseconds = date.getTime();
  if (!Number.isFinite(milliseconds)) {
    throw new RangeError("SiriusX requires a valid Date.");
  }
  return milliseconds / MILLISECONDS_PER_DAY + JULIAN_DATE_UNIX_EPOCH;
}

export function julianYear(date: Date): number {
  return 2000 + (julianDate(date) - JULIAN_DATE_J2000) / DAYS_PER_JULIAN_YEAR;
}

/** IAU 2000 Earth Rotation Angle from UT1 Julian Date. */
export function earthRotationAngle(julianDateUt1: number): number {
  const daysSinceJ2000 = julianDateUt1 - JULIAN_DATE_J2000;
  const turns = 0.7790572732640 + 1.00273781191135448 * daysSinceJ2000;
  const radians = ((turns % 1) + 1) % 1 * TAU;
  return radians;
}

/** Greenwich Mean Sidereal Time, IAU 2006, in degrees. */
export function greenwichMeanSiderealTime(
  julianDateUt1: number,
  julianDateTt: number = julianDateUt1,
): number {
  const centuries = (julianDateTt - JULIAN_DATE_J2000) / 36_525;
  const polynomialArcseconds = 0.014506
    + (4_612.156534
      + (1.3915817
        + (-0.00000044
          + (-0.000029956 - 0.0000000368 * centuries) * centuries) * centuries) * centuries) * centuries;
  return normalizeDegrees(radiansToDegrees(earthRotationAngle(julianDateUt1))
    + polynomialArcseconds * ARCSECONDS_TO_DEGREES);
}

export function localMeanSiderealTime(
  date: Date,
  longitudeDegreesEast: number,
  dut1Seconds = 0,
  ttMinusUtcSeconds = 69.184,
): number {
  const utc = julianDate(date);
  const ut1 = utc + dut1Seconds / 86_400;
  const tt = utc + ttMinusUtcSeconds / 86_400;
  return normalizeDegrees(greenwichMeanSiderealTime(ut1, tt) + longitudeDegreesEast);
}
