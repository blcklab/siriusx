function n(value, fallback = 0) { const x = Number(value); return Number.isFinite(x) ? x : fallback }
function round(value, digits = 3) { const p = 10 ** digits; return Math.round(Number(value) * p) / p }
function esc(value) { return String(value).replace(/[&<>"']/gu, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) }
function dateAt(value, hour = 0) { return new Date(`${String(value)}T${String(Math.max(0,Math.min(23,Math.trunc(n(hour))))).padStart(2,'0')}:00:00.000Z`) }
function iso(value) { return value instanceof Date && Number.isFinite(value.getTime()) ? value.toISOString() : null }
function time(value, zone='UTC') { if (!(value instanceof Date) || !Number.isFinite(value.getTime())) return '—'; try { return new Intl.DateTimeFormat('en-US',{timeZone:String(zone||'UTC'),hour:'numeric',minute:'2-digit',hour12:true}).format(value) } catch { return value.toISOString().slice(11,16)+' UTC' } }
function bar(value, min, max, length = 24) { const t=Math.max(0,Math.min(1,(Number(value)-min)/(max-min))); const f=Math.round(t*length); return '█'.repeat(f)+'░'.repeat(length-f) }
const SIRIUS = {"id":"HIP 32349","name":"Sirius","constellation":"CMa","rightAscensionDegrees":101.28715533,"declinationDegrees":-16.71611586,"magnitude":-1.46,"colorIndexBv":0,"epochJulianYear":2000,"properMotionRaMasPerYear":-546.01,"properMotionDecMasPerYear":-1223.07,"parallaxMas":379.21,"spectralType":"A0mA1Va"}
export function run({ module, inputs }) {
 const observer={latitudeDegrees:n(inputs.latitude),longitudeDegrees:n(inputs.longitude)}; const date=dateAt(inputs.date,inputs.hour)
 return ['fast','visual','observational','precision'].map(accuracy=>{const r=module.observeStar(SIRIUS,observer,{date,accuracy,earthOrientation:{dut1Seconds:.08,xPolarMotionArcseconds:.12,yPolarMotionArcseconds:.31}});return {accuracy,altitude:round(r.altitudeDegrees,6),azimuth:round(r.azimuthDegrees,6),rightAscension:round(r.stages.topocentric.rightAscensionDegrees,8),declination:round(r.stages.topocentric.declinationDegrees,8),corrections:r.correctionsApplied.join(', ')}})
}
