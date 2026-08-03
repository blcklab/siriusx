# Complete API reference

This page lists every supported public export in SiriusX `1.0.0`. Internal files not exposed through the package `exports` map are not public API.

## Root: `@blcklab/siriusx`

### Functions and constants

| Export | Signature / purpose |
|---|---|
| `ACCURACY_PROFILES` | Metadata for `fast`, `visual`, `observational`, and `precision` modes |
| `airmassFromAltitude` | `(altitudeDegrees: number) => number` |
| `angularSeparationDegrees` | Great-circle separation between two equatorial coordinates |
| `formatDeclination` | Decimal degrees to signed sexagesimal declination |
| `formatRightAscension` | Decimal-degree RA to hour sexagesimal text |
| `parseDeclination` | Sexagesimal declination text to degrees |
| `parseRightAscension` | Sexagesimal RA text to degrees |
| `positionAngleDegrees` | Position angle from one equatorial coordinate to another |
| `eclipticToEquatorial` | Ecliptic coordinate to equatorial coordinate |
| `equatorialToEcliptic` | Equatorial coordinate to ecliptic coordinate |
| `equatorialToGalactic` | Equatorial coordinate to galactic coordinate |
| `galacticToEquatorial` | Galactic coordinate to equatorial coordinate |
| `observeCatalog` | Observe/filter/sort an array of catalog stars |
| `observeStar` | Run the staged stellar observation pipeline |
| `createSky` | Create a stateful, DOM-free sky engine |
| `createTimeScales` | Build UTC, TAI, TT, and UT1 time values |
| `taiMinusUtc` | Return bundled TAI−UTC offset for a date |
| `calculateRiseSetTransit` | Stellar daily rise/transit/set calculation |
| `calculateVisibilityWindows` | Stellar altitude-threshold windows |

The root also exports the common types described under [Shared types](#shared-types).

## Core: `@blcklab/siriusx/core`

### Accuracy and angles

| Export | Description |
|---|---|
| `ACCURACY_PROFILES` | Frozen accuracy-profile metadata |
| `degreesToHours` | Divide degrees by 15 |
| `degreesToRadians` | Degree-to-radian conversion |
| `hoursToDegrees` | Multiply hours by 15 |
| `normalizeDegrees` | Normalize to `[0, 360)` |
| `normalizeSignedDegrees` | Normalize to a signed degree range |
| `radiansToDegrees` | Radian-to-degree conversion |

### Apparent and topocentric corrections

| Export | Description |
|---|---|
| `approximateSunEquatorial` | Compact Sun coordinate used by stellar corrections |
| `applyAnnualAberration` | First-order annual aberration |
| `applySolarDeflection` | Approximate solar gravitational deflection |
| `applyTopocentricParallax` | Stellar parallax using catalog distance and observer vector |

### Astrometry and formatting

| Export | Description |
|---|---|
| `angularSeparationDegrees` | Great-circle angular distance |
| `positionAngleDegrees` | North-through-east position angle |
| `airmassFromAltitude` | Approximate optical airmass |
| `formatRightAscension` | RA degrees to sexagesimal hours |
| `formatDeclination` | Declination degrees to sexagesimal text |
| `parseRightAscension` | Sexagesimal RA to degrees |
| `parseDeclination` | Sexagesimal declination to degrees |
| `colorIndexBvToCss` | B−V value to CSS `rgb(...)` string |

### Coordinates and vectors

| Export | Description |
|---|---|
| `meanObliquityDegrees` | Mean ecliptic obliquity for TT Julian century |
| `equatorialToEcliptic` | Equatorial → ecliptic |
| `eclipticToEquatorial` | Ecliptic → equatorial |
| `equatorialToGalactic` | Equatorial → galactic |
| `galacticToEquatorial` | Galactic → equatorial |
| `equatorialToVector` | Unit vector from RA/Dec |
| `vectorToEquatorial` | RA/Dec from a vector |
| `multiplyMatrixVector` | 3×3 matrix × vector |
| `multiplyMatrices` | 3×3 matrix multiplication |

### Earth orientation and geodesy

| Export | Description |
|---|---|
| `createEarthOrientationTable` | Interpolating EOP provider |
| `parseEarthOrientationCsv` | Parse compact MJD/EOP rows |
| `validateObserver` | Validate latitude, longitude, and elevation |
| `applyPolarMotion` | First-order polar-motion adjustment |
| `observerGeocentricVectorAu` | WGS84 observer vector in equatorial axes and AU |

### Stellar pipeline

| Export | Description |
|---|---|
| `observeStar` | One star to `ObservedStar` |
| `observeCatalog` | Catalog to sorted `ObservedStar[]` |
| `createSky` | Stateful sky engine |
| `propagateProperMotion` | Linear space or angular motion propagation |
| `distanceParsecsFromParallax` | `1000 / parallaxMas` for positive parallax |
| `precessionMatrixIau2006` | IAU 2006 frame-bias/precession matrix |
| `precessIcrsToMeanOfDate` | ICRS coordinate to mean equator/equinox of date |
| `nutationAngles` | Compact nutation values |
| `nutationMatrix` | Compact nutation matrix |
| `applyNutation` | Apply compact nutation to RA/Dec |
| `equatorialToHorizontal` | RA/Dec to altitude, azimuth, hour angle |
| `atmosphericRefractionDegrees` | Bennett visual refraction approximation |

### Time

| Export | Description |
|---|---|
| `julianDate` | JavaScript date to Julian Date |
| `julianYear` | JavaScript date to Julian year |
| `earthRotationAngle` | IAU 2000 ERA from UT1 JD |
| `greenwichMeanSiderealTime` | IAU 2006 GMST |
| `localMeanSiderealTime` | Date and east longitude to LMST |
| `createTimeScales` | UTC/TAI/TT/UT1 bundle |
| `taiMinusUtc` | Bundled leap-second offset |
| `LEAP_SECONDS` | Read-only leap-second records |

### Core-specific types

`AccuracyProfile`, `EarthOrientationProvider`, `EarthOrientationRecord`, `NutationAngles`, `Matrix3`, and `Vector3`.

## Catalog: `@blcklab/siriusx/catalog`

| Export | Description |
|---|---|
| `createMemoryCatalog` | Validated immutable in-memory lookup/query catalog |
| `createAsyncCatalog` | Promise-based wrapper around `StarCatalog` |
| `collectCatalog` | Collect iterable or async iterable records |
| `validateCatalogStar` | Return issues for one record |
| `validateCatalog` | Return record and duplicate-ID issues |
| `parseCatalogJson` | Parse an array JSON catalog |
| `stringifyCatalogJson` | Serialize a catalog |
| `packCatalog` | Convert selected fields to typed arrays |
| `unpackCatalog` | Restore records from `PackedCatalog` |

Types: `PackedCatalog`, `StarCatalog`, `AsyncStarCatalog`, `CatalogQuery`, `CatalogValidationIssue`.

## Bright catalog: `@blcklab/siriusx/catalog/bright`

| Export | Description |
|---|---|
| `BRIGHT_STAR_CATALOG` | Read-only compact real bright-star records |
| `findBrightStar` | Case-insensitive lookup by ID, name, or alias |

## Observation: `@blcklab/siriusx/observation`

Exports `calculateRiseSetTransit`, `calculateVisibilityWindows`, `angularSeparationDegrees`, `positionAngleDegrees`, `airmassFromAltitude`, `formatDeclination`, `formatRightAscension`, `parseDeclination`, and `parseRightAscension`.

## Constellations: `@blcklab/siriusx/constellations`

| Export | Description |
|---|---|
| `IAU_CONSTELLATIONS` | All 88 identity records |
| `getConstellationInfo` | Lookup by abbreviation or name |
| `CONSTELLATION_LINES` | Minimal demonstration line figures |
| `getConstellationLines` | Lines for an abbreviation |
| `parseConstellationBoundaryText` | Parse `RAdeg DEdeg ABBR` rows |
| `createConstellationBoundaryResolver` | Polygon coordinate resolver |

Types: `ConstellationInfo`, `ConstellationLine`, `ConstellationBoundaryPoint`, `ConstellationBoundary`.

## Solar System: `@blcklab/siriusx/solar-system`

| Export | Description |
|---|---|
| `sunPosition` | Geocentric compact Sun ephemeris |
| `moonPosition` | Geocentric corrected compact Moon ephemeris |
| `lunarHorizontalParallaxDegrees` | Parallax from lunar distance in AU |
| `planetPosition` | Mercury–Neptune geocentric ephemeris |
| `solarSystemPosition` | Dispatch by body name |
| `observeSolarSystemBody` | Topocentric altitude/azimuth and metadata |
| `calculateSolarSystemEvents` | Rise/transit/set for Sun, Moon, and planets |
| `calculateTwilight` | Sunrise/sunset and three twilight bands |
| `propagateEllipticalOrbit` | Two-body bound minor-body propagation |

Types: `PlanetName`, `SolarSystemBodyName`, `BodyLimb`, `EventRefraction`, `EphemerisPosition`, `SolarSystemObservationOptions`, `ObservedSolarSystemBody`, `SolarSystemEvents`, `TwilightEvents`, `EllipticalOrbitElements`, `MinorBodyPosition`.

## Canvas: `@blcklab/siriusx/canvas`

| Export | Description |
|---|---|
| `createCanvasSky` | Create an owned or attached Canvas sky controller |
| `projectObservedStar` | Project one observed star into 2D map coordinates |

Types: `SkyProjection`, `ProjectedPoint`, `ProjectionOptions`, `CanvasSkyOptions`, `CanvasHit`, `CanvasSize`, `CanvasSkyController`.

## SVG: `@blcklab/siriusx/svg`

- `renderSkySvg(frame, options?) => string`
- Type: `SvgSkyOptions`

## WebGL: `@blcklab/siriusx/webgl`

- `buildWebGlPointCloud(frame, options?) => WebGlPointCloud`
- Types: `WebGlPointOptions`, `WebGlPointCloud`

## React adapter: `@blcklab/siriusx/adapters/react`

- `createReactSkyComponent(reactRuntime)`
- Types: `ReactRuntime`, `ReactSkyProps`

## Vue adapter: `@blcklab/siriusx/adapters/vue`

- `createVueSkyComponent(vueRuntime)`
- Types: `VueRuntime`, `VueRef`

## Shared types

### `CatalogStar`

Real catalog source record. Required: `id`, RA, declination, and magnitude. Optional astrometric and naming metadata are documented in [catalogs.md](catalogs.md).

### `Observer`

```ts
interface Observer {
  latitudeDegrees: number;
  longitudeDegrees: number;
  elevationMeters?: number;
}
```

### `Atmosphere`

```ts
interface Atmosphere {
  pressureHpa?: number;
  temperatureCelsius?: number;
  relativeHumidity?: number;
  wavelengthMicrometers?: number;
}
```

The current Bennett refraction implementation directly uses pressure and temperature. The other fields preserve a future-compatible atmospheric input model.

### `EarthOrientationParameters`

Optional DUT1, polar motion, celestial-pole offsets, and length-of-day values.

### `ObservationOptions`

Requires `date`; accepts accuracy mode, time overrides, EOP, per-correction toggles, and atmosphere.

### `ObservedStar`

Contains source data, time scales, all astrometric stages, horizontal coordinates, distance/color metadata, and applied corrections.

### `SkyOptions`, `SkyFrame`, and `SkyEngine`

`SkyOptions` combines observation settings with catalog, observer, optional date, magnitude limit, and horizon limit. `SkyFrame` is an immutable snapshot. `SkyEngine` updates date, observer, and catalog and supports destruction.

### `EquatorialCoordinate`, `EclipticCoordinate`, `GalacticCoordinate`, `HorizontalCoordinate`

Each is a small read-only coordinate record in degrees.

### `TimeScales`

UTC/TAI/TT/UT1 Julian Dates, offsets, and TT Julian century.

### `RiseSetTransitResult` and `VisibilityWindow`

Stellar event and planning result records.
