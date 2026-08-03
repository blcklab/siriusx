import type { CatalogStar } from "../types.js";

export interface PackedCatalog {
  readonly ids: readonly string[];
  readonly names: readonly (string | null)[];
  readonly rightAscensionDegrees: Float64Array;
  readonly declinationDegrees: Float64Array;
  readonly magnitudes: Float32Array;
  readonly colorIndicesBv: Float32Array;
  readonly properMotionRaMasPerYear: Float32Array;
  readonly properMotionDecMasPerYear: Float32Array;
  readonly parallaxesMas: Float32Array;
  readonly radialVelocitiesKmPerSecond: Float32Array;
}

const missing = Number.NaN;

export function packCatalog(catalog: readonly CatalogStar[]): PackedCatalog {
  const length = catalog.length;
  const ids: string[] = [];
  const names: (string | null)[] = [];
  const ra = new Float64Array(length);
  const dec = new Float64Array(length);
  const magnitude = new Float32Array(length);
  const bv = new Float32Array(length);
  const pmRa = new Float32Array(length);
  const pmDec = new Float32Array(length);
  const parallax = new Float32Array(length);
  const radialVelocity = new Float32Array(length);
  catalog.forEach((star, index) => {
    ids.push(star.id); names.push(star.name ?? null);
    ra[index] = star.rightAscensionDegrees; dec[index] = star.declinationDegrees; magnitude[index] = star.magnitude;
    bv[index] = star.colorIndexBv ?? missing; pmRa[index] = star.properMotionRaMasPerYear ?? missing;
    pmDec[index] = star.properMotionDecMasPerYear ?? missing; parallax[index] = star.parallaxMas ?? missing;
    radialVelocity[index] = star.radialVelocityKmPerSecond ?? missing;
  });
  return { ids, names, rightAscensionDegrees: ra, declinationDegrees: dec, magnitudes: magnitude, colorIndicesBv: bv, properMotionRaMasPerYear: pmRa, properMotionDecMasPerYear: pmDec, parallaxesMas: parallax, radialVelocitiesKmPerSecond: radialVelocity };
}

function optional(value: number): number | undefined { return Number.isNaN(value) ? undefined : value; }

export function unpackCatalog(packed: PackedCatalog): readonly CatalogStar[] {
  return packed.ids.map((id, index) => {
    const name = packed.names[index];
    const bv = optional(packed.colorIndicesBv[index] ?? missing);
    const pmRa = optional(packed.properMotionRaMasPerYear[index] ?? missing);
    const pmDec = optional(packed.properMotionDecMasPerYear[index] ?? missing);
    const parallax = optional(packed.parallaxesMas[index] ?? missing);
    const radialVelocity = optional(packed.radialVelocitiesKmPerSecond[index] ?? missing);
    return {
      id,
      ...(name === null || name === undefined ? {} : { name }),
      rightAscensionDegrees: packed.rightAscensionDegrees[index] ?? 0,
      declinationDegrees: packed.declinationDegrees[index] ?? 0,
      magnitude: packed.magnitudes[index] ?? 0,
      ...(bv === undefined ? {} : { colorIndexBv: bv }),
      ...(pmRa === undefined ? {} : { properMotionRaMasPerYear: pmRa }),
      ...(pmDec === undefined ? {} : { properMotionDecMasPerYear: pmDec }),
      ...(parallax === undefined ? {} : { parallaxMas: parallax }),
      ...(radialVelocity === undefined ? {} : { radialVelocityKmPerSecond: radialVelocity }),
    };
  });
}
