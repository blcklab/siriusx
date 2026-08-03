import test from "node:test";
import assert from "node:assert/strict";
import { BRIGHT_STAR_CATALOG, findBrightStar } from "../../dist/catalog/bright.js";

test("bright catalog contains only fixed real catalog records", () => {
  assert.ok(BRIGHT_STAR_CATALOG.length >= 20);
  assert.equal(new Set(BRIGHT_STAR_CATALOG.map((star) => star.id)).size, BRIGHT_STAR_CATALOG.length);
  for (const star of BRIGHT_STAR_CATALOG) {
    assert.ok(star.id.startsWith("HIP "));
    assert.ok(star.rightAscensionDegrees >= 0 && star.rightAscensionDegrees < 360);
    assert.ok(star.declinationDegrees >= -90 && star.declinationDegrees <= 90);
    assert.ok(Number.isFinite(star.magnitude));
  }
});

test("catalog lookup resolves Sirius", () => {
  assert.equal(findBrightStar("sirius")?.id, "HIP 32349");
  assert.equal(findBrightStar("HIP 32349")?.name, "Sirius");
});
