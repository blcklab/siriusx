import { clamp } from "./angles.js";

function channel(value: number): string {
  return Math.round(clamp(value, 0, 255)).toString(16).padStart(2, "0");
}

/** Approximate display color from a stellar B−V color index. */
export function colorIndexBvToCss(colorIndexBv: number | undefined): string {
  if (colorIndexBv === undefined || !Number.isFinite(colorIndexBv)) {
    return "#ffffff";
  }
  const bv = clamp(colorIndexBv, -0.4, 2.0);
  let red: number;
  let green: number;
  let blue: number;

  if (bv < 0) {
    red = 155 + 100 * (bv + 0.4) / 0.4;
    green = 176 + 79 * (bv + 0.4) / 0.4;
    blue = 255;
  } else if (bv < 0.4) {
    red = 255;
    green = 255;
    blue = 255 - 70 * bv / 0.4;
  } else if (bv < 1.5) {
    red = 255;
    green = 255 - 105 * (bv - 0.4) / 1.1;
    blue = 185 - 120 * (bv - 0.4) / 1.1;
  } else {
    red = 255;
    green = 150 - 55 * (bv - 1.5) / 0.5;
    blue = 65 - 25 * (bv - 1.5) / 0.5;
  }
  return `#${channel(red)}${channel(green)}${channel(blue)}`;
}
