import type { Observer } from "../types.js";
import { clamp, radiansToDegrees } from "../core/angles.js";
import { applyPolarMotion, observerGeocentricVectorAu } from "../core/geodesy.js";
import { equatorialToHorizontal } from "../core/horizontal.js";
import { atmosphericRefractionDegrees } from "../core/refraction.js";
import { greenwichMeanSiderealTime } from "../core/time.js";
import { createTimeScales } from "../core/time-scales.js";
import { equatorialToVector, vectorToEquatorial, type Vector3 } from "../core/vectors.js";
import type {
  EphemerisPosition,
  ObservedSolarSystemBody,
  SolarSystemBodyName,
  SolarSystemObservationOptions,
} from "./types.js";
import { moonPosition } from "./moon.js";
import { planetPosition } from "./planets.js";
import { sunPosition } from "./sun.js";

const EARTH_EQUATORIAL_RADIUS_AU = 6_378_137 / 149_597_870_700;

export function solarSystemPosition(body: SolarSystemBodyName, date: Date): EphemerisPosition {
  if (body === "sun") return sunPosition(date);
  if (body === "moon") return moonPosition(date);
  return planetPosition(body, date);
}

function scale(vector: Vector3, magnitude: number): Vector3 {
  return [vector[0] * magnitude, vector[1] * magnitude, vector[2] * magnitude];
}

function subtract(left: Vector3, right: Vector3): Vector3 {
  return [left[0] - right[0], left[1] - right[1], left[2] - right[2]];
}

/**
 * Observe a finite-distance Solar System body from a terrestrial site.
 *
 * Topocentric parallax is performed as a full 3D vector subtraction rather
 * than an altitude-only correction. This is especially important for the
 * Moon, whose horizontal parallax can approach one degree.
 */
export function observeSolarSystemBody(
  body: SolarSystemBodyName,
  observer: Observer,
  date: Date,
  options: SolarSystemObservationOptions = {},
): ObservedSolarSystemBody {
  const position = solarSystemPosition(body, date);
  const earthOrientation = {
    ...(options.earthOrientation ?? {}),
    ...(options.dut1Seconds === undefined
      ? {}
      : { dut1Seconds: options.dut1Seconds }),
  };
  const time = createTimeScales(date, {
    dut1Seconds: earthOrientation.dut1Seconds ?? 0,
  });
  const adjustedObserver = options.applyPolarMotion === false
    ? observer
    : applyPolarMotion(observer, earthOrientation);
  const localSiderealTimeDegrees = (
    greenwichMeanSiderealTime(time.julianDateUt1, time.julianDateTt)
    + adjustedObserver.longitudeDegrees
    + 360
  ) % 360;

  const geocentricEquatorial = position.equatorial;
  const geocentricVector = scale(
    equatorialToVector(geocentricEquatorial),
    position.distanceAu,
  );
  const useTopocentricParallax = options.applyTopocentricParallax ?? true;
  const observerVector = observerGeocentricVectorAu(
    adjustedObserver,
    localSiderealTimeDegrees,
  );
  const topocentricVector = useTopocentricParallax
    ? subtract(geocentricVector, observerVector)
    : geocentricVector;
  const topocentricDistanceAu = Math.hypot(...topocentricVector);
  const topocentricEquatorial = vectorToEquatorial(topocentricVector);
  const horizontal = equatorialToHorizontal(
    topocentricEquatorial,
    adjustedObserver,
    localSiderealTimeDegrees,
  );
  const applyRefraction = options.applyRefraction ?? true;
  const refraction = applyRefraction
    ? atmosphericRefractionDegrees(horizontal.altitudeDegrees, options.atmosphere)
    : 0;
  const altitudeDegrees = Math.min(90, horizontal.altitudeDegrees + refraction);
  const horizontalParallaxDegrees = radiansToDegrees(Math.asin(clamp(
    EARTH_EQUATORIAL_RADIUS_AU / position.distanceAu,
    -1,
    1,
  )));
  const correctionsApplied: string[] = [];
  if (useTopocentricParallax) correctionsApplied.push("topocentric-vector-parallax");
  if (options.applyPolarMotion !== false
    && ((earthOrientation.xPolarMotionArcseconds ?? 0) !== 0
      || (earthOrientation.yPolarMotionArcseconds ?? 0) !== 0)) {
    correctionsApplied.push("polar-motion");
  }
  if (applyRefraction && refraction !== 0) correctionsApplied.push("atmospheric-refraction");

  return {
    ...position,
    observer,
    geocentricEquatorial,
    topocentricEquatorial,
    topocentricDistanceAu,
    horizontalParallaxDegrees,
    localSiderealTimeDegrees,
    hourAngleDegrees: horizontal.hourAngleDegrees,
    geometricAltitudeDegrees: horizontal.altitudeDegrees,
    altitudeDegrees,
    azimuthDegrees: horizontal.azimuthDegrees,
    aboveHorizon: altitudeDegrees >= 0,
    correctionsApplied,
  };
}
