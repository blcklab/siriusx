import type { EarthOrientationParameters, TimeScales } from "../types.js";
import { julianDate } from "./time.js";

const SECONDS_PER_DAY = 86_400;
const JULIAN_DATE_J2000 = 2_451_545;

interface LeapSecondEntry {
  readonly effectiveUtc: number;
  readonly taiMinusUtcSeconds: number;
}

/**
 * IERS UTC−TAI history through 2017-01-01. Bulletin C 72 confirms that
 * TAI−UTC remains 37 seconds through the end of 2026. Consumers can override
 * the value for future dates without updating SiriusX.
 */
export const LEAP_SECONDS: readonly LeapSecondEntry[] = Object.freeze([
  ["1972-01-01", 10], ["1972-07-01", 11], ["1973-01-01", 12], ["1974-01-01", 13],
  ["1975-01-01", 14], ["1976-01-01", 15], ["1977-01-01", 16], ["1978-01-01", 17],
  ["1979-01-01", 18], ["1980-01-01", 19], ["1981-07-01", 20], ["1982-07-01", 21],
  ["1983-07-01", 22], ["1985-07-01", 23], ["1988-01-01", 24], ["1990-01-01", 25],
  ["1991-01-01", 26], ["1992-07-01", 27], ["1993-07-01", 28], ["1994-07-01", 29],
  ["1996-01-01", 30], ["1997-07-01", 31], ["1999-01-01", 32], ["2006-01-01", 33],
  ["2009-01-01", 34], ["2012-07-01", 35], ["2015-07-01", 36], ["2017-01-01", 37],
].map(([date, offset]) => ({
  effectiveUtc: Date.parse(`${String(date)}T00:00:00.000Z`),
  taiMinusUtcSeconds: Number(offset),
})));

export function taiMinusUtc(date: Date): number {
  const time = date.getTime();
  if (!Number.isFinite(time)) throw new RangeError("SiriusX requires a valid Date.");
  let offset = time >= Date.parse("1972-01-01T00:00:00.000Z") ? 10 : 0;
  for (const entry of LEAP_SECONDS) {
    if (time < entry.effectiveUtc) break;
    offset = entry.taiMinusUtcSeconds;
  }
  return offset;
}

export function createTimeScales(
  date: Date,
  earthOrientation: EarthOrientationParameters = {},
  overrides: { readonly taiMinusUtcSeconds?: number; readonly ttMinusUtcSeconds?: number } = {},
): TimeScales {
  const dateUtc = new Date(date.getTime());
  const jdUtc = julianDate(dateUtc);
  const taiUtc = overrides.taiMinusUtcSeconds ?? taiMinusUtc(dateUtc);
  const ttUtc = overrides.ttMinusUtcSeconds ?? taiUtc + 32.184;
  const dut1 = earthOrientation.dut1Seconds ?? 0;
  const jdTai = jdUtc + taiUtc / SECONDS_PER_DAY;
  const jdTt = jdUtc + ttUtc / SECONDS_PER_DAY;
  const jdUt1 = jdUtc + dut1 / SECONDS_PER_DAY;
  return {
    dateUtc,
    julianDateUtc: jdUtc,
    julianDateTai: jdTai,
    julianDateTt: jdTt,
    julianDateUt1: jdUt1,
    taiMinusUtcSeconds: taiUtc,
    ttMinusUtcSeconds: ttUtc,
    dut1Seconds: dut1,
    julianCenturyTt: (jdTt - JULIAN_DATE_J2000) / 36_525,
  };
}
