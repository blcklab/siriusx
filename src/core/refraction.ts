import type { Atmosphere } from "../types.js";
import { degreesToRadians } from "./angles.js";

/** Bennett atmospheric-refraction approximation for visual elevations. */
export function atmosphericRefractionDegrees(
  geometricAltitudeDegrees: number,
  atmosphere: Atmosphere = {},
): number {
  if (!Number.isFinite(geometricAltitudeDegrees) || geometricAltitudeDegrees < -1 || geometricAltitudeDegrees >= 90) {
    return 0;
  }
  const pressure = atmosphere.pressureHpa ?? 1_010;
  const temperature = atmosphere.temperatureCelsius ?? 10;
  const argument = geometricAltitudeDegrees + 10.3 / (geometricAltitudeDegrees + 5.11);
  const arcminutes = 1.02 / Math.tan(degreesToRadians(argument));
  return arcminutes / 60 * (pressure / 1_010) * (283 / (273 + temperature));
}
