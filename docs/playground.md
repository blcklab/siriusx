# SiriusX Playground

The Scriptoria Playground contains real, editable examples for every major SiriusX layer. It never generates decorative or random stars: stellar examples use the package's bundled bright-star records or explicit catalog data.

## Adapter strategy

SiriusX uses both first-party Scriptoria adapters:

- **Module** for DOM-free astrometry, catalog queries, observation planning, Solar System ephemerides, constellations, time, and numeric buffers. Code runs in a disposable Web Worker.
- **DOM** for the SVG, Canvas, and WebGL renderer entries. These examples provide real browser documents, graphics contexts, pointer input, and lifecycle cleanup inside a sandboxed iframe.

## Playground plugins

| Plugin | Entry point | Examples |
|---|---|---|
| SiriusX Sky | `@blcklab/siriusx` | real sky frames, one-star observation, accuracy modes, coordinates, time scales, stellar events |
| Core Astrometry | `@blcklab/siriusx/core` | sidereal time, proper motion, refraction, airmass, colors, vectors, EOP |
| Bright Star Catalog | `@blcklab/siriusx/catalog/bright` | lookup and complete real bright-star data |
| Catalog Toolkit | `@blcklab/siriusx/catalog` | immutable search, cone queries, validation, JSON, typed arrays |
| Solar System | `@blcklab/siriusx/solar-system` | Sun, Moon, planets, twilight, body events, minor-body propagation |
| Constellations | `@blcklab/siriusx/constellations` | all 88 IAU identities, line figures, boundary resolution |
| SVG Sky Renderer | `@blcklab/siriusx/svg` | scalable real-sky maps and projection comparison |
| Canvas Sky Renderer | `@blcklab/siriusx/canvas` | interactive projections, view controls, time travel, hit testing |
| WebGL Point Buffers | `@blcklab/siriusx/webgl` | GPU-ready buffers and a minimal live WebGL starfield |

## Inline examples

A bare `playground` marker runs the visible JavaScript through the compatible default module plugin.

```javascript playground
return module.createTimeScales(new Date('2026-08-01T00:00:00Z'))
```

```javascript playground
const sirius = {
  id: 'HIP 32349',
  name: 'Sirius',
  rightAscensionDegrees: 101.28715533,
  declinationDegrees: -16.71611586,
  magnitude: -1.46,
}

return module.observeStar(
  sirius,
  { latitudeDegrees: 14.5995, longitudeDegrees: 120.9842 },
  { date: new Date('2026-08-01T00:00:00Z'), accuracy: 'visual' },
)
```

```javascript playground
return module.equatorialToGalactic({
  rightAscensionDegrees: 101.28715533,
  declinationDegrees: -16.71611586,
})
```

```javascript playground
return module.calculateRiseSetTransit({
  star: {
    id: 'HIP 32349',
    name: 'Sirius',
    rightAscensionDegrees: 101.28715533,
    declinationDegrees: -16.71611586,
    magnitude: -1.46,
  },
  observer: { latitudeDegrees: 14.5995, longitudeDegrees: 120.9842 },
  date: new Date('2026-08-01T00:00:00Z'),
})
```

## Scientific boundaries

The Playground demonstrates the package's published compact models and accuracy profiles. It does not turn SiriusX into a certified sub-arcsecond astrometry, telescope-control, eclipse, occultation, or spacecraft-navigation system. Follow the accuracy and model-range documentation when deciding whether a result is suitable for an application.
