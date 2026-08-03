function n(value, fallback = 0) { const x = Number(value); return Number.isFinite(x) ? x : fallback }
function round(value, digits = 3) { const p = 10 ** digits; return Math.round(Number(value) * p) / p }
function esc(value) { return String(value).replace(/[&<>"']/gu, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) }
function dateAt(value, hour = 0) { return new Date(`${String(value)}T${String(Math.max(0,Math.min(23,Math.trunc(n(hour))))).padStart(2,'0')}:00:00.000Z`) }
function iso(value) { return value instanceof Date && Number.isFinite(value.getTime()) ? value.toISOString() : null }
function time(value, zone='UTC') { if (!(value instanceof Date) || !Number.isFinite(value.getTime())) return '—'; try { return new Intl.DateTimeFormat('en-US',{timeZone:String(zone||'UTC'),hour:'numeric',minute:'2-digit',hour12:true}).format(value) } catch { return value.toISOString().slice(11,16)+' UTC' } }
function bar(value, min, max, length = 24) { const t=Math.max(0,Math.min(1,(Number(value)-min)/(max-min))); const f=Math.round(t*length); return '█'.repeat(f)+'░'.repeat(length-f) }
export function run({ module, inputs }) {
 const eq={rightAscensionDegrees:n(inputs.ra),declinationDegrees:n(inputs.dec)}
 const gal=module.equatorialToGalactic(eq); const ecl=module.equatorialToEcliptic(eq); const back=module.galacticToEquatorial(gal)
 return {rightAscension:module.formatRightAscension(eq.rightAscensionDegrees),declination:module.formatDeclination(eq.declinationDegrees),galacticLongitude:`${round(gal.longitudeDegrees,6)}°`,galacticLatitude:`${round(gal.latitudeDegrees,6)}°`,eclipticLongitude:`${round(ecl.longitudeDegrees,6)}°`,eclipticLatitude:`${round(ecl.latitudeDegrees,6)}°`,roundtripRaError:`${round(back.rightAscensionDegrees-eq.rightAscensionDegrees,10)}°`,roundtripDecError:`${round(back.declinationDegrees-eq.declinationDegrees,10)}°`}
}
