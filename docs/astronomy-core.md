# Astronomy core

Coordinate conventions, stellar astrometry, time scales, Earth orientation, and the renderer-independent sky engine.

## Coordinate conventions

- Right ascension is expressed in decimal degrees and normally normalized to `[0, 360)`.
- Declination is expressed in decimal degrees in `[-90, 90]`.
- Terrestrial longitude is positive east of Greenwich. West longitudes are negative.
- Azimuth is measured eastward from true north: north `0°`, east `90°`, south `180°`, west `270°`.
- Altitude is `0°` at the astronomical horizon and `90°` at the zenith.
- Proper motion in right ascension is `μα cos(δ)` in milliarcseconds per Julian year.
- Radial velocity is kilometres per second, positive when the object is receding.
- Parallax is milliarcseconds.
- Distances in Solar System APIs are astronomical units unless a property states otherwise.

## Catalog coordinates and observed coordinates

A catalog record is not a final sky position. SiriusX can preserve these stages for stars:

1. `icrs` — source catalog coordinate.
2. `propagated` — coordinate moved from the catalog epoch using proper motion and, when available, distance and radial velocity.
3. `meanOfDate` — mean equatorial coordinate after precession.
4. `apparent` — compact nutation, aberration, and optional solar deflection.
5. `topocentric` — finite-distance correction for the terrestrial observer.
6. Horizontal output — altitude and azimuth, with optional atmospheric refraction.

Inspect `ObservedStar.stages` and `ObservedStar.correctionsApplied` rather than assuming a hidden correction pipeline.

## Geometric versus refracted altitude

- `geometricAltitudeDegrees` excludes atmospheric refraction.
- `altitudeDegrees` includes refraction when enabled.
- Stellar event calculations intentionally use geometric altitude and a documented threshold.
- Solar System event calculations model standard horizon refraction as a horizon displacement, so event definitions remain explicit.

## Geocentric versus topocentric Solar System output

`sunPosition()`, `moonPosition()`, and `planetPosition()` return geocentric ephemerides.

`observeSolarSystemBody()` additionally subtracts the observer's WGS84 geocentric vector from the finite-distance body vector. The result exposes both:

- `geocentricEquatorial`
- `topocentricEquatorial`

Topocentric correction is enabled by default and is especially important for the Moon.

## Accuracy profiles and overrides

An accuracy mode selects correction defaults, but every stellar correction can be overridden individually. For example:

```ts
const result = observeStar(star, observer, {
  date,
  accuracy: "visual",
  applyRefraction: false,
  applyAnnualAberration: false,
});
```

The explicit override wins over the profile default.

## Immutable results and ownership

SiriusX does not mutate caller-owned star records. `createSky()` copies the catalog array and observer/date inputs. Catalog helpers create immutable catalog records. Result arrays should be treated as read-only snapshots.

## SSR and environment boundaries

The root, core, catalog, observation, constellation, Solar System, SVG, and WebGL entries do not require a DOM. Canvas and framework adapters are isolated subpaths.

## Model scope

SiriusX is designed for visualization, education, catalog tooling, and general observation planning. Compact built-in models are not a substitute for a certified SOFA/JPL/IERS pipeline where a formal sub-arcsecond error budget is required.

Import the common API from the package root or the complete low-level API from `@blcklab/siriusx/core`.

## `observeStar()`

```ts
const observed = observeStar(star, observer, {
  date,
  accuracy: "visual",
});
```

The function validates the observer and star coordinates, resolves the selected correction profile, builds UTC/TAI/TT/UT1 time scales, propagates the catalog record, and returns an `ObservedStar`.

### Correction defaults

| Correction | `fast` | `visual` | `observational` | `precision` |
|---|:---:|:---:|:---:|:---:|
| Proper motion | ✓ | ✓ | ✓ | ✓ |
| Mean precession | ✓ | ✓ | ✓ | ✓ |
| Compact nutation |  | ✓ | ✓ | ✓ |
| Annual aberration |  | ✓ | ✓ | ✓ |
| Solar deflection |  |  | ✓ | ✓ |
| Topocentric stellar parallax |  | ✓ | ✓ | ✓ |
| Polar motion |  |  | ✓ | ✓ |
| Atmospheric refraction |  | ✓ | ✓ | ✓ |

Individual `apply...` options override these defaults.

### Important output properties

- `source`: original `CatalogStar`.
- `accuracy`: resolved mode.
- `time`: all generated time scales.
- `stages`: every astrometric coordinate stage.
- `localSiderealTimeDegrees` and `hourAngleDegrees`.
- `geometricAltitudeDegrees` and final `altitudeDegrees`.
- `azimuthDegrees` and `aboveHorizon`.
- `distanceParsecs` when positive parallax is available.
- `color`: CSS `rgb(...)` approximation from B−V.
- `correctionsApplied`: machine-readable correction labels.

## `observeCatalog()`

```ts
const visible = observeCatalog(catalog, observer, {
  date,
  accuracy: "fast",
  magnitudeLimit: 6,
  horizonLimitDegrees: 0,
});
```

Behavior:

- Excludes stars fainter than `magnitudeLimit`.
- Observes each remaining record.
- Excludes results below `horizonLimitDegrees`.
- Sorts brightest first by apparent magnitude.
- Defaults to no magnitude limit and a `-90°` horizon limit.

## `createSky()`

Use the stateful engine when the catalog, observer, or date changes repeatedly.

```ts
const sky = createSky({ catalog, observer, date, accuracy: "visual" });

sky.setDate(nextDate);
sky.setObserver(nextObserver);
sky.setCatalog(nextCatalog);
const frame = sky.getFrame();
sky.destroy();
```

`setDate()`, `setObserver()`, and `setCatalog()` recalculate and return a new frame. `destroy()` is idempotent, marks the engine as destroyed, and clears stars from the current frame. A destroyed engine does not restart.

## Proper motion and distance

`propagateProperMotion()` uses full linear space motion when positive parallax is available. It combines angular proper motion, distance, and optional radial velocity. Without usable parallax, it falls back to angular propagation.

```ts
const moved = propagateProperMotion(star, new Date("2050-01-01T00:00:00Z"));
const distancePc = distanceParsecsFromParallax(star.parallaxMas);
```

Binary acceleration and other non-linear motion are not modeled.

## Precession, nutation, aberration, and deflection

Low-level functions are available for applications that need explicit stages:

```ts
import {
  precessIcrsToMeanOfDate,
  applyNutation,
  applyAnnualAberration,
  applySolarDeflection,
} from "@blcklab/siriusx/core";
```

The precession matrix is IAU 2006. Nutation, aberration, and light deflection are compact approximations documented in [accuracy.md](accuracy-and-data.md).

## Horizontal coordinates

```ts
const horizontal = equatorialToHorizontal(
  coordinate,
  observer,
  localSiderealTimeDegrees,
);
```

The return value contains altitude, azimuth, and signed hour angle. Refraction is separate:

```ts
const correction = atmosphericRefractionDegrees(
  horizontal.altitudeDegrees,
  { pressureHpa: 1010, temperatureCelsius: 10 },
);
```

The Bennett approximation returns zero below `-1°`, at or above `90°`, or for invalid input.

## Coordinate and vector helpers

The core entry includes:

- Degree/radian/hour conversion and angle normalization.
- Equatorial ↔ ecliptic coordinates.
- Equatorial ↔ galactic coordinates.
- Mean obliquity.
- Equatorial unit vectors and 3×3 matrix multiplication.
- B−V to CSS color approximation.

See [api-reference.md](api-reference.md) for every signature.

Astronomical calculations distinguish civil time from atomic, terrestrial, and Earth-rotation time.

## `createTimeScales()`

```ts
import { createTimeScales } from "@blcklab/siriusx";

const time = createTimeScales(date, {
  dut1Seconds: 0.08,
});
```

The returned `TimeScales` contains:

- UTC date and Julian Date.
- TAI Julian Date.
- TT Julian Date.
- UT1 Julian Date.
- `TAI−UTC`, `TT−UTC`, and `DUT1` in seconds.
- Julian centuries of TT since J2000.0.

Defaults:

- `DUT1 = 0` when not supplied.
- `TT−UTC = TAI−UTC + 32.184 s`.
- `TAI−UTC` comes from the bundled leap-second table unless overridden.

For dates beyond the bundled table, pass an explicit override after official timekeeping changes.

## Leap seconds

```ts
import { LEAP_SECONDS, taiMinusUtc } from "@blcklab/siriusx/core";

const offset = taiMinusUtc(new Date());
```

`LEAP_SECONDS` contains effective UTC instants and offsets. Dates before 1972 use the package's simple pre-1972 fallback and should not be treated as a historical UTC reconstruction.

## Julian dates and sidereal time

```ts
import {
  julianDate,
  julianYear,
  earthRotationAngle,
  greenwichMeanSiderealTime,
  localMeanSiderealTime,
} from "@blcklab/siriusx/core";
```

- `earthRotationAngle()` accepts UT1 Julian Date.
- `greenwichMeanSiderealTime()` accepts UT1 and optionally TT Julian Date.
- `localMeanSiderealTime()` accepts a JavaScript date, east-positive longitude, optional DUT1, and optional TT−UTC.

All returned angles are degrees.

## Earth-orientation parameters

```ts
const eop = {
  dut1Seconds: 0.08,
  xPolarMotionArcseconds: 0.12,
  yPolarMotionArcseconds: 0.31,
};
```

The public `EarthOrientationParameters` type also carries optional celestial-pole offsets and length-of-day metadata. The current compact stellar pipeline directly uses DUT1 and polar motion; retaining the other fields allows providers and applications to preserve a complete record.

## Interpolated EOP table

```ts
import {
  createEarthOrientationTable,
  parseEarthOrientationCsv,
} from "@blcklab/siriusx/core";

const records = parseEarthOrientationCsv(`
# MJD,dut1,xp,yp,dX,dY,lod
60000,0.10,0.20,0.30,0,0,0.1
60001,0.11,0.21,0.31,0,0,0.2
`);

const provider = createEarthOrientationTable(records);
const values = provider.get(new Date());
```

CSV columns are:

```text
MJD, DUT1 seconds, xp arcseconds, yp arcseconds, dX mas, dY mas, LOD milliseconds
```

Blank lines, comments beginning with `#`, and non-numeric header rows are ignored. The table sorts by MJD, linearly interpolates numeric fields, and clamps dates outside the table to the nearest endpoint.

SiriusX never downloads IERS data automatically. Fetching, caching, provenance, and update policy belong to the application.

## Observer geodesy

```ts
import {
  validateObserver,
  applyPolarMotion,
  observerGeocentricVectorAu,
} from "@blcklab/siriusx/core";
```

Observer vectors use WGS84 latitude, longitude, and elevation. Longitude is only required to be finite and is normalized where a correction needs it. Latitude must be within `[-90, 90]`.
