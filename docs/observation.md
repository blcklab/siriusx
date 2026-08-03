# Observation planning

Import from `@blcklab/siriusx/observation`.

## Stellar rise, transit, and set

```ts
const events = calculateRiseSetTransit({
  star,
  observer,
  date: new Date("2026-08-01T12:00:00Z"),
  horizonDegrees: -0.5667,
  samples: 288,
  observation: { accuracy: "visual" },
});
```

The calculation covers the UTC day beginning at `00:00:00Z` for the supplied date.

Defaults:

- `horizonDegrees: -0.5667`
- `samples: 288`, with a minimum of 48
- `observation: { accuracy: "visual" }`
- Refraction is disabled inside the altitude solver; the horizon threshold represents the event definition.

The result contains optional rise and set, upper transit, maximum altitude, and circumpolar/never-rises flags. Missing rise or set is expected for polar and grazing cases.

## Visibility windows

```ts
const windows = calculateVisibilityWindows({
  star,
  observer,
  start: new Date("2026-08-01T00:00:00Z"),
  end: new Date("2026-08-02T00:00:00Z"),
  minimumAltitudeDegrees: 25,
  stepMinutes: 10,
  observation: { accuracy: "visual" },
});
```

Defaults:

- Minimum altitude: `20°`
- Sampling step: `10 minutes`, minimum one minute

Threshold crossings are refined with binary search. Each returned window includes start, end, and maximum sampled altitude. The end date must be later than the start date.

## Angular geometry

```ts
const separation = angularSeparationDegrees(a, b);
const angle = positionAngleDegrees(a, b);
```

- Angular separation is the great-circle distance in degrees.
- Position angle is normalized to `[0, 360)` and measured from north through east at the first coordinate.

## Airmass

```ts
const airmass = airmassFromAltitude(altitudeDegrees);
```

The function uses a horizon-friendly approximation. It returns `Infinity` at or below `-5°`, approaches `1` at the zenith, and should be treated as a planning metric rather than a full atmospheric extinction model.

## RA and declination formatting

```ts
formatRightAscension(101.28715533); // 06h 45m ...
formatDeclination(-16.71611586);

parseRightAscension("06:45:08.9");
parseDeclination("-16 42 58");
```

Parsers accept colon-separated or unit-marked sexagesimal input. Right ascension is interpreted as hours and normalized to degrees. Declination is range-checked.

## Twilight

Solar twilight is part of `@blcklab/siriusx/solar-system`:

```ts
const twilight = calculateTwilight(observer, date);
```

It returns sunrise/sunset plus civil (`-6°`), nautical (`-12°`), and astronomical (`-18°`) dawn and dusk where those crossings occur.

## Planning caveats

- Daily calculations use UTC-day boundaries, not the observer's civil timezone.
- Local terrain and buildings are not modeled.
- Weather and extinction are not modeled.
- Refraction varies with actual atmospheric conditions.
- For critical pointing or timing, validate against an authoritative ephemeris and current EOP data.
