import type { CatalogStar, ObservationOptions, Observer, RiseSetTransitResult, VisibilityWindow } from "../types.js";
import { observeStar } from "../core/observe.js";

const DAY_MS = 86_400_000;

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function altitudeAt(star: CatalogStar, observer: Observer, date: Date, options: Omit<ObservationOptions, "date">): number {
  return observeStar(star, observer, { ...options, date, applyRefraction: false }).geometricAltitudeDegrees;
}

function refineCrossing(
  star: CatalogStar,
  observer: Observer,
  left: Date,
  right: Date,
  threshold: number,
  options: Omit<ObservationOptions, "date">,
): Date {
  let low = left.getTime();
  let high = right.getTime();
  let lowValue = altitudeAt(star, observer, new Date(low), options) - threshold;
  for (let iteration = 0; iteration < 32; iteration += 1) {
    const middle = (low + high) / 2;
    const middleValue = altitudeAt(star, observer, new Date(middle), options) - threshold;
    if ((lowValue <= 0 && middleValue >= 0) || (lowValue >= 0 && middleValue <= 0)) high = middle;
    else { low = middle; lowValue = middleValue; }
  }
  return new Date((low + high) / 2);
}

export function calculateRiseSetTransit(input: {
  readonly star: CatalogStar;
  readonly observer: Observer;
  readonly date: Date;
  readonly horizonDegrees?: number;
  readonly samples?: number;
  readonly observation?: Omit<ObservationOptions, "date">;
}): RiseSetTransitResult {
  const start = startOfUtcDay(input.date);
  const samples = Math.max(48, Math.floor(input.samples ?? 288));
  const horizon = input.horizonDegrees ?? -0.5667;
  const observation = input.observation ?? { accuracy: "visual" };
  const points: { date: Date; altitude: number }[] = [];
  for (let index = 0; index <= samples; index += 1) {
    const date = new Date(start.getTime() + DAY_MS * index / samples);
    points.push({ date, altitude: altitudeAt(input.star, input.observer, date, observation) });
  }
  let rise: Date | undefined;
  let set: Date | undefined;
  let maximum = points[0] ?? { date: start, altitude: -90 };
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    if (previous === undefined || current === undefined) continue;
    if (current.altitude > maximum.altitude) maximum = current;
    if (rise === undefined && previous.altitude < horizon && current.altitude >= horizon) {
      rise = refineCrossing(input.star, input.observer, previous.date, current.date, horizon, observation);
    }
    if (set === undefined && previous.altitude >= horizon && current.altitude < horizon) {
      set = refineCrossing(input.star, input.observer, previous.date, current.date, horizon, observation);
    }
  }
  const allAbove = points.every((point) => point.altitude >= horizon);
  const allBelow = points.every((point) => point.altitude < horizon);
  return {
    date: start,
    ...(rise === undefined ? {} : { rise }),
    transit: maximum.date,
    ...(set === undefined ? {} : { set }),
    maximumAltitudeDegrees: maximum.altitude,
    circumpolar: allAbove,
    neverRises: allBelow,
  };
}

export function calculateVisibilityWindows(input: {
  readonly star: CatalogStar;
  readonly observer: Observer;
  readonly start: Date;
  readonly end: Date;
  readonly minimumAltitudeDegrees?: number;
  readonly stepMinutes?: number;
  readonly observation?: Omit<ObservationOptions, "date">;
}): readonly VisibilityWindow[] {
  const startMs = input.start.getTime();
  const endMs = input.end.getTime();
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) throw new RangeError("Visibility interval must have valid increasing dates.");
  const threshold = input.minimumAltitudeDegrees ?? 20;
  const stepMs = Math.max(1, input.stepMinutes ?? 10) * 60_000;
  const observation = input.observation ?? { accuracy: "visual" };
  const windows: VisibilityWindow[] = [];
  let currentStart: Date | undefined;
  let maximum = -90;
  let previousDate = new Date(startMs);
  let previousAltitude = altitudeAt(input.star, input.observer, previousDate, observation);
  if (previousAltitude >= threshold) { currentStart = previousDate; maximum = previousAltitude; }
  for (let time = startMs + stepMs; time <= endMs + stepMs; time += stepMs) {
    const date = new Date(Math.min(time, endMs));
    const altitude = altitudeAt(input.star, input.observer, date, observation);
    if (currentStart === undefined && previousAltitude < threshold && altitude >= threshold) {
      currentStart = refineCrossing(input.star, input.observer, previousDate, date, threshold, observation);
      maximum = altitude;
    } else if (currentStart !== undefined) {
      maximum = Math.max(maximum, altitude);
      if (previousAltitude >= threshold && altitude < threshold) {
        const end = refineCrossing(input.star, input.observer, previousDate, date, threshold, observation);
        windows.push({ start: currentStart, end, maximumAltitudeDegrees: maximum });
        currentStart = undefined;
        maximum = -90;
      }
    }
    previousDate = date;
    previousAltitude = altitude;
    if (date.getTime() === endMs) break;
  }
  if (currentStart !== undefined) windows.push({ start: currentStart, end: new Date(endMs), maximumAltitudeDegrees: maximum });
  return windows;
}
