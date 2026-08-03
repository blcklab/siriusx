import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
async function walk(dir){const out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())out.push(...await walk(p));else if(e.name.endsWith(".ts"))out.push(p)}return out}
for(const file of await walk(path.join(root,"src"))){const source=await readFile(file,"utf8");for(const forbidden of ["Math.random(","createShootingStars","createParallax","twinkleSpeed","generateStars"]){if(source.includes(forbidden))throw new Error(`${path.relative(root,file)} contains removed procedural API: ${forbidden}`)}}
console.log("Astronomy-only source boundary verified.");
