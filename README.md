<p align="center">
 <img
  src="https://cdn.jsdelivr.net/gh/blcklab/siriusx@master/docs/logo.png"
  alt="Sirius logo"
  width="110"
/>
</p>

# SiriusX

<p align="left">
  <img src="https://img.shields.io/npm/v/@blcklab/siriusx?style=flat-square" alt="npm version" />
  <img src="https://img.shields.io/npm/dm/@blcklab/siriusx?style=flat-square" alt="downloads" />
  <img src="https://github.com/blcklab/siriusx/actions/workflows/test.yml/badge.svg?style=flat-square" alt="tests" />
  <img src="https://img.shields.io/github/license/blcklab/siriusx?style=flat-square" alt="license" />
</p>

SiriusX is a TypeScript astronomy library with zero runtime dependencies. Use real star catalogs to see what's above the horizon, find when objects rise or set, or draw a sky map for any location and time.

## Install

```bash
npm install @blcklab/siriusx
```

Use Node.js 20 or later to run the examples in Node.

## See what's above Manila

```ts
import { createSky } from "@blcklab/siriusx";
import { BRIGHT_STAR_CATALOG } from "@blcklab/siriusx/catalog/bright";

const sky = createSky({
  catalog: BRIGHT_STAR_CATALOG,
  observer: { latitudeDegrees: 14.5995, longitudeDegrees: 120.9842 },
  date: new Date("2026-12-06T14:00:00Z"),
  horizonLimitDegrees: 0,
});

for (const star of sky.getFrame().stars) {
  console.log(star.source.name, star.altitudeDegrees, star.azimuthDegrees);
}
```

Altitude tells you how high to look. Azimuth gives the direction in degrees clockwise from north. The example uses the bundled bright stars. You can also load your own catalog.

## Documentation

- Find an individual star. [Getting started](https://github.com/blcklab/siriusx/blob/master/docs/getting-started.md)
- Use catalogs, plan observations, or draw a map. [Guides and API reference](https://github.com/blcklab/siriusx/blob/master/docs/index.md)
- Check what the built-in models can do. [Accuracy and data sources](https://github.com/blcklab/siriusx/blob/master/docs/accuracy-and-data.md)

## Contributing and license

See the [contribution guide](https://github.com/blcklab/siriusx/blob/master/CONTRIBUTING.md) for local setup and checks.

SiriusX is released under the [MIT license](https://github.com/blcklab/siriusx/blob/master/LICENSE). See the [IAU SOFA notice](https://github.com/blcklab/siriusx/blob/master/SOFA-NOTICE.md) for attribution.
