# Practical recipes

## Find the brightest visible stars

```ts
const frame = createSky({
  catalog,
  observer,
  date,
  accuracy: "visual",
  magnitudeLimit: 4,
  horizonLimitDegrees: 20,
}).getFrame();

const brightest = frame.stars.slice(0, 10);
```

`observeCatalog()` and `createSky()` sort stars by increasing magnitude.

## Get Sirius rise and set

```ts
import { findBrightStar } from "@blcklab/siriusx/catalog/bright";
import { calculateRiseSetTransit } from "@blcklab/siriusx/observation";

const sirius = findBrightStar("Sirius");
if (!sirius) throw new Error("Missing Sirius");

const events = calculateRiseSetTransit({
  star: sirius,
  observer,
  date,
});
```

## Find when a star stays above 30 degrees

```ts
const windows = calculateVisibilityWindows({
  star,
  observer,
  start,
  end,
  minimumAltitudeDegrees: 30,
  stepMinutes: 5,
});
```

## Calculate Moonrise for the upper limb

```ts
const moonEvents = calculateSolarSystemEvents({
  body: "moon",
  observer,
  date,
  limb: "upper",
  refraction: "standard",
});
```

## Render the same frame in SVG and WebGL

```ts
const frame = sky.getFrame();
const svg = renderSkySvg(frame, { width: 600, height: 600 });
const cloud = buildWebGlPointCloud(frame, { width: 600, height: 600 });
```

## Use live Earth-orientation data supplied by your app

```ts
const provider = createEarthOrientationTable(records);
const earthOrientation = provider.get(date);

const observed = observeStar(star, observer, {
  date,
  accuracy: "observational",
  earthOrientation,
});
```

## Use a transparent Canvas over a page

```ts
const map = createCanvasSky(host, {
  catalog,
  observer,
  background: null,
  showGrid: false,
  showCardinalLabels: false,
});
```

## Convert RA/Dec to galactic coordinates

```ts
const galactic = equatorialToGalactic({
  rightAscensionDegrees: 266.4051,
  declinationDegrees: -28.936175,
});
```

## Query a catalog around a coordinate

```ts
const nearby = memoryCatalog.query({
  center: target,
  radiusDegrees: 5,
  magnitudeLimit: 10,
  limit: 100,
});
```

## Observe every planet

```ts
const planets = [
  "mercury", "venus", "mars", "jupiter",
  "saturn", "uranus", "neptune",
] as const;

const observations = planets.map((body) =>
  observeSolarSystemBody(body, observer, date),
);
```
