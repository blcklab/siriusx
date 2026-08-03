import type { ConstellationLine } from "./types.js";

/** Conventional line figures for the bundled bright-star demonstration set. Lines are cultural display aids, not IAU boundaries. */
export const CONSTELLATION_LINES: readonly ConstellationLine[] = Object.freeze([
  { constellation: "Ori", from: "HIP 24436", to: "HIP 25336" },
  { constellation: "Ori", from: "HIP 25336", to: "HIP 27989" },
]);

export function getConstellationLines(abbreviation: string): readonly ConstellationLine[] {
  const normalized = abbreviation.trim().toLocaleLowerCase();
  return CONSTELLATION_LINES.filter((line) => line.constellation.toLocaleLowerCase() === normalized);
}
