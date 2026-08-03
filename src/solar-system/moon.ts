import { clamp, degreesToRadians, normalizeDegrees, radiansToDegrees } from "../core/angles.js";
import { eclipticToEquatorial, meanObliquityDegrees } from "../core/coordinates.js";
import { createTimeScales } from "../core/time-scales.js";
import { sunPosition } from "./sun.js";
import type { EphemerisPosition } from "./types.js";

const EARTH_EQUATORIAL_RADIUS_KM = 6_378.137;
const MOON_MEAN_RADIUS_KM = 1_737.4;
const ASTRONOMICAL_UNIT_KM = 149_597_870.7;
const ARCSECONDS_PER_RADIAN = 206_264.80624709636;

/**
 * Compact lunar ephemeris for visual maps and observation planning.
 *
 * Direction uses a truncated lunar longitude/latitude series. Distance uses
 * the dominant Meeus-style periodic terms rather than the unperturbed ellipse.
 * The returned coordinate is geocentric; observer parallax is applied by
 * observeSolarSystemBody().
 */
export function moonPosition(date: Date): EphemerisPosition {
  const time = createTimeScales(date);
  const days = time.julianDateTt - 2_451_543.5;

  const ascendingNodeDegrees = normalizeDegrees(125.1228 - 0.0529538083 * days);
  const inclinationDegrees = 5.1454;
  const argumentPerigeeDegrees = normalizeDegrees(318.0634 + 0.1643573223 * days);
  const eccentricity = 0.0549;
  const meanAnomalyDegrees = normalizeDegrees(115.3654 + 13.0649929509 * days);

  const meanAnomalyRadians = degreesToRadians(meanAnomalyDegrees);
  let eccentricAnomaly = degreesToRadians(
    meanAnomalyDegrees
      + eccentricity * 180 / Math.PI
        * Math.sin(meanAnomalyRadians)
        * (1 + eccentricity * Math.cos(meanAnomalyRadians)),
  );
  for (let iteration = 0; iteration < 6; iteration += 1) {
    eccentricAnomaly -= (
      eccentricAnomaly
      - eccentricity * Math.sin(eccentricAnomaly)
      - meanAnomalyRadians
    ) / (1 - eccentricity * Math.cos(eccentricAnomaly));
  }

  const orbitalX = Math.cos(eccentricAnomaly) - eccentricity;
  const orbitalY = Math.sqrt(1 - eccentricity ** 2) * Math.sin(eccentricAnomaly);
  const trueAnomaly = Math.atan2(orbitalY, orbitalX);
  const orbitalLongitude = trueAnomaly + degreesToRadians(argumentPerigeeDegrees);
  const node = degreesToRadians(ascendingNodeDegrees);
  const inclination = degreesToRadians(inclinationDegrees);

  const eclipticX = Math.cos(node) * Math.cos(orbitalLongitude)
    - Math.sin(node) * Math.sin(orbitalLongitude) * Math.cos(inclination);
  const eclipticY = Math.sin(node) * Math.cos(orbitalLongitude)
    + Math.cos(node) * Math.sin(orbitalLongitude) * Math.cos(inclination);
  const eclipticZ = Math.sin(orbitalLongitude) * Math.sin(inclination);

  let longitudeDegrees = normalizeDegrees(radiansToDegrees(Math.atan2(eclipticY, eclipticX)));
  let latitudeDegrees = radiansToDegrees(Math.atan2(eclipticZ, Math.hypot(eclipticX, eclipticY)));

  const sun = sunPosition(date);
  const sunLongitudeDegrees = sun.ecliptic.longitudeDegrees;
  const solarMeanAnomalyDegrees = normalizeDegrees(357.529 + 0.98560028 * days);
  const moonMeanLongitudeDegrees = normalizeDegrees(
    ascendingNodeDegrees + argumentPerigeeDegrees + meanAnomalyDegrees,
  );
  const elongationDegrees = normalizeDegrees(moonMeanLongitudeDegrees - sunLongitudeDegrees);
  const argumentLatitudeDegrees = normalizeDegrees(moonMeanLongitudeDegrees - ascendingNodeDegrees);

  const sine = (degrees: number): number => Math.sin(degreesToRadians(degrees));
  const cosine = (degrees: number): number => Math.cos(degreesToRadians(degrees));

  longitudeDegrees += -1.274 * sine(meanAnomalyDegrees - 2 * elongationDegrees)
    + 0.658 * sine(2 * elongationDegrees)
    - 0.186 * sine(solarMeanAnomalyDegrees)
    - 0.059 * sine(2 * meanAnomalyDegrees - 2 * elongationDegrees)
    - 0.057 * sine(meanAnomalyDegrees - 2 * elongationDegrees + solarMeanAnomalyDegrees)
    + 0.053 * sine(meanAnomalyDegrees + 2 * elongationDegrees)
    + 0.046 * sine(2 * elongationDegrees - solarMeanAnomalyDegrees)
    + 0.041 * sine(meanAnomalyDegrees - solarMeanAnomalyDegrees)
    - 0.035 * sine(elongationDegrees)
    - 0.031 * sine(meanAnomalyDegrees + solarMeanAnomalyDegrees)
    - 0.015 * sine(2 * argumentLatitudeDegrees - 2 * elongationDegrees)
    + 0.011 * sine(meanAnomalyDegrees - 4 * elongationDegrees);

  latitudeDegrees += -0.173 * sine(argumentLatitudeDegrees - 2 * elongationDegrees)
    - 0.055 * sine(meanAnomalyDegrees - argumentLatitudeDegrees - 2 * elongationDegrees)
    - 0.046 * sine(meanAnomalyDegrees + argumentLatitudeDegrees - 2 * elongationDegrees)
    + 0.033 * sine(argumentLatitudeDegrees + 2 * elongationDegrees)
    + 0.017 * sine(2 * meanAnomalyDegrees + argumentLatitudeDegrees);

  // Dominant periodic terms in the Earth–Moon distance. This substantially
  // improves distance, angular size, parallax, and phase geometry while
  // retaining the compact visual/planning model.
  const distanceKm = 385_001
    - 20_905 * cosine(meanAnomalyDegrees)
    - 3_699 * cosine(2 * elongationDegrees - meanAnomalyDegrees)
    - 2_956 * cosine(2 * elongationDegrees)
    - 570 * cosine(2 * meanAnomalyDegrees);

  const ecliptic = {
    longitudeDegrees: normalizeDegrees(longitudeDegrees),
    latitudeDegrees,
  };
  const equatorial = eclipticToEquatorial(
    ecliptic,
    meanObliquityDegrees(time.julianCenturyTt),
  );

  const moonLongitude = degreesToRadians(ecliptic.longitudeDegrees);
  const moonLatitude = degreesToRadians(ecliptic.latitudeDegrees);
  const sunLongitude = degreesToRadians(sunLongitudeDegrees);
  const elongation = Math.acos(clamp(
    Math.cos(moonLatitude) * Math.cos(moonLongitude - sunLongitude),
    -1,
    1,
  ));
  const distanceAu = distanceKm / ASTRONOMICAL_UNIT_KM;
  const phaseAngle = Math.atan2(
    sun.distanceAu * Math.sin(elongation),
    distanceAu - sun.distanceAu * Math.cos(elongation),
  );
  const illuminatedFraction = (1 + Math.cos(phaseAngle)) / 2;
  const angularDiameterArcseconds = 2
    * Math.asin(clamp(MOON_MEAN_RADIUS_KM / distanceKm, -1, 1))
    * ARCSECONDS_PER_RADIAN;

  return {
    body: "moon",
    date: new Date(date.getTime()),
    equatorial,
    ecliptic,
    distanceAu,
    phaseAngleDegrees: radiansToDegrees(phaseAngle),
    illuminatedFraction,
    angularDiameterArcseconds,
    model: "compact corrected lunar series",
    validRange: [1900, 2100],
  };
}

export function lunarHorizontalParallaxDegrees(distanceAu: number): number {
  const distanceKm = distanceAu * ASTRONOMICAL_UNIT_KM;
  return radiansToDegrees(Math.asin(clamp(EARTH_EQUATORIAL_RADIUS_KM / distanceKm, -1, 1)));
}
