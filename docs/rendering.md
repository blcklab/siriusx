# Draw a sky map

Use Canvas for an interactive browser map, SVG for an image you can save, or WebGL point buffers for your own renderer. All three use the same sky projection.

## Canvas

Give the host a width and height before creating the map.

```html
<div id="sky" style="width: 100%; height: 480px;"></div>
```

```ts
import { createCanvasSky } from "@blcklab/siriusx/canvas";
import { BRIGHT_STAR_CATALOG } from "@blcklab/siriusx/catalog/bright";

const host = document.querySelector<HTMLElement>("#sky");
if (!host) throw new Error("Missing sky container");

const map = createCanvasSky(host, {
  catalog: BRIGHT_STAR_CATALOG,
  observer: { latitudeDegrees: 14.5995, longitudeDegrees: 120.9842 },
  date: new Date("2026-12-06T14:00:00Z"),
  projection: "stereographic",
  showStarLabels: true,
});
```

The map draws on creation. Pass a `Date` for a fixed sky or `date: () => new Date()` and call `map.start()` for a live view. The timer defaults to one second. Use `map.stop()` to pause or `map.destroy()` when removing the map. An existing Canvas is reused. For other hosts, `destroy()` removes the generated element.

- `map.setView({ zoom: 1.5, rotationDegrees: 30 })` changes the view.
- `map.hitTest(x, y)` finds the nearest rendered star within eight CSS pixels by default. Pass coordinates relative to the Canvas.
- Set `background: null` for a transparent map, or pass `constellationLines` to draw segments between stars that are visible in the frame.
- The renderer resizes with its host by default and caps the device pixel ratio at `2`.
- Canvas uses the default stellar accuracy. Use a core sky frame for custom Earth-orientation input or accuracy modes.

## SVG

```ts
import { renderSkySvg } from "@blcklab/siriusx/svg";

const svg = renderSkySvg(frame, {
  width: 800,
  height: 800,
  projection: "stereographic",
  showLabels: true,
});
```

Pass a frame from `sky.getFrame()`. The function returns a complete SVG string, including an ID and title for each star. You can write it to a file in Node.js or use it as an image in the browser. Set `background: null` to omit the background rectangle.

## WebGL

```ts
import { buildWebGlPointCloud } from "@blcklab/siriusx/webgl";

const cloud = buildWebGlPointCloud(frame, {
  width: 800,
  height: 800,
  projection: "stereographic",
});
```

The result contains normalized two-dimensional `positions`, magnitude-based `sizes`, normalized RGB `colors`, and matching star `ids`. Only stars visible in the projection are included. Your application owns the WebGL context, buffers, shaders, and draw loop.

## Projections

Canvas, SVG, and WebGL default to `azimuthal-equidistant`. They also support `stereographic` and `orthographic`. The zenith sits at the center, the horizon at the outer edge, and north at the top at zero rotation.

## React and Vue

Pass your framework runtime to the adapter factory.

```ts
import React from "react";
import { createReactSkyComponent, type ReactSkyProps } from "@blcklab/siriusx/adapters/react";

export const SiriusXSky = createReactSkyComponent(React) as React.ComponentType<ReactSkyProps>;
```

Pass `options` to the React component and give it a height through `style` or `className`. Keep the options object stable with `useMemo()` to avoid recreating the map on rerender.

```ts
import * as Vue from "vue";
import { createVueSkyComponent } from "@blcklab/siriusx/adapters/vue";

export const SiriusXSky = createVueSkyComponent(Vue);
```

In Vue, give `<SiriusXSky :options="skyOptions" />` a height with CSS. The adapter reads options on mount. For hit testing or live option updates, create the Canvas controller in your component's browser lifecycle and destroy it on unmount.
