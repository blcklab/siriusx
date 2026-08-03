function n(value, fallback = 0) { const x = Number(value); return Number.isFinite(x) ? x : fallback }
function round(value, digits = 3) { const p = 10 ** digits; return Math.round(Number(value) * p) / p }
function esc(value) { return String(value).replace(/[&<>"']/gu, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) }
function dateAt(value, hour = 0) { return new Date(`${String(value)}T${String(Math.max(0,Math.min(23,Math.trunc(n(hour))))).padStart(2,'0')}:00:00.000Z`) }
function iso(value) { return value instanceof Date && Number.isFinite(value.getTime()) ? value.toISOString() : null }
function time(value, zone='UTC') { if (!(value instanceof Date) || !Number.isFinite(value.getTime())) return '—'; try { return new Intl.DateTimeFormat('en-US',{timeZone:String(zone||'UTC'),hour:'numeric',minute:'2-digit',hour12:true}).format(value) } catch { return value.toISOString().slice(11,16)+' UTC' } }
function bar(value, min, max, length = 24) { const t=Math.max(0,Math.min(1,(Number(value)-min)/(max-min))); const f=Math.round(t*length); return '█'.repeat(f)+'░'.repeat(length-f) }
export function run({module}){const csv=`# MJD,dut1,xp,yp
60888,0.050,0.10,0.20
60889,0.070,0.12,0.24
60890,0.090,0.14,0.28`;const rows=module.parseEarthOrientationCsv(csv);const table=module.createEarthOrientationTable(rows);return [60888,60888.5,60889,60889.5,60890].map(mjd=>{const date=new Date((mjd-40587)*86400000);const value=table.get(date);return {mjd,date:date.toISOString(),dut1Seconds:round(value?.dut1Seconds,5),xPolarMotionArcseconds:round(value?.xPolarMotionArcseconds,5),yPolarMotionArcseconds:round(value?.yPolarMotionArcseconds,5)}})}
