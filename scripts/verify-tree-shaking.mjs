import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
async function files(dir){const out=[];for(const e of await readdir(path.join(root,dir),{withFileTypes:true})){if(e.isFile()&&e.name.endsWith(".ts"))out.push([`${dir}/${e.name}`,await readFile(path.join(root,dir,e.name),"utf8")])}return out}
for(const entry of ["src/index.ts","src/core/index.ts","src/canvas/index.ts"]){const s=await readFile(path.join(root,entry),"utf8");if(/export\s+\*/u.test(s))throw new Error(`${entry} uses wildcard exports`);if(/export\s+default/u.test(s))throw new Error(`${entry} uses default export`)}
for(const [file,source] of [["src/index.ts",await readFile(path.join(root,"src/index.ts"),"utf8")],...await files("src/core")]){for(const token of ["HTMLCanvasElement","document","window","setInterval","../canvas"]){if(source.includes(token))throw new Error(`Core boundary ${file} contains ${token}`)}}
const pkg=JSON.parse(await readFile(path.join(root,"package.json"),"utf8"));if(pkg.sideEffects!==false)throw new Error("sideEffects must be false");
console.log("Tree-shaking and DOM isolation verified.");
