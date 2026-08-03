import { normalizeDegrees, radiansToDegrees } from "../core/angles.js";
import { eclipticToEquatorial } from "../core/coordinates.js";
import { precessIcrsToMeanOfDate } from "../core/precession.js";
import { createTimeScales } from "../core/time-scales.js";
import { earthHeliocentricVector } from "./planets.js";
import type { EphemerisPosition } from "./types.js";

export function sunPosition(date: Date): EphemerisPosition {
  const earth=earthHeliocentricVector(date); const vector={x:-earth[0],y:-earth[1],z:-earth[2]};
  const distance=Math.hypot(vector.x,vector.y,vector.z);
  const ecliptic={longitudeDegrees:normalizeDegrees(radiansToDegrees(Math.atan2(vector.y,vector.x))),latitudeDegrees:radiansToDegrees(Math.atan2(vector.z,Math.hypot(vector.x,vector.y)))};
  const time=createTimeScales(date); const equatorial=precessIcrsToMeanOfDate(eclipticToEquatorial(ecliptic,23.43928),date,time.ttMinusUtcSeconds);
  return {body:"sun",date:new Date(date.getTime()),equatorial,ecliptic,distanceAu:distance,angularDiameterArcseconds:1919.26/distance,illuminatedFraction:1,phaseAngleDegrees:0,model:"JPL approximate Earth orbit",validRange:[1800,2050]};
}
