# Solar System

Import from `@blcklab/siriusx/solar-system`.

## Supported bodies

```ts
type SolarSystemBodyName =
  | "sun"
  | "moon"
  | "mercury"
  | "venus"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune";
```

## Geocentric ephemerides

```ts
const sun = sunPosition(date);
const moon = moonPosition(date);
const mars = planetPosition("mars", date);
const body = solarSystemPosition("jupiter", date);
```

`EphemerisPosition` includes:

- Equatorial and ecliptic coordinates.
- Geocentric distance in AU.
- Optional heliocentric distance.
- Optional phase angle and illuminated fraction.
- Optional angular diameter in arcseconds.
- Model identifier and optional validity range.

Sun and Moon use compact dedicated models. Mercury through Neptune use JPL approximate Keplerian elements with an exposed `1800–2050` validity range.

## Topocentric terrestrial observation

```ts
const observed = observeSolarSystemBody(
  "moon",
  observer,
  date,
  {
    dut1Seconds: 0.08,
    applyTopocentricParallax: true,
    applyPolarMotion: true,
    applyRefraction: true,
    atmosphere: {
      pressureHpa: 1010,
      temperatureCelsius: 10,
    },
  },
);
```

Defaults:

- Full 3D topocentric vector parallax: enabled.
- Polar-motion application: enabled, but has no effect without non-zero supplied values.
- Atmospheric refraction: enabled.

The result includes:

- Geocentric and topocentric RA/Dec.
- Topocentric distance.
- Horizontal parallax.
- Local sidereal time and hour angle.
- Geometric and refracted altitude.
- Azimuth and horizon state.
- Applied correction labels.

## Moon-specific helpers

```ts
const moon = moonPosition(date);
const parallax = lunarHorizontalParallaxDegrees(moon.distanceAu);
```

The corrected compact lunar series includes dominant longitude, latitude, and distance terms. Distance feeds angular diameter, horizontal parallax, and phase geometry.

It is intended for maps and general planning, not eclipse, occultation, or spacecraft calculations.

## Rise, transit, and set

```ts
const events = calculateSolarSystemEvents({
  body: "moon",
  observer,
  date,
  limb: "upper",
  refraction: "standard",
  horizonDegrees: 0,
  samples: 288,
});
```

Defaults:

- `limb: "center"`
- `refraction: "standard"`
- Base geometric horizon: `0°`
- Samples: `288`, minimum 96
- Topocentric parallax enabled through `observeSolarSystemBody()`

`refraction: "standard"` applies a conventional 34-arcminute horizon displacement. `limb: "upper"` additionally subtracts the body's current angular semidiameter. The result exposes the effective horizon used.

Returned events cover the UTC day of the input date. `alwaysAboveHorizon` and `alwaysBelowHorizon` describe the selected event threshold.

## Twilight

```ts
const twilight = calculateTwilight(observer, date);
```

The function calculates:

- Sunrise and sunset using the Sun's upper limb and standard horizon refraction.
- Civil dawn/dusk at solar-center altitude `-6°`.
- Nautical dawn/dusk at `-12°`.
- Astronomical dawn/dusk at `-18°`.

Some properties are absent when the Sun does not cross the relevant threshold.

## Minor bodies

```ts
const result = propagateEllipticalOrbit({
  id: "example",
  name: "Example asteroid",
  epochJulianDate: 2451545,
  semiMajorAxisAu: 2.5,
  eccentricity: 0.1,
  inclinationDegrees: 5,
  longitudeAscendingNodeDegrees: 80,
  argumentPerihelionDegrees: 30,
  meanAnomalyDegrees: 10,
}, date);
```

The propagator supports bound elliptical orbits with `0 ≤ e < 1`. It uses a two-body model and does not include planetary perturbations, non-gravitational comet forces, light-time iteration, or relativistic corrections.

## Relationship to Helios and Luna

SiriusX remains the common astronomical calculation kernel. Helios and Luna can provide specialized solar and lunar convenience APIs on top of SiriusX without becoming SiriusX runtime dependencies or duplicating its coordinate truth.

## Accuracy boundary

Use JPL Horizons, Development Ephemerides, or SPICE for professional high-precision ephemerides. See [accuracy.md](accuracy-and-data.md) and [accuracy-audit.md](accuracy-and-data.md).
