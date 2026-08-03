import { performance } from "node:perf_hooks";
import { observeCatalog } from "../dist/core/index.js";
import { BRIGHT_STAR_CATALOG } from "../dist/catalog/bright.js";
const observer={latitudeDegrees:14.5995,longitudeDegrees:120.9842};const date=new Date("2026-08-01T00:00:00Z");
for(const count of [1_000,10_000,100_000]){const catalog=Array.from({length:count},(_,index)=>({...BRIGHT_STAR_CATALOG[index%BRIGHT_STAR_CATALOG.length],id:`benchmark-${index}`}));const start=performance.now();observeCatalog(catalog,observer,{date,accuracy:"fast",magnitudeLimit:10});const elapsed=performance.now()-start;console.log(`${count.toLocaleString()} stars: ${elapsed.toFixed(2)} ms (${(elapsed/count*1000).toFixed(3)} µs/star)`);}
