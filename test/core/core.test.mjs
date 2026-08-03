import test from "node:test";
import assert from "node:assert/strict";
import {
  atmosphericRefractionDegrees,
  createSky,
  earthRotationAngle,
  equatorialToHorizontal,
  greenwichMeanSiderealTime,
  julianDate,
  observeStar,
  precessionMatrixIau2006,
  propagateProperMotion,
} from "../../dist/core/index.js";

const close = (actual, expected, tolerance, message) => assert.ok(Math.abs(actual - expected) <= tolerance, `${message}: ${actual} vs ${expected}`);

test("Julian Date matches J2000.0", () => {
  assert.equal(julianDate(new Date("2000-01-01T12:00:00.000Z")), 2451545);
});

test("IAU Earth Rotation Angle matches SOFA reference", () => {
  close(earthRotationAngle(2400000.5 + 54388.0), 0.4022837240028158, 1e-12, "ERA");
});

test("IAU 2006 GMST matches SOFA reference", () => {
  close(greenwichMeanSiderealTime(2400000.5 + 53736.0, 2400000.5 + 53736.0), 1.7541749718700912 * 180 / Math.PI, 1e-9, "GMST");
});

test("IAU 2006 precession matrix matches SOFA reference", () => {
  const matrix = precessionMatrixIau2006(2400000.5 + 50123.9999);
  const expected = [
    [0.9999995505176007, 0.0008695404617348209, 0.0003779735201865589],
    [-0.0008695404723772031, 0.9999996219496027, -0.000000136175249708027],
    [-0.0003779734957034089, -0.000000192488084789445, 0.9999999285679972],
  ];
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      close(matrix[row][column], expected[row][column], 2e-15, `matrix ${row},${column}`);
    }
  }
});

test("equatorial coordinate on meridian at equator reaches zenith", () => {
  const result = equatorialToHorizontal(
    { rightAscensionDegrees: 120, declinationDegrees: 0 },
    { latitudeDegrees: 0, longitudeDegrees: 0 },
    120,
  );
  close(result.altitudeDegrees, 90, 1e-10, "altitude");
});

test("proper motion propagation is deterministic and physical", () => {
  const sirius = { id: "HIP 32349", magnitude: -1.46, rightAscensionDegrees: 101.28715533, declinationDegrees: -16.71611586, epochJulianYear: 2000, properMotionRaMasPerYear: -546.01, properMotionDecMasPerYear: -1223.07 };
  const position = propagateProperMotion(sirius, new Date("2010-01-01T12:00:00Z"));
  assert.ok(position.rightAscensionDegrees < sirius.rightAscensionDegrees);
  assert.ok(position.declinationDegrees < sirius.declinationDegrees);
});

test("refraction is positive near the horizon and negligible at zenith", () => {
  assert.ok(atmosphericRefractionDegrees(0) > 0.4);
  assert.equal(atmosphericRefractionDegrees(90), 0);
});

test("observeStar returns real horizontal coordinates", () => {
  const star = { id: "test", magnitude: 1, rightAscensionDegrees: 0, declinationDegrees: 0 };
  const observed = observeStar(star, { latitudeDegrees: 14.5995, longitudeDegrees: 120.9842 }, { date: new Date("2026-08-01T00:00:00Z"), applyRefraction: false });
  assert.ok(Number.isFinite(observed.altitudeDegrees));
  assert.ok(observed.azimuthDegrees >= 0 && observed.azimuthDegrees < 360);
});

test("createSky owns no browser state and cleans its catalog", () => {
  const sky = createSky({ catalog: [{ id: "x", magnitude: 1, rightAscensionDegrees: 0, declinationDegrees: 0 }], observer: { latitudeDegrees: 0, longitudeDegrees: 0 }, date: new Date("2026-01-01T00:00:00Z") });
  assert.equal(sky.getFrame().stars.length, 1);
  sky.destroy();
  assert.equal(sky.destroyed, true);
  assert.equal(sky.getFrame().stars.length, 0);
});
