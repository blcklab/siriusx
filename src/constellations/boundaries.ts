import type { EquatorialCoordinate } from "../types.js";
import type { ConstellationBoundary } from "./types.js";

/** Parses `RAdeg DEdeg ABBR` rows such as CDS VizieR VI/49 bound_20 data. */
export function parseConstellationBoundaryText(text: string): readonly ConstellationBoundary[] {
  const groups = new Map<string, { rightAscensionDegrees: number; declinationDegrees: number }[]>();
  for (const raw of text.split(/\r?\n/u)) {
    const line = raw.trim();
    if (line === "" || line.startsWith("#")) continue;
    const match = line.match(/^([+-]?\d+(?:\.\d+)?)\s+([+-]?\d+(?:\.\d+)?)\s+([A-Za-z]{3})/u);
    if (match === null) continue;
    const ra = Number(match[1]); const dec = Number(match[2]); const abbreviation = match[3];
    if (abbreviation === undefined || !Number.isFinite(ra) || !Number.isFinite(dec)) continue;
    const points = groups.get(abbreviation) ?? [];
    points.push({ rightAscensionDegrees: ra, declinationDegrees: dec });
    groups.set(abbreviation, points);
  }
  return [...groups].map(([constellation, points]) => ({ constellation, points }));
}

function unwrap(points: readonly EquatorialCoordinate[], reference: number): readonly { x: number; y: number }[] {
  return points.map((point) => {
    let x = point.rightAscensionDegrees;
    while (x - reference > 180) x -= 360;
    while (x - reference < -180) x += 360;
    return { x, y: point.declinationDegrees };
  });
}

function contains(boundary: ConstellationBoundary, coordinate: EquatorialCoordinate): boolean {
  if (boundary.points.length < 3) return false;
  const points = unwrap(boundary.points, coordinate.rightAscensionDegrees);
  let inside = false;
  for (let index = 0, previous = points.length - 1; index < points.length; previous = index, index += 1) {
    const a = points[index]; const b = points[previous];
    if (a === undefined || b === undefined) continue;
    const intersects = ((a.y > coordinate.declinationDegrees) !== (b.y > coordinate.declinationDegrees))
      && coordinate.rightAscensionDegrees < (b.x - a.x) * (coordinate.declinationDegrees - a.y) / (b.y - a.y) + a.x;
    if (intersects) inside = !inside;
  }
  return inside;
}

export function createConstellationBoundaryResolver(boundaries: readonly ConstellationBoundary[]): (coordinate: EquatorialCoordinate) => string | undefined {
  const frozen = [...boundaries];
  return (coordinate) => frozen.find((boundary) => contains(boundary, coordinate))?.constellation;
}
