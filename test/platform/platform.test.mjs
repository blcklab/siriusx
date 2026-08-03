import test from "node:test";
import assert from "node:assert/strict";
import {
  createEarthOrientationTable, createTimeScales, eclipticToEquatorial, equatorialToEcliptic,
  equatorialToGalactic, galacticToEquatorial, observeStar, taiMinusUtc,
} from "../../dist/core/index.js";
import { createMemoryCatalog, packCatalog, unpackCatalog, validateCatalog } from "../../dist/catalog/index.js";
import { BRIGHT_STAR_CATALOG } from "../../dist/catalog/bright.js";
import { calculateRiseSetTransit, calculateVisibilityWindows } from "../../dist/observation/index.js";
import { IAU_CONSTELLATIONS, createConstellationBoundaryResolver } from "../../dist/constellations/index.js";
import { calculateTwilight, moonPosition, planetPosition, propagateEllipticalOrbit, sunPosition } from "../../dist/solar-system/index.js";
import { renderSkySvg } from "../../dist/svg/index.js";
import { buildWebGlPointCloud } from "../../dist/webgl/index.js";
import { createSky } from "../../dist/index.js";

const close=(actual,expected,tolerance)=>assert.ok(Math.abs(actual-expected)<=tolerance,`${actual} vs ${expected}`);

test("time scales use the current IERS leap-second offset",()=>{
  const date=new Date("2026-08-01T00:00:00Z");
  assert.equal(taiMinusUtc(date),37);
  const time=createTimeScales(date,{dut1Seconds:0.1});
  assert.equal(time.taiMinusUtcSeconds,37);
  close(time.ttMinusUtcSeconds,69.184,1e-12);
  close((time.julianDateUt1-time.julianDateUtc)*86400,0.1,2e-5);
});

test("EOP table interpolates input records",()=>{
  const provider=createEarthOrientationTable([{modifiedJulianDate:60000,dut1Seconds:0.1,xPolarMotionArcseconds:0.2},{modifiedJulianDate:60002,dut1Seconds:0.3,xPolarMotionArcseconds:0.4}]);
  const date=new Date((60001+2400000.5-2440587.5)*86400000);
  close(provider.get(date).dut1Seconds,0.2,1e-10);
  close(provider.get(date).xPolarMotionArcseconds,0.3,1e-10);
});

test("coordinate conversions round-trip",()=>{
  const source={rightAscensionDegrees:101.287,declinationDegrees:-16.716};
  const round=eclipticToEquatorial(equatorialToEcliptic(source));
  close(round.rightAscensionDegrees,source.rightAscensionDegrees,1e-9);
  close(round.declinationDegrees,source.declinationDegrees,1e-9);
  const galactic=equatorialToGalactic(source);
  const back=galacticToEquatorial(galactic);
  close(back.rightAscensionDegrees,source.rightAscensionDegrees,1e-7);
  close(back.declinationDegrees,source.declinationDegrees,1e-7);
});

test("observational pipeline exposes every coordinate stage",()=>{
  const star=BRIGHT_STAR_CATALOG[0];
  const result=observeStar(star,{latitudeDegrees:14.6,longitudeDegrees:121},{date:new Date("2026-08-01T00:00:00Z"),accuracy:"observational",earthOrientation:{dut1Seconds:0.1,xPolarMotionArcseconds:0.2,yPolarMotionArcseconds:0.3}});
  assert.equal(result.accuracy,"observational");
  assert.ok(result.correctionsApplied.includes("nutation-truncated"));
  assert.ok(Number.isFinite(result.stages.topocentric.rightAscensionDegrees));
});

test("memory and packed catalog APIs preserve real records",()=>{
  const catalog=createMemoryCatalog(BRIGHT_STAR_CATALOG);
  assert.equal(catalog.get("sirius")?.id,"HIP 32349");
  assert.ok(catalog.query({center:BRIGHT_STAR_CATALOG[0],radiusDegrees:1}).some((star)=>star.id==="HIP 32349"));
  const unpacked=unpackCatalog(packCatalog(BRIGHT_STAR_CATALOG));
  assert.equal(unpacked.length,BRIGHT_STAR_CATALOG.length);
  assert.equal(validateCatalog(unpacked).filter((issue)=>!issue.message.startsWith("Negative")).length,0);
});

test("rise/set and visibility utilities return bounded events",()=>{
  const star=BRIGHT_STAR_CATALOG.find((item)=>item.name==="Sirius");
  const observer={latitudeDegrees:14.6,longitudeDegrees:121};
  const events=calculateRiseSetTransit({star,observer,date:new Date("2026-01-15T00:00:00Z"),samples:96});
  assert.ok(events.transit instanceof Date);
  assert.ok(events.maximumAltitudeDegrees>-90&&events.maximumAltitudeDegrees<=90);
  const windows=calculateVisibilityWindows({star,observer,start:new Date("2026-01-15T00:00:00Z"),end:new Date("2026-01-16T00:00:00Z"),minimumAltitudeDegrees:20,stepMinutes:30});
  assert.ok(windows.length>=1);
});

test("constellation platform contains all 88 IAU identities and resolves supplied polygons",()=>{
  assert.equal(IAU_CONSTELLATIONS.length,88);
  const resolve=createConstellationBoundaryResolver([{constellation:"Tst",points:[{rightAscensionDegrees:0,declinationDegrees:0},{rightAscensionDegrees:10,declinationDegrees:0},{rightAscensionDegrees:10,declinationDegrees:10},{rightAscensionDegrees:0,declinationDegrees:10}]}]);
  assert.equal(resolve({rightAscensionDegrees:5,declinationDegrees:5}),"Tst");
});

test("Solar System ephemerides are finite and expose model boundaries",()=>{
  const date=new Date("2026-08-01T00:00:00Z");
  const sun=sunPosition(date),moon=moonPosition(date),jupiter=planetPosition("jupiter",date);
  for(const body of [sun,moon,jupiter]){assert.ok(Number.isFinite(body.equatorial.rightAscensionDegrees));assert.ok(body.distanceAu>0);assert.ok(body.model.length>0);}
  assert.deepEqual(jupiter.validRange,[1800,2050]);
});

test("minor-body two-body propagation and twilight calculations work",()=>{
  const object=propagateEllipticalOrbit({id:"test",epochJulianDate:2451545,semiMajorAxisAu:2.5,eccentricity:0.1,inclinationDegrees:5,longitudeAscendingNodeDegrees:80,argumentPerihelionDegrees:30,meanAnomalyDegrees:10},new Date("2026-08-01T00:00:00Z"));
  assert.ok(object.distanceAu>0);
  const twilight=calculateTwilight({latitudeDegrees:14.6,longitudeDegrees:121},new Date("2026-08-01T00:00:00Z"));
  assert.ok(twilight.date instanceof Date);
});

test("SVG and WebGL adapters consume the same renderer-independent frame",()=>{
  const sky=createSky({catalog:BRIGHT_STAR_CATALOG,observer:{latitudeDegrees:14.6,longitudeDegrees:121},date:new Date("2026-08-01T00:00:00Z"),horizonLimitDegrees:0});
  const frame=sky.getFrame();
  const svg=renderSkySvg(frame,{width:400,height:400,showLabels:true});
  assert.match(svg,/^<svg/u);
  const cloud=buildWebGlPointCloud(frame,{width:400,height:400});
  assert.equal(cloud.positions.length,cloud.ids.length*2);
  sky.destroy();
});
