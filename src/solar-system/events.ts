import type { Observer } from "../types.js";
import { observeSolarSystemBody, solarSystemPosition } from "./observe.js";
import type {
  BodyLimb,
  EventRefraction,
  SolarSystemBodyName,
  SolarSystemEvents,
  SolarSystemObservationOptions,
} from "./types.js";

export interface TwilightEvents {
  readonly date: Date;
  readonly sunrise?: Date;
  readonly sunset?: Date;
  readonly civilDawn?: Date;
  readonly civilDusk?: Date;
  readonly nauticalDawn?: Date;
  readonly nauticalDusk?: Date;
  readonly astronomicalDawn?: Date;
  readonly astronomicalDusk?: Date;
}

const DAY_MILLISECONDS = 86_400_000;
const STANDARD_HORIZON_REFRACTION_DEGREES = 34 / 60;

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function geometricAltitude(
  body: SolarSystemBodyName,
  observer: Observer,
  date: Date,
  observation: SolarSystemObservationOptions,
): number {
  return observeSolarSystemBody(body, observer, date, {
    ...observation,
    applyRefraction: false,
  }).geometricAltitudeDegrees;
}

function angularSemidiameterDegrees(body: SolarSystemBodyName, date: Date): number {
  const diameter = solarSystemPosition(body, date).angularDiameterArcseconds ?? 0;
  return diameter / 7_200;
}

function effectiveHorizon(
  body: SolarSystemBodyName,
  date: Date,
  baseHorizonDegrees: number,
  limb: BodyLimb,
  refraction: EventRefraction,
): number {
  const refractionOffset = refraction === "standard"
    ? STANDARD_HORIZON_REFRACTION_DEGREES
    : 0;
  const limbOffset = limb === "upper" ? angularSemidiameterDegrees(body, date) : 0;
  return baseHorizonDegrees - refractionOffset - limbOffset;
}

function refineCrossing(input: {
  readonly body: SolarSystemBodyName;
  readonly observer: Observer;
  readonly left: Date;
  readonly right: Date;
  readonly baseHorizonDegrees: number;
  readonly limb: BodyLimb;
  readonly refraction: EventRefraction;
  readonly observation: SolarSystemObservationOptions;
}): Date {
  let low = input.left.getTime();
  let high = input.right.getTime();
  const difference = (time: number): number => {
    const date = new Date(time);
    return geometricAltitude(input.body, input.observer, date, input.observation)
      - effectiveHorizon(
        input.body,
        date,
        input.baseHorizonDegrees,
        input.limb,
        input.refraction,
      );
  };
  let lowValue = difference(low);
  for (let iteration = 0; iteration < 34; iteration += 1) {
    const middle = (low + high) / 2;
    const middleValue = difference(middle);
    if ((lowValue <= 0 && middleValue >= 0) || (lowValue >= 0 && middleValue <= 0)) {
      high = middle;
    } else {
      low = middle;
      lowValue = middleValue;
    }
  }
  return new Date((low + high) / 2);
}


function refineMaximumAltitude(
  body: SolarSystemBodyName,
  observer: Observer,
  left: Date,
  right: Date,
  observation: SolarSystemObservationOptions,
): { readonly date: Date; readonly altitude: number } {
  let low = left.getTime();
  let high = right.getTime();
  for (let iteration = 0; iteration < 36; iteration += 1) {
    const first = low + (high - low) / 3;
    const second = high - (high - low) / 3;
    const firstAltitude = geometricAltitude(body, observer, new Date(first), observation);
    const secondAltitude = geometricAltitude(body, observer, new Date(second), observation);
    if (firstAltitude < secondAltitude) low = first;
    else high = second;
  }
  const time = (low + high) / 2;
  const date = new Date(time);
  return { date, altitude: geometricAltitude(body, observer, date, observation) };
}

/**
 * Calculate rise, upper transit, and set for the Sun, Moon, or a planet.
 *
 * Events are based on topocentric geometric altitude. Standard refraction is
 * represented as a documented 34-arcminute horizon displacement. Callers can
 * request either center crossings or upper-limb contact.
 */
export function calculateSolarSystemEvents(input: {
  readonly body: SolarSystemBodyName;
  readonly observer: Observer;
  readonly date: Date;
  readonly limb?: BodyLimb;
  readonly refraction?: EventRefraction;
  readonly horizonDegrees?: number;
  readonly samples?: number;
  readonly observation?: SolarSystemObservationOptions;
}): SolarSystemEvents {
  const date = startOfUtcDay(input.date);
  const limb = input.limb ?? "center";
  const refraction = input.refraction ?? "standard";
  const baseHorizonDegrees = input.horizonDegrees ?? 0;
  const samples = Math.max(96, Math.floor(input.samples ?? 288));
  const observation = input.observation ?? {};

  const points: { readonly date: Date; readonly value: number; readonly altitude: number }[] = [];
  for (let index = 0; index <= samples; index += 1) {
    const sampleDate = new Date(date.getTime() + DAY_MILLISECONDS * index / samples);
    const altitude = geometricAltitude(input.body, input.observer, sampleDate, observation);
    const threshold = effectiveHorizon(
      input.body,
      sampleDate,
      baseHorizonDegrees,
      limb,
      refraction,
    );
    points.push({ date: sampleDate, altitude, value: altitude - threshold });
  }

  let rise: Date | undefined;
  let set: Date | undefined;
  let maximum = points[0] ?? { date, value: -180, altitude: -90 };
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    if (previous === undefined || current === undefined) continue;
    if (current.altitude > maximum.altitude) maximum = current;
    if (rise === undefined && previous.value < 0 && current.value >= 0) {
      rise = refineCrossing({
        body: input.body,
        observer: input.observer,
        left: previous.date,
        right: current.date,
        baseHorizonDegrees,
        limb,
        refraction,
        observation,
      });
    }
    if (set === undefined && previous.value >= 0 && current.value < 0) {
      set = refineCrossing({
        body: input.body,
        observer: input.observer,
        left: previous.date,
        right: current.date,
        baseHorizonDegrees,
        limb,
        refraction,
        observation,
      });
    }
  }

  const maximumIndex = points.findIndex((point) => point === maximum);
  const maximumLeft = points[Math.max(0, maximumIndex - 1)]?.date ?? maximum.date;
  const maximumRight = points[Math.min(points.length - 1, maximumIndex + 1)]?.date ?? maximum.date;
  const refinedMaximum = refineMaximumAltitude(
    input.body,
    input.observer,
    maximumLeft,
    maximumRight,
    observation,
  );
  const alwaysAboveHorizon = points.every((point) => point.value >= 0);
  const alwaysBelowHorizon = points.every((point) => point.value < 0);
  const eventHorizon = effectiveHorizon(
    input.body,
    refinedMaximum.date,
    baseHorizonDegrees,
    limb,
    refraction,
  );

  return {
    body: input.body,
    date,
    limb,
    refraction,
    effectiveHorizonDegrees: eventHorizon,
    ...(rise === undefined ? {} : { rise }),
    transit: refinedMaximum.date,
    ...(set === undefined ? {} : { set }),
    maximumAltitudeDegrees: refinedMaximum.altitude,
    alwaysAboveHorizon,
    alwaysBelowHorizon,
  };
}

function thresholdCrossings(
  observer: Observer,
  date: Date,
  thresholdDegrees: number,
): readonly [Date | undefined, Date | undefined] {
  const events = calculateSolarSystemEvents({
    body: "sun",
    observer,
    date,
    horizonDegrees: thresholdDegrees,
    limb: "center",
    refraction: "none",
  });
  return [events.rise, events.set];
}

export function calculateTwilight(observer: Observer, date: Date): TwilightEvents {
  const solarEvents = calculateSolarSystemEvents({
    body: "sun",
    observer,
    date,
    limb: "upper",
    refraction: "standard",
  });
  const [civilDawn, civilDusk] = thresholdCrossings(observer, date, -6);
  const [nauticalDawn, nauticalDusk] = thresholdCrossings(observer, date, -12);
  const [astronomicalDawn, astronomicalDusk] = thresholdCrossings(observer, date, -18);
  return {
    date: startOfUtcDay(date),
    ...(solarEvents.rise === undefined ? {} : { sunrise: solarEvents.rise }),
    ...(solarEvents.set === undefined ? {} : { sunset: solarEvents.set }),
    ...(civilDawn === undefined ? {} : { civilDawn }),
    ...(civilDusk === undefined ? {} : { civilDusk }),
    ...(nauticalDawn === undefined ? {} : { nauticalDawn }),
    ...(nauticalDusk === undefined ? {} : { nauticalDusk }),
    ...(astronomicalDawn === undefined ? {} : { astronomicalDawn }),
    ...(astronomicalDusk === undefined ? {} : { astronomicalDusk }),
  };
}
