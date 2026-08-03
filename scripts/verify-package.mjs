import { spawnSync } from "node:child_process";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const pkg=JSON.parse(await readFile(path.join(root,"package.json"),"utf8"));
const imports=[];const requires=[];
for(const [subpath,target] of Object.entries(pkg.exports)){
  if(subpath==="./package.json")continue;
  for(const field of ["types","import","require"]){if(typeof target[field]!=="string")throw new Error(`Missing ${field} for ${subpath}`);await access(path.join(root,target[field]));}
  imports.push(target.import);requires.push(target.require);
}
for(const entry of imports)await import(pathToFileURL(path.join(root,entry)).href);
const requireProgram=`for(const entry of ${JSON.stringify(requires)}) require(entry);`;
const smoke=spawnSync(process.execPath,["-e",requireProgram],{cwd:root,encoding:"utf8"});if(smoke.status!==0)throw new Error(smoke.stderr||smoke.stdout);
const pack=spawnSync("npm",["pack","--dry-run","--json","--ignore-scripts"],{cwd:root,encoding:"utf8",shell:process.platform==="win32"});if(pack.status!==0)throw new Error(pack.stderr);const report=JSON.parse(pack.stdout)[0];if(!report?.files?.some((file)=>file.path==="dist/solar-system/index.js"))throw new Error("Tarball is missing the Solar System entry.");console.log(`ESM, CJS, ${imports.length} public exports, and tarball verified.`);
