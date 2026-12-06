# API reference

Import from the package root or one of the paths below. SiriusX ships TypeScript declarations, ES modules, and CommonJS builds for all of these entry points.

## Root: `@blcklab/siriusx`

| Task | Exports |
|---|---|
| Observe stars | `observeStar`, `observeCatalog`, `createSky`, `ACCURACY_PROFILES` |
| Plan stellar observations | `calculateRiseSetTransit`, `calculateVisibilityWindows`, `airmassFromAltitude` |
| Compare two positions | `angularSeparationDegrees`, `positionAngleDegrees` |
| Format or parse coordinates | `formatRightAscension`, `formatDeclination`, `parseRightAscension`, `parseDeclination` |
| Convert coordinate systems | `equatorialToEcliptic`, `eclipticToEquatorial`, `equatorialToGalactic`, `galacticToEquatorial` |
| Work with time scales | `createTimeScales`, `taiMinusUtc` |

See the [shared types](#shared-types).

## Core: `@blcklab/siriusx/core`

The core entry includes the root functions and constants above, except the two stellar event functions, plus these lower-level helpers.

| Task | Exports |
|---|---|
| Convert or normalize angles | `degreesToHours`, `hoursToDegrees`, `degreesToRadians`, `radiansToDegrees`, `normalizeDegrees`, `normalizeSignedDegrees` |
| Apply stellar corrections | `propagateProperMotion`, `distanceParsecsFromParallax`, `precessionMatrixIau2006`, `precessIcrsToMeanOfDate`, `nutationAngles`, `nutationMatrix`, `applyNutation`, `approximateSunEquatorial`, `applyAnnualAberration`, `applySolarDeflection`, `applyTopocentricParallax` |
| Work with vectors or local coordinates | `meanObliquityDegrees`, `equatorialToVector`, `vectorToEquatorial`, `multiplyMatrixVector`, `multiplyMatrices`, `equatorialToHorizontal` |
| Use refraction or display colors | `atmosphericRefractionDegrees`, `colorIndexBvToCss` |
| Work with Earth orientation and observer position | `createEarthOrientationTable`, `parseEarthOrientationCsv`, `validateObserver`, `applyPolarMotion`, `observerGeocentricVectorAu` |
| Convert dates or find sidereal time | `julianDate`, `julianYear`, `earthRotationAngle`, `greenwichMeanSiderealTime`, `localMeanSiderealTime`, `LEAP_SECONDS` |

Core-specific types include `AccuracyProfile`, `EarthOrientationProvider`, `EarthOrientationRecord`, `HorizontalCoordinate`, `NutationAngles`, `Matrix3`, and `Vector3`. See the [astronomy core guide](astronomy-core.md).

## Catalog: `@blcklab/siriusx/catalog`

| Task | Exports |
|---|---|
| Validate records | `validateCatalogStar`, `validateCatalog` |
| Look up, query, or collect records | `createMemoryCatalog`, `createAsyncCatalog`, `collectCatalog` |
| Read or write JSON | `parseCatalogJson`, `stringifyCatalogJson` |
| Pack or unpack typed arrays | `packCatalog`, `unpackCatalog` |

Types include `PackedCatalog`, `StarCatalog`, `AsyncStarCatalog`, `CatalogQuery`, and `CatalogValidationIssue`. See the [catalog guide](catalogs.md).

## Bright catalog: `@blcklab/siriusx/catalog/bright`

Use `BRIGHT_STAR_CATALOG` for the bundled records or `findBrightStar` to find one by ID, name, or alias.

## Observation: `@blcklab/siriusx/observation`

Exports the same nine functions as the root's planning, position comparison, and coordinate formatting groups. See [observation planning](observation.md).

## Constellations: `@blcklab/siriusx/constellations`

| Task | Exports |
|---|---|
| Look up IAU identities | `IAU_CONSTELLATIONS`, `getConstellationInfo` |
| Use bundled line figures | `CONSTELLATION_LINES`, `getConstellationLines` |
| Read and resolve boundaries | `parseConstellationBoundaryText`, `createConstellationBoundaryResolver` |

Types include `ConstellationInfo`, `ConstellationLine`, `ConstellationBoundaryPoint`, and `ConstellationBoundary`. See the [constellation guide](constellations.md).

## Solar System: `@blcklab/siriusx/solar-system`

| Task | Exports |
|---|---|
| Get Earth-centered positions | `sunPosition`, `moonPosition`, `planetPosition`, `solarSystemPosition` |
| Observe from a location | `observeSolarSystemBody`, `lunarHorizontalParallaxDegrees` |
| Find events or twilight | `calculateSolarSystemEvents`, `calculateTwilight` |
| Propagate a supplied orbit | `propagateEllipticalOrbit` |

Types include `PlanetName`, `SolarSystemBodyName`, `EphemerisPosition`, `SolarSystemObservationOptions`, `ObservedSolarSystemBody`, `BodyLimb`, `EventRefraction`, `SolarSystemEvents`, `TwilightEvents`, `EllipticalOrbitElements`, and `MinorBodyPosition`. See the [Solar System guide](solar-system.md).

## Canvas: `@blcklab/siriusx/canvas`

`createCanvasSky` mounts a map on a browser element. `projectObservedStar` projects a star into map coordinates.

Types include `SkyProjection`, `ProjectedPoint`, `ProjectionOptions`, `CanvasSkyOptions`, `CanvasHit`, `CanvasSize`, and `CanvasSkyController`. See [Canvas rendering](rendering.md#canvas).

## SVG: `@blcklab/siriusx/svg`

`renderSkySvg(frame, options?)` returns a complete SVG string. Options use `SvgSkyOptions`. See [SVG rendering](rendering.md#svg).

## WebGL: `@blcklab/siriusx/webgl`

`buildWebGlPointCloud(frame, options?)` returns `WebGlPointCloud` buffers. Options use `WebGlPointOptions`. See [WebGL rendering](rendering.md#webgl).

## React adapter: `@blcklab/siriusx/adapters/react`

`createReactSkyComponent(reactRuntime)` creates a wrapper for `ReactSkyProps`. See the [framework adapters](rendering.md#react-and-vue). The factory accepts a `ReactRuntime`.

## Vue adapter: `@blcklab/siriusx/adapters/vue`

`createVueSkyComponent(vueRuntime)` creates a Vue component. See the [framework adapters](rendering.md#react-and-vue). The adapter exports `VueRuntime` and `VueRef`.

## Shared types

The root exports all the types below. The core exports the same set except `RiseSetTransitResult` and `VisibilityWindow`.

| Type | What it holds |
|---|---|
| `CatalogStar` | Source star coordinates and optional astrometric or naming data |
| `Observer` | Latitude, longitude, and optional elevation |
| `Atmosphere` | Pressure, temperature, humidity, and wavelength. The current refraction model uses pressure and temperature. |
| `AccuracyMode`, `ObservationOptions` | Date, mode, time overrides, Earth orientation, and individual corrections |
| `EarthOrientationParameters`, `TimeScales` | Earth orientation inputs and the calculated UTC, TAI, TT, and UT1 values |
| `ObservationStages`, `ObservedStar` | Intermediate positions, horizontal coordinates, and applied corrections |
| `SkyOptions`, `SkyFrame`, `SkyEngine` | Inputs, snapshots, and the controller for an updatable sky |
| `EquatorialCoordinate`, `EclipticCoordinate`, `GalacticCoordinate` | Coordinate pairs in degrees |
| `RiseSetTransitResult`, `VisibilityWindow` | Stellar planning results |
