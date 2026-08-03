function n(value, fallback = 0) { const x = Number(value); return Number.isFinite(x) ? x : fallback }
function round(value, digits = 3) { const p = 10 ** digits; return Math.round(Number(value) * p) / p }
function esc(value) { return String(value).replace(/[&<>"']/gu, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) }
function dateAt(value, hour = 0) { return new Date(`${String(value)}T${String(Math.max(0,Math.min(23,Math.trunc(n(hour))))).padStart(2,'0')}:00:00.000Z`) }
function iso(value) { return value instanceof Date && Number.isFinite(value.getTime()) ? value.toISOString() : null }
function time(value, zone='UTC') { if (!(value instanceof Date) || !Number.isFinite(value.getTime())) return '—'; try { return new Intl.DateTimeFormat('en-US',{timeZone:String(zone||'UTC'),hour:'numeric',minute:'2-digit',hour12:true}).format(value) } catch { return value.toISOString().slice(11,16)+' UTC' } }
function bar(value, min, max, length = 24) { const t=Math.max(0,Math.min(1,(Number(value)-min)/(max-min))); const f=Math.round(t*length); return '█'.repeat(f)+'░'.repeat(length-f) }
export function run({module}){const info=module.getConstellationInfo('Ori');const lines=module.getConstellationLines('Ori');return {html:`<div><p><strong>${esc(info.name)} (${esc(info.abbreviation)})</strong></p><p><small>Genitive: ${esc(info.genitive)}</small></p><pre>${lines.map(l=>`${l.from} ───────── ${l.to}`).join('\n')}</pre><p>These are conventional display lines, not official IAU boundaries.</p></div>`,info,lines}}
