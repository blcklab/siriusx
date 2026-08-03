import type { CatalogStar, CatalogValidationIssue } from "../types.js";

export function validateCatalogStar(star: CatalogStar, index = 0): readonly CatalogValidationIssue[] {
  const issues: CatalogValidationIssue[] = [];
  const add = (field: string, message: string): void => { issues.push({ index, ...(star.id ? { id: star.id } : {}), field, message }); };
  if (typeof star.id !== "string" || star.id.trim() === "") add("id", "A non-empty stable identifier is required.");
  if (!Number.isFinite(star.rightAscensionDegrees) || star.rightAscensionDegrees < 0 || star.rightAscensionDegrees >= 360) add("rightAscensionDegrees", "Right ascension must be finite and in [0, 360).");
  if (!Number.isFinite(star.declinationDegrees) || star.declinationDegrees < -90 || star.declinationDegrees > 90) add("declinationDegrees", "Declination must be finite and in [-90, 90].");
  if (!Number.isFinite(star.magnitude)) add("magnitude", "Magnitude must be finite.");
  for (const field of ["properMotionRaMasPerYear", "properMotionDecMasPerYear", "parallaxMas", "radialVelocityKmPerSecond", "colorIndexBv"] as const) {
    const value = star[field];
    if (value !== undefined && !Number.isFinite(value)) add(field, `${field} must be finite when provided.`);
  }
  if (star.parallaxMas !== undefined && star.parallaxMas < 0) add("parallaxMas", "Negative parallaxes may be retained from raw catalogs, but cannot produce a physical distance.");
  return issues;
}

export function validateCatalog(catalog: readonly CatalogStar[]): readonly CatalogValidationIssue[] {
  const issues = catalog.flatMap((star, index) => validateCatalogStar(star, index));
  const seen = new Map<string, number>();
  catalog.forEach((star, index) => {
    const normalized = star.id.trim().toLocaleLowerCase();
    const previous = seen.get(normalized);
    if (previous !== undefined) issues.push({ index, id: star.id, field: "id", message: `Duplicate identifier; first seen at index ${previous}.` });
    else seen.set(normalized, index);
  });
  return issues;
}
