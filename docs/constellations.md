# Constellations

`IAU_CONSTELLATIONS` contains the names, abbreviations, and genitives of all 88 IAU constellations. Find one by name or abbreviation with `getConstellationInfo()`.

```ts
import { getConstellationInfo, getConstellationLines } from "@blcklab/siriusx/constellations";

const orion = getConstellationInfo("Ori");
const lines = getConstellationLines("Ori");
```

The bundled line figures are for drawing. Each segment has a `constellation` abbreviation and two catalog star IDs (`from` and `to`). Pass the lines to Canvas or SVG using `constellationLines`, or supply figures that match your own catalog.

## Resolve a coordinate against boundaries

Supply a boundary dataset to test whether a coordinate falls inside a constellation. Convert your coordinates to the same reference frame and equinox as the dataset before resolving.

```ts
import {
  createConstellationBoundaryResolver,
  parseConstellationBoundaryText,
} from "@blcklab/siriusx/constellations";

// A sample polygon. Use a boundary dataset for real lookups.
const boundaries = parseConstellationBoundaryText(`
82 -10 Ori
90 -10 Ori
90  10 Ori
82  10 Ori
`);
const resolve = createConstellationBoundaryResolver(boundaries);
const abbreviation = resolve({ rightAscensionDegrees: 83.8, declinationDegrees: -5.4 });
```

Each row contains RA in degrees, declination in degrees, and the constellation abbreviation. The parser groups points in input order and skips blank lines, comments beginning with `#`, and invalid rows. The resolver handles polygons crossing `0°` RA and returns the first match or `undefined`.
