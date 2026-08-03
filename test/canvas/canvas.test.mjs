import test from "node:test";
import assert from "node:assert/strict";
import { createCanvasSky } from "../../dist/canvas/index.js";
import { BRIGHT_STAR_CATALOG } from "../../dist/catalog/bright.js";
import { createEnvironment } from "../helpers.mjs";

test("canvas adapter renders real catalog stars and cleans resources", () => {
  const env = createEnvironment();
  const controller = createCanvasSky(env.host, {
    catalog: BRIGHT_STAR_CATALOG,
    observer: { latitudeDegrees: 14.5995, longitudeDegrees: 120.9842 },
    date: new Date("2026-08-01T00:00:00Z"),
  });
  assert.equal(env.host.children.length, 1);
  assert.ok(controller.canvas.context.calls.some((call) => call[0] === "arc"));
  controller.start();
  controller.start();
  assert.equal(env.timers.size, 1);
  controller.stop();
  assert.equal(env.timers.size, 0);
  controller.destroy();
  assert.equal(controller.destroyed, true);
  assert.equal(env.host.children.length, 0);
  assert.equal(env.observers[0].disconnected, true);
});
