import type {
  AccuracyMode,
  CatalogStar,
  ObservationOptions,
  ObservedStar,
  Observer,
} from "../types.js";
import { applyAnnualAberration, applySolarDeflection, applyTopocentricParallax } from "./apparent.js";
import { colorIndexBvToCss } from "./color.js";
import { applyNutation } from "./nutation.js";
import { applyPolarMotion, observerGeocentricVectorAu, validateObserver } from "./geodesy.js";
import { equatorialToHorizontal } from "./horizontal.js";
import { precessIcrsToMeanOfDate } from "./precession.js";
import { distanceParsecsFromParallax, propagateProperMotion } from "./proper-motion.js";
import { atmosphericRefractionDegrees } from "./refraction.js";
import { greenwichMeanSiderealTime } from "./time.js";
import { createTimeScales } from "./time-scales.js";

interface ResolvedCorrections {
  readonly accuracy: AccuracyMode;
  readonly properMotion: boolean;
  readonly precession: boolean;
  readonly nutation: boolean;
  readonly annualAberration: boolean;
  readonly solarDeflection: boolean;
  readonly topocentricParallax: boolean;
  readonly polarMotion: boolean;
  readonly refraction: boolean;
}

function resolveCorrections(options: ObservationOptions): ResolvedCorrections {
  const accuracy = options.accuracy ?? "visual";
  const defaults = {
    fast: { properMotion: true, precession: true, nutation: false, annualAberration: false, solarDeflection: false, topocentricParallax: false, polarMotion: false, refraction: false },
    visual: { properMotion: true, precession: true, nutation: true, annualAberration: true, solarDeflection: false, topocentricParallax: true, polarMotion: false, refraction: true },
    observational: { properMotion: true, precession: true, nutation: true, annualAberration: true, solarDeflection: true, topocentricParallax: true, polarMotion: true, refraction: true },
    precision: { properMotion: true, precession: true, nutation: true, annualAberration: true, solarDeflection: true, topocentricParallax: true, polarMotion: true, refraction: true },
  }[accuracy];
  return {
    accuracy,
    properMotion: options.applyProperMotion ?? defaults.properMotion,
    precession: options.applyPrecession ?? defaults.precession,
    nutation: options.applyNutation ?? defaults.nutation,
    annualAberration: options.applyAnnualAberration ?? defaults.annualAberration,
    solarDeflection: options.applySolarDeflection ?? defaults.solarDeflection,
    topocentricParallax: options.applyTopocentricParallax ?? defaults.topocentricParallax,
    polarMotion: options.applyPolarMotion ?? defaults.polarMotion,
    refraction: options.applyRefraction ?? defaults.refraction,
  };
}

export function observeStar(star: CatalogStar, observer: Observer, options: ObservationOptions): ObservedStar {
  validateObserver(observer);
  if (!Number.isFinite(star.rightAscensionDegrees) || !Number.isFinite(star.declinationDegrees)) {
    throw new RangeError(`Catalog star ${star.id} has invalid coordinates.`);
  }
  const corrections = resolveCorrections(options);
  const earthOrientation = {
    ...(options.earthOrientation ?? {}),
    ...((options.earthOrientation?.dut1Seconds === undefined && options.dut1Seconds !== undefined)
      ? { dut1Seconds: options.dut1Seconds }
      : {}),
  };
  const time = createTimeScales(options.date, earthOrientation, {
    ...(options.ttMinusUtcSeconds === undefined ? {} : { ttMinusUtcSeconds: options.ttMinusUtcSeconds }),
  });
  const adjustedObserver = corrections.polarMotion ? applyPolarMotion(observer, earthOrientation) : observer;
  const localSiderealTimeDegrees = (greenwichMeanSiderealTime(time.julianDateUt1, time.julianDateTt)
    + adjustedObserver.longitudeDegrees + 360) % 360;
  const icrs = { rightAscensionDegrees: star.rightAscensionDegrees, declinationDegrees: star.declinationDegrees };
  const propagated = corrections.properMotion ? propagateProperMotion(star, options.date) : icrs;
  const meanOfDate = corrections.precession
    ? precessIcrsToMeanOfDate(propagated, options.date, time.ttMinusUtcSeconds)
    : propagated;
  let apparent = corrections.nutation ? applyNutation(meanOfDate, time.julianCenturyTt) : meanOfDate;
  if (corrections.annualAberration) apparent = applyAnnualAberration(apparent, time.julianCenturyTt);
  if (corrections.solarDeflection) apparent = applySolarDeflection(apparent, time.julianCenturyTt);
  const topocentric = corrections.topocentricParallax
    ? applyTopocentricParallax(apparent, star, observerGeocentricVectorAu(adjustedObserver, localSiderealTimeDegrees))
    : apparent;
  const horizontal = equatorialToHorizontal(topocentric, adjustedObserver, localSiderealTimeDegrees);
  const refraction = corrections.refraction
    ? atmosphericRefractionDegrees(horizontal.altitudeDegrees, options.atmosphere)
    : 0;
  const altitudeDegrees = Math.min(90, horizontal.altitudeDegrees + refraction);
  const distanceParsecs = distanceParsecsFromParallax(star.parallaxMas);
  const applied: string[] = [];
  if (corrections.properMotion) applied.push("proper-motion");
  if (corrections.precession) applied.push("precession");
  if (corrections.nutation) applied.push("nutation-truncated");
  if (corrections.annualAberration) applied.push("annual-aberration-approximate");
  if (corrections.solarDeflection) applied.push("solar-deflection-approximate");
  if (corrections.topocentricParallax) applied.push("topocentric-parallax");
  if (corrections.polarMotion) applied.push("polar-motion");
  if (corrections.refraction) applied.push("atmospheric-refraction");

  return {
    source: star,
    accuracy: corrections.accuracy,
    time,
    stages: { icrs, propagated, meanOfDate, apparent, topocentric },
    propagatedCoordinate: propagated,
    equatorialOfDate: meanOfDate,
    localSiderealTimeDegrees,
    hourAngleDegrees: horizontal.hourAngleDegrees,
    geometricAltitudeDegrees: horizontal.altitudeDegrees,
    altitudeDegrees,
    azimuthDegrees: horizontal.azimuthDegrees,
    aboveHorizon: altitudeDegrees >= 0,
    ...(distanceParsecs === undefined ? {} : { distanceParsecs }),
    color: colorIndexBvToCss(star.colorIndexBv),
    correctionsApplied: applied,
  };
}

export function observeCatalog(
  catalog: readonly CatalogStar[],
  observer: Observer,
  options: ObservationOptions & { readonly magnitudeLimit?: number; readonly horizonLimitDegrees?: number },
): readonly ObservedStar[] {
  const magnitudeLimit = options.magnitudeLimit ?? Number.POSITIVE_INFINITY;
  const horizonLimit = options.horizonLimitDegrees ?? -90;
  return catalog
    .filter((star) => Number.isFinite(star.magnitude) && star.magnitude <= magnitudeLimit)
    .map((star) => observeStar(star, observer, options))
    .filter((star) => star.altitudeDegrees >= horizonLimit)
    .sort((left, right) => left.source.magnitude - right.source.magnitude);
}
