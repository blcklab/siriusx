# SiriusX documentation

SiriusX is a zero-runtime-dependency TypeScript astronomy platform for real catalogs, observer-based astrometry, observation planning, Solar System ephemerides, and optional renderers.

## Start here

- [Getting started](getting-started.md)
- [Astronomy core](astronomy-core.md)
- [Complete API reference](api-reference.md)
- [Practical recipes](recipes.md)

## Functional guides

- [Catalogs and catalog data](catalogs.md)
- [Observation planning](observation.md)
- [Solar System](solar-system.md)
- [Constellations](constellations.md)
- [Rendering and framework integration](rendering.md)

## Scientific and operational references

- [Accuracy, validation, and data provenance](accuracy-and-data.md)
- [Troubleshooting](troubleshooting.md)

## Public package boundaries

| Entry point | Purpose |
|---|---|
| `@blcklab/siriusx` | Common star-observation, sky, time, coordinate, and event API |
| `@blcklab/siriusx/core` | Complete low-level astrometry and time API |
| `@blcklab/siriusx/catalog` | Catalog validation, lookup, query, JSON, async, and packed data |
| `@blcklab/siriusx/catalog/bright` | Compact bundled real bright-star catalog |
| `@blcklab/siriusx/observation` | Stellar events, visibility, angular geometry, and formatting |
| `@blcklab/siriusx/constellations` | IAU metadata, line figures, and boundary resolution |
| `@blcklab/siriusx/solar-system` | Sun, Moon, planets, minor bodies, twilight, and events |
| `@blcklab/siriusx/canvas` | Interactive Canvas sky map |
| `@blcklab/siriusx/svg` | Static SVG sky map output |
| `@blcklab/siriusx/webgl` | Renderer-independent WebGL point buffers |
| `@blcklab/siriusx/adapters/react` | Dependency-injected React wrapper |
| `@blcklab/siriusx/adapters/vue` | Dependency-injected Vue wrapper |

Importing private `src` or `dist` file paths is unsupported. SiriusX contains no random or decorative star generator; stellar output always originates from catalog data supplied by the application.
