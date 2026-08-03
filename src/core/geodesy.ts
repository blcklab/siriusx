import type { EarthOrientationParameters, Observer } from "../types.js";
import { degreesToRadians, normalizeDegrees } from "./angles.js";
import type { Vector3 } from "./vectors.js";

const WGS84_A_METERS = 6_378_137;
const WGS84_FLATTENING = 1 / 298.257223563;
const ASTRONOMICAL_UNIT_METERS = 149_597_870_700;

export function validateObserver(observer: Observer): void {
  if (!Number.isFinite(observer.latitudeDegrees) || observer.latitudeDegrees < -90 || observer.latitudeDegrees > 90) {
    throw new RangeError("Observer latitude must be between -90 and 90 degrees.");
  }
  if (!Number.isFinite(observer.longitudeDegrees)) throw new RangeError("Observer longitude must be finite.");
  if (observer.elevationMeters !== undefined && !Number.isFinite(observer.elevationMeters)) {
    throw new RangeError("Observer elevation must be finite.");
  }
}

/** First-order polar-motion correction to geodetic latitude/longitude. */
export function applyPolarMotion(
  observer: Observer,
  earthOrientation: EarthOrientationParameters,
): Observer {
  const xp = earthOrientation.xPolarMotionArcseconds ?? 0;
  const yp = earthOrientation.yPolarMotionArcseconds ?? 0;
  if (xp === 0 && yp === 0) return observer;
  const longitude = degreesToRadians(observer.longitudeDegrees);
  const latitude = degreesToRadians(observer.latitudeDegrees);
  const latitudeCorrectionArcseconds = -(xp * Math.cos(longitude) - yp * Math.sin(longitude));
  const longitudeCorrectionArcseconds = Math.abs(Math.cos(latitude)) < 1e-12
    ? 0
    : -(xp * Math.sin(longitude) + yp * Math.cos(longitude)) * Math.tan(latitude);
  return {
    latitudeDegrees: observer.latitudeDegrees + latitudeCorrectionArcseconds / 3_600,
    longitudeDegrees: normalizeDegrees(observer.longitudeDegrees + longitudeCorrectionArcseconds / 3_600),
    ...(observer.elevationMeters === undefined ? {} : { elevationMeters: observer.elevationMeters }),
  };
}

/** Observer geocentric position in equatorial axes, expressed in astronomical units. */
export function observerGeocentricVectorAu(observer: Observer, localSiderealTimeDegrees: number): Vector3 {
  validateObserver(observer);
  const latitude = degreesToRadians(observer.latitudeDegrees);
  const theta = degreesToRadians(localSiderealTimeDegrees);
  const elevation = observer.elevationMeters ?? 0;
  const eccentricitySquared = WGS84_FLATTENING * (2 - WGS84_FLATTENING);
  const sinLatitude = Math.sin(latitude);
  const primeVertical = WGS84_A_METERS / Math.sqrt(1 - eccentricitySquared * sinLatitude ** 2);
  const x = (primeVertical + elevation) * Math.cos(latitude);
  const z = (primeVertical * (1 - eccentricitySquared) + elevation) * sinLatitude;
  return [x * Math.cos(theta) / ASTRONOMICAL_UNIT_METERS, x * Math.sin(theta) / ASTRONOMICAL_UNIT_METERS, z / ASTRONOMICAL_UNIT_METERS];
}
