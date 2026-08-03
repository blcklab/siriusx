import type { AccuracyMode } from "../types.js";
export interface AccuracyProfile { readonly mode:AccuracyMode;readonly intendedUse:string;readonly corrections:readonly string[];readonly caveat:string; }
export const ACCURACY_PROFILES:Readonly<Record<AccuracyMode,AccuracyProfile>>=Object.freeze({
fast:{mode:"fast",intendedUse:"Large interactive maps and coarse planning",corrections:["proper motion","IAU 2006 mean precession"],caveat:"Mean place only; no apparent/topocentric corrections."},
visual:{mode:"visual",intendedUse:"Web planetariums and education",corrections:["proper motion","precession","truncated nutation","annual aberration","stellar parallax","refraction"],caveat:"Compact correction models prioritize bundle size and visual fidelity."},
observational:{mode:"observational",intendedUse:"Observation planning and finder interfaces",corrections:["visual corrections","solar deflection","polar motion/EOP input"],caveat:"Use current EOP values and validate against a precision library for demanding pointing."},
precision:{mode:"precision",intendedUse:"Reference-comparison workflows",corrections:["all SiriusX corrections"],caveat:"SiriusX 1.0 does not claim SOFA-equivalent sub-arcsecond guarantees; precision mode exposes the fullest built-in pipeline, not a certification."}
});
