# Getting started

```bash
npm install @blcklab/siriusx
```

The astronomy API runs in Node.js 20+, browsers, and workers. Use [Canvas](rendering.md#canvas) when you have a browser document to draw into.

## Find Sirius in the sky

This example locates Sirius from Manila at 10 p.m. local time on December 6, 2026.

```ts
import { observeStar } from "@blcklab/siriusx";
import { findBrightStar } from "@blcklab/siriusx/catalog/bright";

const star = findBrightStar("Sirius");
if (!star) throw new Error("Sirius is missing from the catalog");

const observer = { latitudeDegrees: 14.5995, longitudeDegrees: 120.9842 };
const date = new Date("2026-12-06T14:00:00Z");
const observed = observeStar(star, observer, { date });

console.log(observed.altitudeDegrees, observed.azimuthDegrees, observed.aboveHorizon);
```

A negative altitude places the star below the horizon. Azimuth starts at north (`0°`) and increases through east (`90°`). Change the date or observer to see where the star moves.

Use decimal degrees for latitude and longitude. West longitudes are negative. Include a timezone offset or `Z` when you build a `Date` from a string.

## Where to go next

- [Find the brightest stars above a given altitude](recipes.md#find-the-brightest-visible-stars)
- [Draw a sky map in Canvas or SVG](rendering.md)
- [Find rise and set times](observation.md)
- [Observe the Moon or a planet](solar-system.md)
- [Choose an accuracy mode](astronomy-core.md#accuracy-modes)
