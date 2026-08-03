# Getting started

## Installation

```bash
npm install @blcklab/siriusx
```

SiriusX has no runtime dependencies. Import only the subpaths your application uses.

## Compute the real sky

```ts
import { createSky } from "@blcklab/siriusx";
import { BRIGHT_STAR_CATALOG } from "@blcklab/siriusx/catalog/bright";

const observer = {
  latitudeDegrees: 14.5995,
  longitudeDegrees: 120.9842,
  elevationMeters: 10,
};

const sky = createSky({
  catalog: BRIGHT_STAR_CATALOG,
  observer,
  date: new Date("2026-08-01T00:00:00Z"),
  accuracy: "visual",
  magnitudeLimit: 3,
  horizonLimitDegrees: 0,
});

for (const star of sky.getFrame().stars) {
  console.log({
    name: star.source.name,
    altitude: star.altitudeDegrees,
    azimuth: star.azimuthDegrees,
    visible: star.aboveHorizon,
  });
}

sky.destroy();
```

`createSky()` is DOM-free and safe in Node.js, workers, server-side rendering, and browser code.

## Observe one star

```ts
import { observeStar } from "@blcklab/siriusx";
import { findBrightStar } from "@blcklab/siriusx/catalog/bright";

const sirius = findBrightStar("Sirius");
if (!sirius) throw new Error("Sirius was not found");

const result = observeStar(sirius, observer, {
  date: new Date(),
  accuracy: "observational",
});

console.log(result.stages);
console.log(result.altitudeDegrees, result.azimuthDegrees);
console.log(result.correctionsApplied);
```

## Observe the Sun, Moon, or a planet

```ts
import {
  observeSolarSystemBody,
  planetPosition,
} from "@blcklab/siriusx/solar-system";

const moon = observeSolarSystemBody("moon", observer, new Date());
const jupiter = planetPosition("jupiter", new Date());

console.log(moon.topocentricEquatorial);
console.log(moon.altitudeDegrees, moon.azimuthDegrees);
console.log(jupiter.illuminatedFraction);
```

Supported named bodies are `sun`, `moon`, `mercury`, `venus`, `mars`, `jupiter`, `saturn`, `uranus`, and `neptune`.

## Render a Canvas sky map

```ts
import { createCanvasSky } from "@blcklab/siriusx/canvas";
import { BRIGHT_STAR_CATALOG } from "@blcklab/siriusx/catalog/bright";

const controller = createCanvasSky(document.body, {
  catalog: BRIGHT_STAR_CATALOG,
  observer,
  date: () => new Date(),
  accuracy: "visual",
  projection: "stereographic",
  showStarLabels: true,
});

controller.start();

// Later:
controller.stop();
controller.destroy();
```

The Canvas adapter creates an initial frame immediately. `start()` enables periodic time updates; it is not required for a fixed-date map.

## Choosing an accuracy mode

| Mode | Use it for | Default behavior |
|---|---|---|
| `fast` | Very large interactive star sets | Proper motion and mean precession only |
| `visual` | Web sky maps and education | Adds compact nutation, aberration, parallax, and refraction |
| `observational` | Finder tools and observation planning | Adds solar deflection and supplied polar motion/EOP |
| `precision` | Internal reference-comparison workflows | Enables the fullest built-in pipeline; not a precision certification |

`visual` is the default for stellar observation.

## Dates and daily events

All `Date` values represent instants in UTC internally. Daily event functions use the UTC calendar day containing the input date. Returned rise, transit, set, dawn, and dusk values are JavaScript `Date` objects.

## Next reading

- [Core concepts](astronomy-core.md)
- [Stellar astrometry](astronomy-core.md)
- [Solar System](solar-system.md)
- [Complete API reference](api-reference.md)
