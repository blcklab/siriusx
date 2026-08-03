import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateSolarSystemEvents,
  moonPosition,
  observeSolarSystemBody,
} from "../../dist/solar-system/index.js";

const close = (actual, expected, tolerance, label) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} vs ${expected}`);
};

const secondsBetween = (actual, expectedIso) => Math.abs(
  actual.getTime() - new Date(expectedIso).getTime(),
) / 1_000;

// Swiss Ephemeris/Moshier reference fixture, 2026-08-01 00:00 UTC,
// Manila (14.5995 N, 120.9842 E, 10 m). The tolerance is intentionally
// wider than the reference engine because SiriusX uses a compact lunar series.
test("Moon observation applies full topocentric vector parallax", () => {
  const date = new Date("2026-08-01T00:00:00Z");
  const observer = {
    latitudeDegrees: 14.5995,
    longitudeDegrees: 120.9842,
    elevationMeters: 10,
  };
  const observed = observeSolarSystemBody("moon", observer, date, {
    applyRefraction: false,
  });

  assert.ok(observed.correctionsApplied.includes("topocentric-vector-parallax"));
  assert.ok(Math.abs(
    observed.topocentricEquatorial.rightAscensionDegrees
      - observed.geocentricEquatorial.rightAscensionDegrees,
  ) > 0.5);
  close(observed.topocentricEquatorial.rightAscensionDegrees, 336.80857245, 0.04, "topocentric RA");
  close(observed.topocentricEquatorial.declinationDegrees, -8.93125124, 0.04, "topocentric Dec");
  close(observed.geometricAltitudeDegrees, -5.87878422, 0.08, "topocentric altitude");
  close(observed.azimuthDegrees, 262.27272820, 0.08, "topocentric azimuth");
});

test("corrected compact lunar model improves distance, size, and phase geometry", () => {
  const moon = moonPosition(new Date("2026-08-01T00:00:00Z"));
  const distanceKm = moon.distanceAu * 149_597_870.7;
  close(distanceKm, 392_324.055, 800, "Moon distance km");
  close(moon.illuminatedFraction, 0.94425356, 0.004, "illuminated fraction");
  assert.ok((moon.angularDiameterArcseconds ?? 0) > 1_700);
  assert.ok((moon.angularDiameterArcseconds ?? 0) < 2_100);
});

test("Moon events distinguish center and upper-limb crossings", () => {
  const input = {
    body: "moon",
    observer: {
      latitudeDegrees: 51.4779,
      longitudeDegrees: 0,
      elevationMeters: 46,
    },
    date: new Date("2026-08-01T00:00:00Z"),
  };
  const center = calculateSolarSystemEvents({
    ...input,
    limb: "center",
    refraction: "standard",
  });
  const upper = calculateSolarSystemEvents({
    ...input,
    limb: "upper",
    refraction: "standard",
  });

  assert.ok(center.rise && center.set && center.transit);
  assert.ok(upper.rise && upper.set && upper.transit);
  assert.ok(secondsBetween(center.rise, "2026-08-01T20:49:02.537Z") < 20);
  assert.ok(secondsBetween(center.set, "2026-08-01T07:28:00.158Z") < 20);
  assert.ok(secondsBetween(upper.rise, "2026-08-01T20:47:22.654Z") < 20);
  assert.ok(secondsBetween(upper.set, "2026-08-01T07:29:45.446Z") < 20);
  assert.ok(upper.rise.getTime() < center.rise.getTime());
  assert.ok(upper.set.getTime() > center.set.getTime());
});

test("topocentric correction is also applied to the Sun", () => {
  const observed = observeSolarSystemBody(
    "sun",
    { latitudeDegrees: 14.5995, longitudeDegrees: 120.9842, elevationMeters: 10 },
    new Date("2026-08-01T00:00:00Z"),
    { applyRefraction: false },
  );
  close(observed.geometricAltitudeDegrees, 31.97700072, 0.02, "Sun altitude");
  close(observed.azimuthDegrees, 77.58030318, 0.02, "Sun azimuth");
  assert.ok(observed.horizontalParallaxDegrees > 0);
  assert.ok(observed.horizontalParallaxDegrees < 0.01);
});
