# Interactive examples

Open this repository in Scriptoria to run and edit SiriusX examples. The playground configuration lives in [`.scriptoria/playground.json`](../.scriptoria/playground.json).

Try finding Sirius, changing the observer's time or location, or comparing the Canvas, SVG, and WebGL sky maps. The star examples use catalog coordinates, so the same observer and time give the same sky.

```javascript playground
return module.observeStar(
  {
    id: "HIP 32349",
    name: "Sirius",
    rightAscensionDegrees: 101.28715533,
    declinationDegrees: -16.71611586,
    magnitude: -1.46,
  },
  { latitudeDegrees: 14.5995, longitudeDegrees: 120.9842 },
  { date: new Date("2026-12-06T14:00:00Z") },
)
```

To run examples in your own project, follow [Getting started](getting-started.md).
