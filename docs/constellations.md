# Constellations

Import from `@blcklab/siriusx/constellations`.

## IAU metadata

```ts
import {
  IAU_CONSTELLATIONS,
  getConstellationInfo,
} from "@blcklab/siriusx/constellations";

const orion = getConstellationInfo("Ori");
const same = getConstellationInfo("Orion");
```

`IAU_CONSTELLATIONS` contains all 88 names, three-letter abbreviations, and genitives. Lookup is trimmed and case-insensitive by abbreviation or English name.

## Line figures

```ts
import {
  CONSTELLATION_LINES,
  getConstellationLines,
} from "@blcklab/siriusx/constellations";
```

A line uses catalog star IDs:

```ts
interface ConstellationLine {
  constellation: string;
  from: string;
  to: string;
}
```

Bundled line data are intentionally minimal and are cultural display aids, not official IAU boundaries. Supply your own complete line dataset to Canvas or SVG renderers.

## Boundary parsing

```ts
const boundaries = parseConstellationBoundaryText(text);
const resolve = createConstellationBoundaryResolver(boundaries);
const abbreviation = resolve({
  rightAscensionDegrees: 83.8,
  declinationDegrees: -5.4,
});
```

Accepted rows have this shape:

```text
RA_DEGREES  DEC_DEGREES  ABBR
```

Example:

```text
82.0 -10.0 Ori
90.0 -10.0 Ori
90.0  10.0 Ori
82.0  10.0 Ori
```

Blank lines, comments beginning with `#`, malformed rows, and non-finite coordinates are ignored. Points are grouped in input order by constellation abbreviation.

The resolver uses polygon containment with right-ascension unwrapping across `0°/360°`. It returns the first matching boundary abbreviation or `undefined`.

## Important boundary limitation

Official constellation boundaries are defined on a particular historical equinox/frame. The generic resolver does not automatically transform a coordinate to the epoch expected by an arbitrary external dataset. Transform your coordinate and document the dataset revision before resolving.
