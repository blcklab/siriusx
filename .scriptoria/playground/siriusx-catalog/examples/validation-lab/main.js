function n(value, fallback = 0) { const x = Number(value); return Number.isFinite(x) ? x : fallback }
function round(value, digits = 3) { const p = 10 ** digits; return Math.round(Number(value) * p) / p }
function esc(value) { return String(value).replace(/[&<>"']/gu, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) }
function dateAt(value, hour = 0) { return new Date(`${String(value)}T${String(Math.max(0,Math.min(23,Math.trunc(n(hour))))).padStart(2,'0')}:00:00.000Z`) }
function iso(value) { return value instanceof Date && Number.isFinite(value.getTime()) ? value.toISOString() : null }
function time(value, zone='UTC') { if (!(value instanceof Date) || !Number.isFinite(value.getTime())) return '—'; try { return new Intl.DateTimeFormat('en-US',{timeZone:String(zone||'UTC'),hour:'numeric',minute:'2-digit',hour12:true}).format(value) } catch { return value.toISOString().slice(11,16)+' UTC' } }
function bar(value, min, max, length = 24) { const t=Math.max(0,Math.min(1,(Number(value)-min)/(max-min))); const f=Math.round(t*length); return '█'.repeat(f)+'░'.repeat(length-f) }
export function run({module}){const bad=[{id:'',rightAscensionDegrees:10,declinationDegrees:0,magnitude:1},{id:'DUP',rightAscensionDegrees:361,declinationDegrees:0,magnitude:1},{id:'DUP',rightAscensionDegrees:20,declinationDegrees:-95,magnitude:Number.NaN},{id:'NEG-PARALLAX',rightAscensionDegrees:20,declinationDegrees:10,magnitude:5,parallaxMas:-2}];return module.validateCatalog(bad).map(i=>({index:i.index,id:i.id??'—',field:i.field,message:i.message}))}
