import type { EclipticCoordinate, EquatorialCoordinate } from "../types.js";
import { degreesToRadians, normalizeDegrees, radiansToDegrees } from "../core/angles.js";
import { eclipticToEquatorial } from "../core/coordinates.js";
import { precessIcrsToMeanOfDate } from "../core/precession.js";
import { createTimeScales } from "../core/time-scales.js";
import type { EphemerisPosition, PlanetName } from "./types.js";

interface Elements { readonly a: readonly [number, number]; readonly e: readonly [number, number]; readonly i: readonly [number, number]; readonly l: readonly [number, number]; readonly peri: readonly [number, number]; readonly node: readonly [number, number]; }

/** JPL approximate Keplerian elements, valid 1800–2050. */
const ELEMENTS: Readonly<Record<PlanetName | "earth", Elements>> = {
  mercury: { a:[0.38709927,0.00000037], e:[0.20563593,0.00001906], i:[7.00497902,-0.00594749], l:[252.25032350,149472.67411175], peri:[77.45779628,0.16047689], node:[48.33076593,-0.12534081] },
  venus: { a:[0.72333566,0.00000390], e:[0.00677672,-0.00004107], i:[3.39467605,-0.00078890], l:[181.97909950,58517.81538729], peri:[131.60246718,0.00268329], node:[76.67984255,-0.27769418] },
  earth: { a:[1.00000261,0.00000562], e:[0.01671123,-0.00004392], i:[-0.00001531,-0.01294668], l:[100.46457166,35999.37244981], peri:[102.93768193,0.32327364], node:[0,0] },
  mars: { a:[1.52371034,0.00001847], e:[0.09339410,0.00007882], i:[1.84969142,-0.00813131], l:[-4.55343205,19140.30268499], peri:[-23.94362959,0.44441088], node:[49.55953891,-0.29257343] },
  jupiter: { a:[5.20288700,-0.00011607], e:[0.04838624,-0.00013253], i:[1.30439695,-0.00183714], l:[34.39644051,3034.74612775], peri:[14.72847983,0.21252668], node:[100.47390909,0.20469106] },
  saturn: { a:[9.53667594,-0.00125060], e:[0.05386179,-0.00050991], i:[2.48599187,0.00193609], l:[49.95424423,1222.49362201], peri:[92.59887831,-0.41897216], node:[113.66242448,-0.28867794] },
  uranus: { a:[19.18916464,-0.00196176], e:[0.04725744,-0.00004397], i:[0.77263783,-0.00242939], l:[313.23810451,428.48202785], peri:[170.95427630,0.40805281], node:[74.01692503,0.04240589] },
  neptune: { a:[30.06992276,0.00026291], e:[0.00859048,0.00005105], i:[1.77004347,0.00035372], l:[-55.12002969,218.45945325], peri:[44.96476227,-0.32241464], node:[131.78422574,-0.00508664] },
};

interface Vector { readonly x: number; readonly y: number; readonly z: number; }

function value(pair: readonly [number, number], t: number): number { return pair[0] + pair[1] * t; }

function solveEccentricAnomaly(meanAnomalyRadians: number, eccentricity: number): number {
  let eccentricAnomaly = meanAnomalyRadians + eccentricity * Math.sin(meanAnomalyRadians);
  for (let index = 0; index < 12; index += 1) {
    const delta = (eccentricAnomaly - eccentricity * Math.sin(eccentricAnomaly) - meanAnomalyRadians) / (1 - eccentricity * Math.cos(eccentricAnomaly));
    eccentricAnomaly -= delta;
    if (Math.abs(delta) < 1e-12) break;
  }
  return eccentricAnomaly;
}

function heliocentric(body: PlanetName | "earth", t: number): Vector {
  const source = ELEMENTS[body];
  const a = value(source.a,t); const e = value(source.e,t); const inclination = degreesToRadians(value(source.i,t));
  const longitude = value(source.l,t); const perihelion = value(source.peri,t); const node = degreesToRadians(value(source.node,t));
  const argumentPerihelion = degreesToRadians(perihelion - value(source.node,t));
  const meanAnomaly = degreesToRadians(((longitude - perihelion + 180) % 360 + 360) % 360 - 180);
  const eccentricAnomaly = solveEccentricAnomaly(meanAnomaly,e);
  const xPrime = a * (Math.cos(eccentricAnomaly) - e);
  const yPrime = a * Math.sqrt(1 - e * e) * Math.sin(eccentricAnomaly);
  const cosW=Math.cos(argumentPerihelion), sinW=Math.sin(argumentPerihelion), cosO=Math.cos(node), sinO=Math.sin(node), cosI=Math.cos(inclination), sinI=Math.sin(inclination);
  return {
    x:(cosW*cosO-sinW*sinO*cosI)*xPrime+(-sinW*cosO-cosW*sinO*cosI)*yPrime,
    y:(cosW*sinO+sinW*cosO*cosI)*xPrime+(-sinW*sinO+cosW*cosO*cosI)*yPrime,
    z:sinW*sinI*xPrime+cosW*sinI*yPrime,
  };
}

function vectorToEcliptic(vector: Vector): EclipticCoordinate {
  return { longitudeDegrees: normalizeDegrees(radiansToDegrees(Math.atan2(vector.y,vector.x))), latitudeDegrees: radiansToDegrees(Math.atan2(vector.z,Math.hypot(vector.x,vector.y))) };
}

const DIAMETER_AT_ONE_AU: Readonly<Record<PlanetName,number>>={mercury:6.74,venus:16.92,mars:9.36,jupiter:196.94,saturn:165.6,uranus:65.8,neptune:62.2};

export function planetPosition(body: PlanetName, date: Date): EphemerisPosition {
  const time=createTimeScales(date); const t=(time.julianDateTt-2451545)/36525;
  const planet=heliocentric(body,t); const earth=heliocentric("earth",t);
  const geocentric={x:planet.x-earth.x,y:planet.y-earth.y,z:planet.z-earth.z};
  const distance=Math.hypot(geocentric.x,geocentric.y,geocentric.z); const heliocentricDistance=Math.hypot(planet.x,planet.y,planet.z); const earthDistance=Math.hypot(earth.x,earth.y,earth.z);
  const ecliptic=vectorToEcliptic(geocentric);
  const j2000Equatorial: EquatorialCoordinate=eclipticToEquatorial(ecliptic,23.43928);
  const equatorial=precessIcrsToMeanOfDate(j2000Equatorial,date,time.ttMinusUtcSeconds);
  const cosinePhase=(heliocentricDistance**2+distance**2-earthDistance**2)/(2*heliocentricDistance*distance);
  const phaseAngleDegrees=radiansToDegrees(Math.acos(Math.max(-1,Math.min(1,cosinePhase))));
  return { body,date:new Date(date.getTime()),equatorial,ecliptic,distanceAu:distance,heliocentricDistanceAu:heliocentricDistance,phaseAngleDegrees,illuminatedFraction:(1+Math.cos(degreesToRadians(phaseAngleDegrees)))/2,angularDiameterArcseconds:DIAMETER_AT_ONE_AU[body]/distance,model:"JPL approximate Keplerian elements",validRange:[1800,2050] };
}

export function earthHeliocentricVector(date: Date): readonly [number,number,number] {
  const time=createTimeScales(date); const vector=heliocentric("earth",(time.julianDateTt-2451545)/36525); return [vector.x,vector.y,vector.z];
}
