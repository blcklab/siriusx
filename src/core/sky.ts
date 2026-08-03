import type { CatalogStar, Observer, SkyEngine, SkyFrame, SkyOptions } from "../types.js";
import { observeCatalog } from "./observe.js";
import { greenwichMeanSiderealTime } from "./time.js";
import { createTimeScales } from "./time-scales.js";

function cloneDate(date: Date): Date {
  const copy = new Date(date.getTime());
  if (!Number.isFinite(copy.getTime())) throw new RangeError("SiriusX requires a valid Date.");
  return copy;
}

function cloneObserver(observer: Observer): Observer {
  return {
    latitudeDegrees: observer.latitudeDegrees,
    longitudeDegrees: observer.longitudeDegrees,
    ...(observer.elevationMeters === undefined ? {} : { elevationMeters: observer.elevationMeters }),
  };
}

export function createSky(options: SkyOptions): SkyEngine {
  let destroyed = false;
  let date = cloneDate(options.date ?? new Date());
  let observer = cloneObserver(options.observer);
  let catalog = [...options.catalog];
  let frame: SkyFrame;

  function calculate(): SkyFrame {
    if (destroyed) return frame;
    const earthOrientation = {
      ...(options.earthOrientation ?? {}),
      ...((options.earthOrientation?.dut1Seconds === undefined && options.dut1Seconds !== undefined)
        ? { dut1Seconds: options.dut1Seconds }
        : {}),
    };
    const time = createTimeScales(date, earthOrientation, {
      ...(options.ttMinusUtcSeconds === undefined ? {} : { ttMinusUtcSeconds: options.ttMinusUtcSeconds }),
    });
    frame = {
      date: cloneDate(date),
      observer: cloneObserver(observer),
      localSiderealTimeDegrees: (greenwichMeanSiderealTime(time.julianDateUt1, time.julianDateTt) + observer.longitudeDegrees + 360) % 360,
      time,
      stars: observeCatalog(catalog, observer, {
        date,
        ...(options.accuracy === undefined ? {} : { accuracy: options.accuracy }),
        ...(options.dut1Seconds === undefined ? {} : { dut1Seconds: options.dut1Seconds }),
        ...(options.ttMinusUtcSeconds === undefined ? {} : { ttMinusUtcSeconds: options.ttMinusUtcSeconds }),
        ...(options.earthOrientation === undefined ? {} : { earthOrientation: options.earthOrientation }),
        ...(options.applyProperMotion === undefined ? {} : { applyProperMotion: options.applyProperMotion }),
        ...(options.applyPrecession === undefined ? {} : { applyPrecession: options.applyPrecession }),
        ...(options.applyNutation === undefined ? {} : { applyNutation: options.applyNutation }),
        ...(options.applyAnnualAberration === undefined ? {} : { applyAnnualAberration: options.applyAnnualAberration }),
        ...(options.applySolarDeflection === undefined ? {} : { applySolarDeflection: options.applySolarDeflection }),
        ...(options.applyTopocentricParallax === undefined ? {} : { applyTopocentricParallax: options.applyTopocentricParallax }),
        ...(options.applyPolarMotion === undefined ? {} : { applyPolarMotion: options.applyPolarMotion }),
        ...(options.applyRefraction === undefined ? {} : { applyRefraction: options.applyRefraction }),
        ...(options.atmosphere === undefined ? {} : { atmosphere: options.atmosphere }),
        magnitudeLimit: options.magnitudeLimit ?? Number.POSITIVE_INFINITY,
        horizonLimitDegrees: options.horizonLimitDegrees ?? -90,
      }),
    };
    return frame;
  }

  const initialTime = createTimeScales(date);
  frame = { date: cloneDate(date), observer: cloneObserver(observer), localSiderealTimeDegrees: 0, time: initialTime, stars: [] };
  calculate();

  return {
    get destroyed(): boolean { return destroyed; },
    setDate(nextDate: Date): SkyFrame { if (!destroyed) date = cloneDate(nextDate); return calculate(); },
    setObserver(nextObserver: Observer): SkyFrame { if (!destroyed) observer = cloneObserver(nextObserver); return calculate(); },
    setCatalog(nextCatalog: readonly CatalogStar[]): SkyFrame { if (!destroyed) catalog = [...nextCatalog]; return calculate(); },
    getFrame(): SkyFrame { return frame; },
    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      catalog = [];
      frame = { ...frame, stars: [] };
    },
  };
}
