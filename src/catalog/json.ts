import type { CatalogStar } from "../types.js";
import { validateCatalog } from "./validate.js";

export function parseCatalogJson(json: string, options: { readonly validate?: boolean } = {}): readonly CatalogStar[] {
  const parsed: unknown = JSON.parse(json);
  if (!Array.isArray(parsed)) throw new TypeError("A SiriusX JSON catalog must be an array.");
  const catalog = parsed as CatalogStar[];
  if (options.validate ?? true) {
    const issues = validateCatalog(catalog).filter((issue) => !issue.message.startsWith("Negative parallaxes"));
    if (issues.length > 0) throw new RangeError(`Invalid star catalog JSON: ${issues[0]?.field}: ${issues[0]?.message}`);
  }
  return catalog;
}

export function stringifyCatalogJson(catalog: readonly CatalogStar[], space = 0): string {
  return JSON.stringify(catalog, null, space);
}
