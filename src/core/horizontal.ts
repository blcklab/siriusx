import type { EquatorialCoordinate, HorizontalCoordinate, Observer } from "../types.js";
import { clamp, degreesToRadians, normalizeDegrees, normalizeSignedDegrees, radiansToDegrees } from "./angles.js";

export function equatorialToHorizontal(
  coordinate: EquatorialCoordinate,
  observer: Observer,
  localSiderealTimeDegrees: number,
): HorizontalCoordinate & { readonly hourAngleDegrees: number } {
  const latitude = degreesToRadians(clamp(observer.latitudeDegrees, -90, 90));
  const declination = degreesToRadians(clamp(coordinate.declinationDegrees, -90, 90));
  const hourAngleDegrees = normalizeSignedDegrees(
    localSiderealTimeDegrees - coordinate.rightAscensionDegrees,
  );
  const hourAngle = degreesToRadians(hourAngleDegrees);

  const sinAltitude = Math.sin(declination) * Math.sin(latitude)
    + Math.cos(declination) * Math.cos(latitude) * Math.cos(hourAngle);
  const altitude = Math.asin(clamp(sinAltitude, -1, 1));
  const azimuth = Math.atan2(
    -Math.sin(hourAngle) * Math.cos(declination),
    Math.sin(declination) * Math.cos(latitude)
      - Math.cos(declination) * Math.sin(latitude) * Math.cos(hourAngle),
  );

  return {
    hourAngleDegrees,
    altitudeDegrees: radiansToDegrees(altitude),
    azimuthDegrees: normalizeDegrees(radiansToDegrees(azimuth)),
  };
}
