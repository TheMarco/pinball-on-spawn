// How far the turning board bends a ball: node game/disc.mjs [scene] [minutes]   (angle between the way a ball rolls onto the disc and the way it leaves)
import * as M from '../spawn/game/machine.js';
const [scene = 'stack', mins = '5'] = process.argv.slice(2);
M.P.reseed(3 * 7919); M.host.params = ['', 'bot', 'pro', scene, '1.5', '1']; M.host.log = () => {}; M.start();
const inn = new Map(), turns = [], still = []; let wmax = 0, on = 0, n = 0;
for (let i = 0; i < +mins * 60000; i++) { M.tick(); if (i % 16 === 0) M.frame(); const w = +M.R.discw || 0; wmax = Math.max(wmax, Math.abs(w)); n++; if (Math.abs(w) > .02) on++;
  for (const b of M.P.balls) { const d = Math.hypot(b.x - 437, b.y - 1500), k = inn.get(b);
    if (d < 54 && b.z < 32 && !k) inn.set(b, { a: Math.atan2(b.vely, b.velx), v: Math.hypot(b.velx, b.vely), w, t: i });
    else if (d >= 54 && k) { inn.delete(b); let da = (Math.atan2(b.vely, b.velx) - k.a) * 180 / Math.PI; da = ((da + 540) % 360) - 180; (Math.abs(k.w) > .02 ? turns : still).push([Math.abs(da), k.v, i - k.t]); } } }
const st = (a) => { if (!a.length) return 'none'; const s = a.map((x) => x[0]).sort((p, q) => p - q), q = (f) => s[Math.floor((s.length - 1) * f)].toFixed(0); return a.length + ' crossings, bend median ' + q(.5) + ' deg, 90% under ' + q(.9) + ', most ' + q(1) + '; time on disc median ' + a.map((x) => x[2]).sort((p, q) => p - q)[a.length >> 1] + ' ms'; };
console.log('disc turning', (100 * on / n).toFixed(0) + '% of the time, top speed', wmax.toFixed(2)); console.log('turning:', st(turns)); console.log('still:  ', st(still));
