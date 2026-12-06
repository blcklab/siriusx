# Solar System

Use `@blcklab/siriusx/solar-system` for the Sun, Moon, and the seven planets other than Earth. Positions use astronomical units for distance unless a field names another unit.

## Find the Moon from your location

```ts
import { observeSolarSystemBody } from "@blcklab/siriusx/solar-system";

const observer = { latitudeDegrees: 14.5995, longitudeDegrees: 120.9842 };
const date = new Date("2026-12-06T14:00:00Z");
const moon = observeSolarSystemBody("moon", observer, date);

console.log(moon.altitudeDegrees, moon.azimuthDegrees);
```

The result includes both Earth-centered (`geocentricEquatorial`) and observer-centered (`topocentricEquatorial`) coordinates. The default applies topocentric parallax and refraction, and uses polar motion if supplied. Parallax matters especially for the nearby Moon. Read `geometricAltitudeDegrees` to get the altitude before refraction.

For Earth-centered coordinates only, use `sunPosition()`, `moonPosition()`, `planetPosition()`, or `solarSystemPosition()`. They return equatorial and ecliptic coordinates, distance, and any available phase or angular diameter. Use `lunarHorizontalParallaxDegrees()` to compute lunar parallax from the Earth-centered distance in AU.

## Rise, transit, and set

```ts
import { calculateSolarSystemEvents } from "@blcklab/siriusx/solar-system";

const events = calculateSolarSystemEvents({
  body: "moon",
  observer,
  date,
  limb: "upper",
  refraction: "standard",
});

console.log(events.rise, events.transit, events.set);
```

By default, events use the disc center, a geometric horizon of `0°`, and standard refraction of 34 arcminutes. Set `limb: "upper"` to time when the top edge crosses the horizon. Pass `horizonDegrees` for a different baseline or `refraction: "none"` to skip the standard adjustment. The result includes the effective threshold.

Events cover the UTC day containing the input date. Check `alwaysAboveHorizon` and `alwaysBelowHorizon` if an event is missing.

## Twilight

Use `calculateTwilight(observer, date)` for sunrise, sunset, and dawn or dusk. Sunrise and sunset use the Sun's upper limb with standard refraction. Civil, nautical, and astronomical twilight use the Sun's center at `-6°`, `-12°`, and `-18°`. Fields are omitted when the Sun never crosses their threshold that day.

## Asteroid and comet orbits

```ts
import { propagateEllipticalOrbit } from "@blcklab/siriusx/solar-system";

const asteroid = propagateEllipticalOrbit({
  id: "example",
  epochJulianDate: 2451545,
  semiMajorAxisAu: 2.5,
  eccentricity: 0.1,
  inclinationDegrees: 5,
  longitudeAscendingNodeDegrees: 80,
  argumentPerihelionDegrees: 30,
  meanAnomalyDegrees: 10,
}, date);
```

The propagator covers bound elliptical orbits (`0 ≤ e < 1`) using a two-body model. Planet positions use approximate JPL elements for 1800–2050. See [accuracy and data sources](accuracy-and-data.md) for when to use a reference ephemeris.
