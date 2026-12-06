# Star catalogs

Start with `BRIGHT_STAR_CATALOG` from `@blcklab/siriusx/catalog/bright`. It contains a small set of real bright stars for examples and simple maps. Use `findBrightStar("Vega")` for a single record or supply your own catalog for wider coverage.

## Add your own stars

Each `CatalogStar` needs an ID, right ascension and declination in decimal degrees, and apparent magnitude. Smaller magnitudes mean brighter stars.

```ts
import { createMemoryCatalog, validateCatalog } from "@blcklab/siriusx/catalog";

const stars = [
  {
    id: "HIP 32349",
    name: "Sirius",
    rightAscensionDegrees: 101.28715533,
    declinationDegrees: -16.71611586,
    magnitude: -1.46,
  },
];

console.log(validateCatalog(stars));
const catalog = createMemoryCatalog(stars);
const sirius = catalog.get("Sirius");
```

You can add aliases, designations, constellation, color, epoch, proper motion, parallax, radial velocity, and spectral type. The epoch defaults to J2000.0. Keep source and license information with the dataset. See [data sources](accuracy-and-data.md).

Validation checks ID uniqueness, coordinates, and finite numeric fields. `createMemoryCatalog()` and `parseCatalogJson()` accept negative measured parallax. SiriusX calculates distance only from positive parallax.

## Look up and filter stars

`get()` matches an ID, name, Bayer designation, or alias after trimming whitespace and ignoring case. `query()` supports partial text, magnitude, an angular radius, and a maximum result count. Results come back brightest first.

```ts
const nearby = catalog.query({
  center: { rightAscensionDegrees: 100, declinationDegrees: -15 },
  radiusDegrees: 20,
  magnitudeLimit: 6,
  limit: 50,
});
```

Use `catalog.all()` to pass the catalog's read-only array to `createSky()`.

## Read, stream, or pack a catalog

| Task | API |
|---|---|
| Read or write a JSON array of stars | `parseCatalogJson()` and `stringifyCatalogJson()` |
| Use a promise-based lookup interface | `createAsyncCatalog()` |
| Collect records from a stream | `collectCatalog()` accepts an iterable or async iterable |
| Store common numeric fields in typed arrays | `packCatalog()` and `unpackCatalog()` |

Keep aliases, designations, constellation, epoch, and spectral type separately or use JSON when you need those fields. Packed catalogs retain IDs, names, coordinates, magnitudes, B−V, proper motion, parallax, and radial velocity.

For a large catalog, load or query a subset before calling `observeCatalog()`. For a coarse view with fewer corrections, use `accuracy: "fast"`.
