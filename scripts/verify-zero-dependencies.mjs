import { readFile } from "node:fs/promises";

const packageJson = JSON.parse(
  await readFile(new URL("../package.json", import.meta.url), "utf8"),
);
const dependencies = Object.keys(packageJson.dependencies ?? {});

if (dependencies.length > 0) {
  throw new Error(`Runtime dependencies are forbidden: ${dependencies.join(", ")}`);
}

console.log("Zero runtime dependencies verified.");
