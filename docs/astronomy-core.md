# Astronomy core

Use `@blcklab/siriusx` for common observations and `@blcklab/siriusx/core` for individual corrections, coordinate transforms, and time utilities. Both run without a browser document.

## Units and directions

| Value | Convention |
|---|---|
| Right ascension and declination | Decimal degrees. RA uses `[0, 360)` and declination uses `[-90, 90]`. |
| Observer location | Latitude is positive north and longitude is positive east. Elevation is in meters. |
| Altitude and azimuth | Altitude is `0°` at the horizon and `90°` overhead. Azimuth increases clockwise from true north. |
| Proper motion | Milliarcseconds per Julian year. The RA component is `μα cos(δ)`. |
| Parallax and radial velocity | Milliarcseconds and kilometers per second, respectively. Positive radial velocity means the star is receding. |

## From a catalog record to a sky position

`observeStar()` returns altitude, azimuth, the applied corrections, and five stages in `result.stages`:

1. `icrs` holds the input coordinates.
2. `propagated` moves the star from its catalog epoch. With positive parallax, SiriusX uses linear space motion and any supplied radial velocity. Otherwise it uses angular proper motion.
3. `meanOfDate` applies precession.
4. `apparent` applies the selected nutation, aberration, and solar deflection corrections.
5. `topocentric` adjusts the position for the observer when a distance is available.

Use `geometricAltitudeDegrees` for altitude before refraction and `altitudeDegrees` for the result with refraction when enabled. The Bennett refraction model uses pressure and temperature.

Use `observeCatalog()` to get a list of stars or `createSky()` to keep a current frame. Both can filter by `magnitudeLimit` and `horizonLimitDegrees` and return the brightest stars first. The default horizon limit is `-90°`. Set it to `0` for an above-horizon view.

```ts
import { createSky } from "@blcklab/siriusx";

// Use your catalog and observer.
const sky = createSky({ catalog, observer, horizonLimitDegrees: 0 });
const frame = sky.setDate(new Date("2026-12-06T14:00:00Z"));
console.log(frame.stars.length);
sky.destroy();
```

Call `setObserver()` or `setCatalog()` for a new location or catalog. Treat returned frames as read-only snapshots.

## Accuracy modes

| Mode | Stellar corrections |
|---|---|
| `fast` | Proper motion and mean precession |
| `visual` (default) | Adds compact nutation, annual aberration, stellar parallax, and refraction |
| `observational` | Adds solar deflection and uses supplied polar motion |
| `precision` | Uses the same built-in corrections as `observational` for reference comparisons |

Individual options such as `applyRefraction: false` override the mode. See [model limits](accuracy-and-data.md).

## Time and Earth orientation

`createTimeScales()` returns Julian dates for UTC, TAI, TT, and UT1. It uses a bundled leap-second table, adds 32.184 seconds to TAI to get TT, and assumes `dut1Seconds: 0` unless you provide a value. Pass `ttMinusUtcSeconds` when you need to override the calculated TT−UTC offset. Dates before 1972 use a simplified fallback.

Pass `earthOrientation` to `observeStar()` to use your own DUT1 and polar-motion values. The package calculates with DUT1 and polar motion and also accepts celestial-pole and length-of-day fields for storage in a table.

```ts
import { observeStar } from "@blcklab/siriusx";
import {
  createEarthOrientationTable,
  parseEarthOrientationCsv,
} from "@blcklab/siriusx/core";

const records = parseEarthOrientationCsv("60000,0.10,0.20,0.30");
const table = createEarthOrientationTable(records);
const date = new Date("2023-02-25T00:00:00Z");

// Use your catalog star and observer.
const result = observeStar(star, observer, {
  date,
  accuracy: "observational",
  earthOrientation: table.get(date) ?? {},
});
```

The CSV starts with modified Julian date, DUT1 in seconds, and x and y polar motion in arcseconds. Optional columns are dX and dY in milliarcseconds and excess length of day in milliseconds. The table interpolates between records and uses the nearest endpoint outside the date range.

See the [core export list](api-reference.md#core-blcklabsiriusxcore) for coordinate converters, sidereal time, WGS84 observer vectors, and individual corrections.
