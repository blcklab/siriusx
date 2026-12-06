# Observation planning

Find when a star rises, reaches its highest point, or stays above an altitude you choose. The examples use `star` and `observer` from your catalog and location, as in [Getting started](getting-started.md).

## Rise, transit, and set

```ts
import { calculateRiseSetTransit } from "@blcklab/siriusx/observation";

const events = calculateRiseSetTransit({
  star,
  observer,
  date: new Date("2026-12-06T14:00:00Z"),
});

console.log(events.rise, events.transit, events.set);
```

Daily events start at midnight UTC on the date you give. Format the returned `Date` values in your preferred timezone. If a star stays above or below the threshold all day, check `circumpolar` or `neverRises`.

The solver compares geometric altitude to `horizonDegrees`, which defaults to `-0.5667°`. Set a higher threshold to account for an obstructed horizon. `samples` defaults to 288 with a minimum of 48. Increase it if a star only briefly crosses your threshold.

## Visibility windows

```ts
import { calculateVisibilityWindows } from "@blcklab/siriusx/observation";

const windows = calculateVisibilityWindows({
  star,
  observer,
  start: new Date("2026-12-06T14:00:00Z"),
  end: new Date("2026-12-06T22:00:00Z"),
  minimumAltitudeDegrees: 25,
});
```

Each window has a start, end, and maximum sampled altitude. The defaults are `20°` and a 10-minute step. You choose the time interval, so you can pass the bounds of your local night. For darkness, combine the windows with [twilight times](solar-system.md#twilight).

## Coordinate and planning helpers

- `angularSeparationDegrees()` measures great-circle distance. `positionAngleDegrees()` measures from north through east at the first coordinate.
- `airmassFromAltitude()` estimates the amount of atmosphere in the line of sight. It approaches `1` overhead and returns `Infinity` at or below `-5°`.
- `formatRightAscension()` and `formatDeclination()` turn degrees into sexagesimal text. `parseRightAscension("06:45:08.9")` interprets the input as hours and returns degrees. `parseDeclination("-16 42 58")` returns signed degrees.

These calculations assume a level horizon unless you supply a different threshold. Account for terrain, clouds, and local conditions when planning a session.
