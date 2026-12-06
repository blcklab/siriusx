# Recipes

## Find the brightest visible stars

```ts
import { createSky } from "@blcklab/siriusx";
import { BRIGHT_STAR_CATALOG } from "@blcklab/siriusx/catalog/bright";

const sky = createSky({
  catalog: BRIGHT_STAR_CATALOG,
  observer: { latitudeDegrees: 14.5995, longitudeDegrees: 120.9842 },
  date: new Date("2026-12-06T14:00:00Z"),
  horizonLimitDegrees: 20,
});

const brightest = sky.getFrame().stars.slice(0, 10);
```

Frames are sorted brightest first. Here the frame only includes stars at least `20°` above the horizon.

## Save that sky as an SVG

Reusing `sky` from the previous recipe, run this in Node.js.

```ts
import { writeFile } from "node:fs/promises";
import { renderSkySvg } from "@blcklab/siriusx/svg";

const svg = renderSkySvg(sky.getFrame(), { showLabels: true });
await writeFile("sky.svg", svg, "utf8");
```

## Convert RA and declination to galactic coordinates

```ts
import { equatorialToGalactic } from "@blcklab/siriusx";

const galactic = equatorialToGalactic({
  rightAscensionDegrees: 266.4051,
  declinationDegrees: -28.936175,
});
```

Both the input and output angles are in degrees.

## Find a good evening to observe

Calculate [visibility windows](observation.md#visibility-windows) above your target altitude, then compare them with [astronomical twilight](solar-system.md#twilight). Use a visibility interval that spans your local night, even if it crosses midnight UTC.
