# Catalogs and catalog data

SiriusX separates astronomy algorithms from large datasets. Applications may supply any catalog that implements `CatalogStar`.

## `CatalogStar`

Required fields:

```ts
interface CatalogStar {
  id: string;
  rightAscensionDegrees: number;
  declinationDegrees: number;
  magnitude: number;
}
```

Optional fields include name, aliases, constellation, Bayer and Flamsteed designations, B−V color index, epoch, proper motion, parallax, radial velocity, and spectral type.

The default epoch is Julian year 2000 when `epochJulianYear` is absent.

## Validate a catalog

```ts
import { validateCatalog } from "@blcklab/siriusx/catalog";

const issues = validateCatalog(stars);
if (issues.length > 0) console.error(issues);
```

Validation checks:

- Stable non-empty ID.
- RA in `[0, 360)`.
- Declination in `[-90, 90]`.
- Finite magnitude and optional numeric astrometric fields.
- Duplicate IDs, case-insensitively.
- Negative parallax is reported as a non-physical-distance issue.

`createMemoryCatalog()` and `parseCatalogJson()` tolerate negative parallax records while still rejecting other validation issues. This permits raw catalog ingestion while ensuring distance calculations return `undefined` for non-positive parallax.

## In-memory catalog

```ts
import { createMemoryCatalog } from "@blcklab/siriusx/catalog";

const catalog = createMemoryCatalog(stars);
const sirius = catalog.get("sirius");
const results = catalog.query({
  text: "alpha",
  magnitudeLimit: 6,
  center: { rightAscensionDegrees: 100, declinationDegrees: -15 },
  radiusDegrees: 20,
  limit: 50,
});
```

Lookup keys include ID, name, Bayer designation, and aliases. Matching is trimmed and case-insensitive.

Queries can combine:

- Substring text search across ID, name, Bayer designation, constellation, and aliases.
- Apparent-magnitude limit.
- Angular cone search.
- Result limit.

Results are sorted brightest first. `all()` returns the immutable catalog snapshot.

## Async and streaming catalogs

```ts
import {
  createAsyncCatalog,
  collectCatalog,
} from "@blcklab/siriusx/catalog";

const asyncCatalog = createAsyncCatalog(catalog);
const match = await asyncCatalog.get("HIP 32349");

const records = await collectCatalog(streamOfStars);
```

`createAsyncCatalog()` wraps a synchronous `StarCatalog`. `collectCatalog()` consumes either `Iterable<CatalogStar>` or `AsyncIterable<CatalogStar>`.

## JSON catalogs

```ts
import {
  parseCatalogJson,
  stringifyCatalogJson,
} from "@blcklab/siriusx/catalog";

const json = stringifyCatalogJson(stars, 2);
const restored = parseCatalogJson(json);
```

The JSON root must be an array. Validation is enabled by default and can be disabled only for controlled ingestion workflows:

```ts
parseCatalogJson(json, { validate: false });
```

## Packed typed-array representation

```ts
import { packCatalog, unpackCatalog } from "@blcklab/siriusx/catalog";

const packed = packCatalog(stars);
const restored = unpackCatalog(packed);
```

`PackedCatalog` stores frequently used numeric fields in typed arrays. Missing optional numbers are represented internally as `NaN` and restored as `undefined`.

The packed format preserves IDs, names, coordinates, magnitude, B−V, proper motions, parallax, and radial velocity. It does not preserve aliases, constellation metadata, designations, epoch, or spectral type; keep those separately when required.

## Bundled bright catalog

```ts
import {
  BRIGHT_STAR_CATALOG,
  findBrightStar,
} from "@blcklab/siriusx/catalog/bright";

const vega = findBrightStar("Vega");
```

The bundled catalog is intentionally compact and suited to examples, tests, and minimal visualizations. It is not a complete naked-eye, Hipparcos, Tycho, or Gaia catalog.

## Large-catalog recommendations

- Filter by magnitude before observation when possible.
- Use `accuracy: "fast"` for large interactive maps.
- Store large catalogs outside the JavaScript bundle.
- Retain source, revision, units, and licensing metadata.
- Spatially partition very large catalogs before passing subsets to `observeCatalog()`.
