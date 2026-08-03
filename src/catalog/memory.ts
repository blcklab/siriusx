import type { AsyncStarCatalog, CatalogQuery, CatalogStar, StarCatalog } from "../types.js";
import { angularSeparationDegrees } from "../core/astrometry.js";
import { validateCatalog } from "./validate.js";

function searchableText(star: CatalogStar): string {
  return [star.id, star.name, star.bayerDesignation, star.constellation, ...(star.aliases ?? [])].filter(Boolean).join(" ").toLocaleLowerCase();
}

export function createMemoryCatalog(stars: readonly CatalogStar[], options: { readonly validate?: boolean } = {}): StarCatalog {
  const catalog = Object.freeze(stars.map((star) => Object.freeze({ ...star, ...(star.aliases === undefined ? {} : { aliases: Object.freeze([...star.aliases]) }) })));
  if (options.validate ?? true) {
    const issues = validateCatalog(catalog).filter((issue) => !issue.message.startsWith("Negative parallaxes"));
    if (issues.length > 0) throw new RangeError(`Invalid star catalog: ${issues[0]?.field}: ${issues[0]?.message}`);
  }
  const lookup = new Map<string, CatalogStar>();
  for (const star of catalog) {
    for (const key of [star.id, star.name, star.bayerDesignation, ...(star.aliases ?? [])]) {
      if (key) lookup.set(key.trim().toLocaleLowerCase(), star);
    }
  }
  return {
    size: catalog.length,
    get(identifier: string): CatalogStar | undefined { return lookup.get(identifier.trim().toLocaleLowerCase()); },
    all(): readonly CatalogStar[] { return catalog; },
    query(query: CatalogQuery = {}): readonly CatalogStar[] {
      const text = query.text?.trim().toLocaleLowerCase();
      const magnitude = query.magnitudeLimit ?? Number.POSITIVE_INFINITY;
      const radius = query.radiusDegrees ?? 180;
      const limit = Math.max(0, Math.floor(query.limit ?? Number.POSITIVE_INFINITY));
      return catalog
        .filter((star) => star.magnitude <= magnitude)
        .filter((star) => text === undefined || searchableText(star).includes(text))
        .filter((star) => query.center === undefined || angularSeparationDegrees(star, query.center) <= radius)
        .sort((left, right) => left.magnitude - right.magnitude)
        .slice(0, limit);
    },
  };
}

export function createAsyncCatalog(catalog: StarCatalog): AsyncStarCatalog {
  return {
    async get(identifier: string): Promise<CatalogStar | undefined> { return catalog.get(identifier); },
    async query(query?: CatalogQuery): Promise<readonly CatalogStar[]> { return catalog.query(query); },
  };
}

export async function collectCatalog(source: AsyncIterable<CatalogStar> | Iterable<CatalogStar>): Promise<readonly CatalogStar[]> {
  const output: CatalogStar[] = [];
  for await (const star of source) output.push(star);
  return output;
}
