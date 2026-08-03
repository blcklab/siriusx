# Rendering and framework integration

Canvas, SVG, WebGL-ready point buffers, and dependency-injected React and Vue adapters.

Import from `@blcklab/siriusx/canvas`. This subpath is browser-only; the astronomy core remains DOM-free.

## Create a map

```ts
const controller = createCanvasSky(container, {
  catalog,
  observer,
  date: () => new Date(),
  accuracy: "visual",
  magnitudeLimit: 5,
  projection: "azimuthal-equidistant",
  showGrid: true,
  showCardinalLabels: true,
  showStarLabels: true,
  labelMagnitudeLimit: 1.5,
});
```

`container` may be an existing `HTMLCanvasElement` or another `HTMLElement`.

### Ownership

- For a normal element, SiriusX prepends one absolutely positioned Canvas, temporarily changes a static host to `position: relative`, and restores everything on `destroy()`.
- For an existing Canvas, SiriusX reuses it and restores the `aria-hidden` and `data-siriusx` attributes it changed.
- The generated Canvas uses `pointer-events: none` and is decorative by default.

## Controller lifecycle

```ts
controller.render();
controller.resize();
controller.start();
controller.stop();
controller.setView({ zoom: 1.5, rotationDegrees: 30 });
controller.destroy();
```

- One initial resize and render occur during creation.
- `render(date?)` updates the sky to the supplied date or resolves the configured date source.
- `start()` creates one periodic update timer; repeated calls are safe.
- `stop()` clears the timer.
- `destroy()` is idempotent, stops updates, removes resize resources, destroys the sky engine, and restores the target.
- Calls after destruction do not recreate resources.

The renderer uses a timer rather than `requestAnimationFrame` because astronomical positions normally change slowly.

## Date sources and update rate

```ts
date: new Date("2026-08-01T00:00:00Z")
```

creates a fixed-date map.

```ts
date: () => new Date(),
updateIntervalMs: 1_000,
```

creates a live map. The update interval defaults to 1000 ms and is clamped to at least 250 ms.

## Resize and DPR

Automatic resize is enabled by default. The adapter uses `ResizeObserver` when available and falls back to the window `resize` event. `maxDpr` defaults to `2` and is clamped to at least `1`.

## Projections

```ts
type SkyProjection =
  | "azimuthal-equidistant"
  | "stereographic"
  | "orthographic";
```

All projections place the zenith at the center, north at the top when rotation is zero, and the horizon at the outer map boundary. Stars below the horizon are not projected as visible.

Use the stateless helper directly:

```ts
const point = projectObservedStar(star, width, height, {
  projection: "stereographic",
  padding: 16,
  rotationDegrees: 0,
  zoom: 1,
});
```

`zoom` is clamped to at least `0.1`.

## Hit testing

```ts
const hit = controller.hitTest(x, y, 10);
if (hit) console.log(hit.star.source.name, hit.distancePixels);
```

Coordinates are Canvas CSS pixels. The default radius is eight pixels. The nearest rendered star within the radius is returned.

## Constellation lines

```ts
createCanvasSky(host, {
  catalog,
  observer,
  constellationLines: myLines,
  constellationColor: "rgba(110,160,255,.28)",
});
```

Line endpoints refer to star IDs present in the frame. A segment is drawn only when both endpoints are visible.

## Main visual options

| Option | Default |
|---|---|
| `background` | `#05070d`; use `null` for transparent |
| `horizonColor` | Internal subtle white |
| `gridColor` | Internal subtle white |
| `labelColor` | Semi-transparent white |
| `constellationColor` | Semi-transparent blue |
| `showGrid` | `true` |
| `showCardinalLabels` | `true` |
| `showStarLabels` | `false` |
| `labelMagnitudeLimit` | `1.5` |
| `projection` | `azimuthal-equidistant` |
| `rotationDegrees` | `0` |
| `zoom` | `1` |
| `maxDpr` | `2` |
| `autoResize` | `true` |
| `updateIntervalMs` | `1000` |

## CSS sizing

The host must have a measurable width and height. For example:

```css
.sky-host {
  position: relative;
  width: 100%;
  min-height: 500px;
}
```

A zero-sized host produces a valid but empty backing store.

`renderSkySvg()` creates a complete SVG string from a `SkyFrame` without accessing the DOM.

```ts
import { renderSkySvg } from "@blcklab/siriusx/svg";

const svg = renderSkySvg(frame, {
  width: 800,
  height: 800,
  projection: "stereographic",
  showGrid: true,
  showLabels: true,
  labelMagnitudeLimit: 1.5,
  constellationLines,
});
```

## Options

| Option | Default |
|---|---|
| `width` | `800` |
| `height` | `800` |
| `background` | `#05070d`; `null` omits the background rectangle |
| `projection` | `azimuthal-equidistant` |
| `rotationDegrees` | `0` |
| `zoom` | `1` |
| `showGrid` | `true` |
| `showLabels` | `false` |
| `labelMagnitudeLimit` | `1.5` |
| `constellationLines` | none |

Each star circle includes `data-star-id` and a `<title>` containing its name or ID. String values inserted into SVG markup are escaped.

## Write an SVG file in Node.js

```ts
import { writeFile } from "node:fs/promises";

await writeFile("sky.svg", renderSkySvg(frame), "utf8");
```

The SVG renderer uses the same projection function as Canvas and WebGL point generation, so coordinates remain consistent across adapters.

`@blcklab/siriusx/webgl` does not create or own a WebGL context. It converts a `SkyFrame` into typed arrays suitable for a custom GPU renderer.

```ts
import { buildWebGlPointCloud } from "@blcklab/siriusx/webgl";

const cloud = buildWebGlPointCloud(frame, {
  width: 1024,
  height: 1024,
  projection: "stereographic",
  rotationDegrees: 0,
  zoom: 1,
});
```

## Output

```ts
interface WebGlPointCloud {
  positions: Float32Array;
  sizes: Float32Array;
  colors: Float32Array;
  ids: readonly string[];
}
```

- `positions` contains interleaved normalized-device coordinates `[x, y, ...]`.
- `sizes` contains a simple magnitude-derived point size.
- `colors` contains normalized interleaved RGB values.
- `ids[index]` identifies the source star for the corresponding point.

Only stars visible in the selected projection are included.

## Upload example

```ts
const positionBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
gl.bufferData(gl.ARRAY_BUFFER, cloud.positions, gl.STATIC_DRAW);
```

The helper intentionally leaves shaders, blending, picking, buffers, context loss, and render-loop policy to your engine.

## Color fallback

SiriusX star colors normally use `rgb(r, g, b)` strings derived from B−V. If a frame contains another CSS format, the WebGL helper falls back to white.

The adapters are thin factories around the Canvas renderer. React and Vue are not package dependencies or peer dependencies; the application injects its own runtime.

## React

```tsx
import React from "react";
import { createReactSkyComponent } from "@blcklab/siriusx/adapters/react";
import { BRIGHT_STAR_CATALOG } from "@blcklab/siriusx/catalog/bright";

const SiriusXSky = createReactSkyComponent(React);

export function SkyPanel() {
  const options = React.useMemo(() => ({
    catalog: BRIGHT_STAR_CATALOG,
    observer: { latitudeDegrees: 14.5995, longitudeDegrees: 120.9842 },
    date: () => new Date(),
    showStarLabels: true,
  }), []);

  return (
    <SiriusXSky
      options={options}
      className="sky"
      style={{ minHeight: 500 }}
    />
  );
}
```

The wrapper creates and starts a Canvas controller after mount and destroys it on cleanup. It recreates the controller whenever the `options` object identity changes, so memoize options when repeated remounts are undesirable.

## Vue 3

```ts
import * as Vue from "vue";
import { createVueSkyComponent } from "@blcklab/siriusx/adapters/vue";

export const SiriusXSky = createVueSkyComponent(Vue);
```

Registration example:

```ts
app.component("SiriusXSky", SiriusXSky);
```

Template:

```vue
<SiriusXSky :options="skyOptions" />
```

The Vue wrapper creates and starts the Canvas controller on mount and destroys it before unmount.

## Adapter limitations

These initial wrappers intentionally expose only the Canvas `options` surface. They do not currently forward the controller, expose hit testing through component events, or perform granular reactive option updates. Applications that need those controls should mount `createCanvasSky()` directly inside their framework lifecycle.

## SSR

Importing the adapter modules does not touch the DOM immediately. Actual Canvas creation occurs during React effect or Vue mount lifecycle, so normal framework SSR is safe as long as the component is not executed in a non-browser custom runtime.
