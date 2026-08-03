import { spawnSync } from "node:child_process";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const command = process.platform === "win32" ? "tsc.cmd" : "tsc";

function run(project) {
  const result = spawnSync(command, ["-p", project], {
    cwd: root,
    encoding: "utf8",
    shell: false,
  });
  if (result.status !== 0) {
    process.stdout.write(result.stdout ?? "");
    process.stderr.write(result.stderr ?? "");
    throw new Error(`TypeScript build failed for ${project}.`);
  }
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(target));
    else files.push(target);
  }
  return files;
}

await rm(path.join(root, "dist"), { recursive: true, force: true });
await rm(path.join(root, ".tmp"), { recursive: true, force: true });
run("tsconfig.build.esm.json");
run("tsconfig.build.cjs.json");

const cjsRoot = path.join(root, ".tmp", "cjs");
for (const file of await walk(cjsRoot)) {
  if (!file.endsWith(".js")) continue;
  const relative = path.relative(cjsRoot, file).replace(/\.js$/u, ".cjs");
  const destination = path.join(root, "dist", relative);
  let source = await readFile(file, "utf8");
  source = source.replace(/require\((['"])([^'"]+)\.js\1\)/gu, 'require($1$2.cjs$1)');
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, source);
}

await rm(path.join(root, ".tmp"), { recursive: true, force: true });
console.log("Built ESM, CommonJS, and declarations.");
