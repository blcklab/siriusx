import { gzipSync } from "node:zlib";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const budgets=new Map([
  ["dist/index.js",13_000],
  ["dist/core/index.js",13_000],
  ["dist/catalog/index.js",8_000],
  ["dist/catalog/bright.js",3_000],
  ["dist/observation/index.js",10_000],
  ["dist/constellations/index.js",8_000],
  ["dist/solar-system/index.js",12_000],
  ["dist/canvas/index.js",15_000],
  ["dist/svg/index.js",12_000],
  ["dist/webgl/index.js",8_000],
  ["dist/adapters/react.js",16_000],
  ["dist/adapters/vue.js",16_000],
]);
async function collect(entry,seen=new Set()){const abs=path.join(root,entry);if(seen.has(abs))return"";seen.add(abs);const src=await readFile(abs,"utf8");let deps="";for(const m of src.matchAll(/(?:from\s*|import\s*)["']([^"']+)["']/gu)){if(m[1]?.startsWith(".")){deps+=await collect(path.relative(root,path.resolve(path.dirname(abs),m[1])),seen)}}return deps+src}
let fail=false;for(const [entry,budget] of budgets){const bytes=gzipSync(await collect(entry),{level:9}).byteLength;console.log(`${bytes<=budget?"PASS":"FAIL"} ${entry}: ${bytes} B gzip / ${budget} B`);fail||=bytes>budget}if(fail)process.exitCode=1;
