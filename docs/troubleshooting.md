# Troubleshooting

## The Canvas is blank

Check that:

1. The host has non-zero CSS width and height.
2. The selected date and observer place at least one catalog star above the horizon.
3. `magnitudeLimit` is not too restrictive.
4. Your catalog coordinates use degrees, not hours or radians.
5. The Canvas is not covered by an opaque sibling.

Temporarily use `horizonLimitDegrees: -90` in a core sky frame to verify the catalog independently of the Canvas projection.

## A star is missing

- `observeCatalog()` applies both magnitude and horizon filters.
- The Canvas adapter always creates its underlying sky with `horizonLimitDegrees: 0`.
- Catalog query text is substring-based but memory lookup is exact after trimming and case normalization.
- Verify the record using `validateCatalogStar()`.

## Rise or set is undefined

The object may be circumpolar, never rise, fail to cross the selected custom horizon, or graze the threshold between samples. Inspect `circumpolar`/`neverRises` for stars and `alwaysAboveHorizon`/`alwaysBelowHorizon` for Solar System bodies. Increase `samples` for difficult grazing cases.

## Times look shifted by hours

Returned `Date` values represent UTC instants. Format them using the intended civil timezone. Daily event functions begin at the UTC start of the input calendar date, not local midnight.

## Azimuth seems reversed

SiriusX uses azimuth eastward from true north. East is `90°` and west is `270°`.

## RA values look 15 times too large or small

Catalog right ascension uses degrees. Convert hours with `hoursToDegrees()` or parse sexagesimal RA using `parseRightAscension()`.

## Atmospheric altitude differs from another service

Refraction depends on pressure, temperature, humidity, wavelength, observer height, and the other service's event definition. Compare geometric altitude first and supply matching atmosphere values.

## Planet positions disagree outside 1800–2050

The built-in planetary element model exposes its intended `1800–2050` range. Use a higher-precision or broader-range ephemeris outside that interval.

## Packed catalogs lost metadata

The packed format stores a compact numeric subset plus IDs and names. Aliases, designations, constellation metadata, epoch, and spectral type are not retained. Keep a metadata sidecar or use JSON when these fields are required.

## Framework component keeps remounting

The React wrapper recreates its controller when the `options` object identity changes. Memoize the options object. For advanced reactive updates or controller access, integrate `createCanvasSky()` directly.

## Node.js says `document` is undefined

Use the root/core/SVG/WebGL entries in Node. The Canvas renderer requires a browser document. Do not call `createCanvasSky()` during server rendering.

## Results need professional precision

SiriusX does not claim certified sub-arcsecond output. Use current Earth-orientation data and compare against SOFA, JPL Horizons/DE, SPICE, or another authoritative system for critical work.
