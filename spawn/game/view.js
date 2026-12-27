// Moves what moves, sets the lamps, and carries the camera up and down the table with the ball.
import { P, R, T } from "./machine.js";
import { PARTS } from "./store.js";
import { mats, glo, lamps, emits, ballsB, NP } from "../look.js";
import { fin } from "../screen.js";
const id = Object.fromEntries(PARTS.parts.map((n, i) => [n, i])), at = PARTS.at, lin = (c) => ((c / 255) ** 2.2), hex = (h) => [lin(h >> 16 & 255), lin(h >> 8 & 255), lin(h & 255)], bgr = (c) => [lin(c & 255), lin(c >> 8 & 255), lin(c >> 16 & 255)];
const LED = [0x101218, 0xffb020, 0x30e0ff, 0xf4f8ff, 0xff3030, 0x40ff70, 0xb070ff, 0xff7a18, 0x2040ff, 0x603000].map(hex), FL = [0xf4f8ff, 0xf4f8ff, 0xffb020, 0x30e0ff, 0xff3030, 0xff3030].map(hex), ledOf = (o) => LED[+String(o.material || "Led0").slice(3)] || LED[0];
export const pose = {}; // spring-smoothed values the rules do not have: drops, targets, rings
const ease = (k, to, dt, sp) => { const v = pose[k] ?? to; return pose[k] = v + (to - v) * (1 - Math.exp(-dt * sp)); };
function setM(n, m, x = 0, y = 0, z = 0) { // a turn (3 by 3, by columns) about the part's own middle, then a move
  const i = id[n]; if (i === undefined) return; const o = i * 16, [px, py, pz] = at[n] || [0, 0, 0];
  for (let k = 0; k < 3; k++) { mats[o + k] = m[k]; mats[o + 4 + k] = m[3 + k]; mats[o + 8 + k] = m[6 + k]; mats[o + 12 + k] = [px + x, py + y, pz + z][k] - (m[k] * px + m[3 + k] * py + m[6 + k] * pz); } mats[o + 3] = mats[o + 7] = mats[o + 11] = 0; mats[o + 15] = 1;
}
const rot = (a, axis) => { const c = Math.cos(a), s = Math.sin(a); return axis === 2 ? [c, s, 0, -s, c, 0, 0, 0, 1] : axis === 0 ? [1, 0, 0, 0, c, s, 0, -s, c] : [c, 0, -s, 0, 1, 0, s, 0, c]; };
const mul = (a, b) => { const o = new Array(9); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]; return o; };
const set = (n, x = 0, y = 0, z = 0, a = 0, axis = 2) => setM(n, rot(a, axis), x, y, z);
for (let i = 0; i < 48; i++) for (let k = 0; k < 4; k++) mats[i * 16 + k * 5] = 1;
const put = (a, i, c, k = 1, w = 0) => { a[i * 4] = c[0] * k; a[i * 4 + 1] = c[1] * k; a[i * 4 + 2] = c[2] * k; a[i * 4 + 3] = w; };
const flips = [["flipL", "leftflipper"], ["flipR", "rightflipper"], ["flipU", "upflipper"], ["bflipL", "bflipl"], ["bflipR", "bflipr"]], lampOn = new Float32Array(64), D2R = Math.PI / 180;
const tgts = [["tgtDd", "data0", -1], ["tgtAd", "data1", -1], ["tgtTd", "data2", -1], ["tgtA2d", "data3", -1], ["tgtAa", "agi0", 1], ["tgtGa", "agi1", 1], ["tgtIa", "agi2", 1]];
const down = [["divl", "divl"], ["divr", "divr"], ["gatel", "gatel"], ["gater", "gater"], ["ogate", "orbitgate"]];
export function moveParts(dt) {
  const ms = P.clock.ms; for (const [m, f] of flips) { const q = P.flippers[f]; set(m, 0, 0, 0, q.a - q.a0); }
  set("plunger", 0, P.plunger.at - 10, 0); for (const c of "RED") { const w = P.wall["drop" + c.toLowerCase()]; set("drop" + c, 0, 0, ease("d" + c, w.up ? 0 : -53, dt, w.up ? 22 : 60)); }
  for (const [n, wn, dir] of tgts) { const w = P.wall[wn], k = w ? Math.max(0, 1 - (ms - w.hitAt) / 140) : 0; set(n, 5 * k * dir, 0, 0); }
  for (const [n, wn] of down) { const w = P.wall[wn]; set(n, 0, 0, ease(n, w && w.up ? 0 : -56, dt, 26)); }
  for (let i = 0; i < 7; i++) { const w = P.wall["feat" + i], k = w ? Math.max(0, 1 - (ms - w.hitAt) / 160) : 0; set("feat" + i, 0, -3 * k, 0); }
  P.bumpers.filter((b) => b.z0 < 50).slice(0, 3).forEach((b, i) => { const t = (ms - b.at) / 90; set("bring" + (i + 1), 0, 0, t < 1 ? -22 * Math.sin(t * 3.1416) : 0); });
  set("disc", 0, 0, 0, -(T.disc.objrotz || 0) * D2R); set("spinner", 0, 0, 0, P.spinner.a, 0); set("gate", 0, 0, 0, -P.gate.a * .8, 0);
  for (let i = 0; i < 3; i++) { const r = T["ring" + i]; setM("ring" + i, mul(rot((r.roty || 0) * D2R, 1), rot((r.rotx || 0) * D2R, 0))); }
  set("eye", (T.eye.x - 437) * .5, (T.eye.y - 620) * .5, 0); set("seedball", 0, 0, -9000);
}
export const mood = { room: .46, box: .5, gi: 1.3, exposure: 1.16 };
export function lights(dt, time) {
  const g = T.gi[0], c = bgr(g.color), b = hex(0xdfe8ff), I = ease("gi", g.intensity / 1.4, dt, 9), L = Math.max(c[0], c[1], c[2], .001), dark = 1 - Math.min(1, I);
  const G = [0, 1, 2].map((i) => ease("gc" + i, Math.min(7, c[i] / L / b[i] * .92), dt, 7) * I * mood.gi);
  const eye = Math.max(0, +T.eye.blenddisablelighting || 1.2), lat = ease("lat", R.laton || R.latwait > 0 ? 1 : 0, dt, 3);
  put(glo, 0, [.92, .96, 1], ease("room", mood.room * (1 - .35 * lat), dt, 2)); put(glo, 1, G); put(glo, 2, [.9, .95, 1], mood.box); put(glo, 3, [1, .1, .04], ease("core", .35 + eye * .45, dt, 6));
  for (let i = 0; i < 6; i++) { const k = Math.max(0, R.flv[i] || 0) ** 1.6; put(glo, 4 + i, FL[i], k * 1.5, k); put(emits, 60 + i, FL[i], .5 + k * 16, 0); }
  T.leds.forEach((l, i) => { const q = ledOf(l), o = (i + 1) * 4, f = 1 - Math.exp(-dt * 24); for (let k = 0; k < 3; k++) emits[o + k] += (q[k] * 2.6 - emits[o + k]) * f; });
  const gl = [G[0] * b[0], G[1] * b[1], G[2] * b[2]]; put(emits, 70, gl.map((v) => v + .25 * Math.max(...gl)), 9); const bl = 1 + .8 * Math.sin(time * 4); put(emits, 71, hex(0xffb020), 1.4 * bl); put(emits, 72, hex(0xff2010), 2.4);
  const bump = P.bumpers.filter((q) => q.z0 < 50).map((q) => Math.max(0, 1 - (P.clock.ms - q.at) / 220)); put(emits, 73, hex(0xffb020), .5 + 9 * Math.max(bump[0], bump[1])); put(emits, 74, hex(0xb070ff), .5 + 9 * bump[2]);
  put(emits, 75, [1, .05, .015], 1.2 + eye * 1.6); put(emits, 76, [1, 1, 1], .35 + 2.4 * lat, 1); put(emits, 66, [1, .05, .03], Math.sin(time * 2.4) > .55 ? 14 : .4); put(emits, 67, [1, 1, 1], .55 + .12 * Math.sin(time * 9.1) * Math.sin(time * 3.3), 1);
  for (let i = 0; i < 6; i++) { for (const [k, o] of [["mcap", 77], ["mali", 83]]) { const q = ledOf(T[k + i]), e = (o + i) * 4, f = 1 - Math.exp(-dt * 18); for (let j = 0; j < 3; j++) emits[e + j] += (q[j] * 3 - emits[e + j]) * f; } }
  for (let i = 0; i < 7; i++) { const o = T["featg" + i]; put(emits, 89 + i, ledOf(o), lat * Math.max(.3, +o.blenddisablelighting || 0) * 1.6 + .08); }
  T.inserts.forEach((l, i) => { const s = l.state, on = s === 2 ? (P.clock.ms % 250 < 125 ? 1 : 0) : s === true ? 1 : +s || 0, k = lampOn[i] += (on - lampOn[i]) * (1 - Math.exp(-dt * (on > lampOn[i] ? 40 : 14))); put(lamps, i, bgr(l.color), k * 3.4, k); });
  glo[40] = time; glo[42] = glo[12]; glo[43] = dark; glo[48] = 1; glo[49] = ease("lid", T.boxlid.visible === false || T.boxlid.visible === 0 ? .25 : 1, dt, 5); glo[50] = lat;
  ["leftflipper", "rightflipper", "upflipper"].forEach((k, i) => { const f = P.flippers[k], l = f.len - f.r1, o = (i + 5) * 8 + 4; ballsB[o] = f.x; ballsB[o + 1] = f.y; ballsB[o + 2] = f.x + Math.sin(f.a) * l; ballsB[o + 3] = f.y - Math.cos(f.a) * l; });
  const n = Math.min(8, P.balls.length); glo[41] = n; for (let i = 0; i < n; i++) { const q = P.balls[i], o = i * 8; ballsB[o] = q.x; ballsB[o + 1] = q.y; ballsB[o + 2] = q.z; ballsB[o + 3] = q.r; if (i < 5) ballsB.set(q.q, o + 4); }
}
// ---- the camera. It looks down the table from the player's end and glides with the ball.
export const cam = { y: 1500, v: 0, whole: false, hud: 0, mix: 0, light: 0, free: null, out: null };
const halton = (i, b) => { let f = 1, r = 0; for (; i; i = Math.floor(i / b)) { f /= b; r += f * (i % b); } return r - .5; }; const seenAt = new WeakMap(); let want = 1560, turn = 0, first = true, show = 0, shotAt = 0;
const D = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k, soft = (k) => k * k * (3 - 2 * k);
// while nobody plays: slow passes along the machine. From and to: place, pitch, yaw, field of view (degrees)
const SHOTS = [
  [[0, 12.6, 29, -13, 0, 38], [0, 12, 23, -15, 0, 40], 9],
  [[-3.4, 2.6, 11.2, -22, -24, 40], [2.4, 3, 9.4, -26, 14, 40], 10],
  [[-4.2, 4.6, 1.8, -34, -30, 42], [-2.2, 3.6, -3.2, -26, -34, 42], 10],
  [[4.4, 5.4, .4, -36, 38, 42], [1.4, 4.6, -4.4, -24, 20, 42], 10],
  [[0, 3.2, 4.6, -30, 0, 38], [0, 5.2, -2.2, -34, 0, 46], 9],
  [[-7.5, 9, 17, -24, -26, 36], [7.5, 9, 17, -24, 26, 36], 13]];
// A tall screen holds the whole table under the display. The camera swings low behind the flippers when the ball is there and climbs as the ball goes up the table;
// at every angle it is set so that the apron sits at the bottom edge, the back of the table stays below the display and the cabinet fits from side to side.
const seeY = (pitch, dist, y, fov, wide, X, Y) => { const ey = Math.sin(pitch) * dist, dz = Y / 100 - y / 100 - Math.cos(pitch) * dist, df = ey * Math.sin(pitch) - dz * Math.cos(pitch), du = -ey * Math.cos(pitch) - dz * Math.sin(pitch), tf = Math.tan(fov / 2); return [X / df / (tf * wide), du / df / tf]; };
function fitTall(pitch, fov, wide, top) {
  const at = (dist) => { let lo = -1000, hi = 3200; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (seeY(pitch, dist, m, fov, wide, 0, 2185)[1] < -1) lo = m; else hi = m; } return (lo + hi) / 2; };
  let a = 6, b = 90; for (let i = 0; i < 22; i++) { const d = (a + b) / 2, y = at(d); if (seeY(pitch, d, y, fov, wide, 0, -70)[1] <= top && Math.abs(seeY(pitch, d, y, fov, wide, 5.2, 2185)[0]) <= 1) b = d; else a = d; }
  return [b, at(b)];
}
let wantX = 437;
export function follow(dt, W, H, time) {
  const wide = W / H, s = cam, tall = wide < 1.15, play = R.ingame || R.enton || R.maton;
  // the ball nearest the flippers leads, a ball riding a rail counts, a ball held in a hole does not; with nothing moving the view stays
  let lead = -1, lx = 437; for (const b of P.balls) { const w = seenAt.get(b) || [b.x, b.y], still = b.lock && Math.hypot(b.x - w[0], b.y - w[1]) < .02; seenAt.set(b, [b.x, b.y]); if (still || b.r < 12 || R.isseed(b)) continue; const ly = b.x > 868 && b.y > 1500 ? 1700 : b.y + (b.lock ? 0 : Math.max(-260, Math.min(160, b.vely * 7))); if (ly > lead) { lead = ly; lx = b.x; } }
  if (lead >= 0) { want = lead; wantX = lx; } if (!play) want = 1560;
  // tall screens see nearly everything; wide ones look further up the table and scroll
  const near_ = tall && s.close && !s.whole; /* a tall screen up close: the view of a wide screen, turned to follow the ball from side to side as well */ const fov = tall ? .8 : .62, tv = Math.tan(fov / 2), th = tv * wide, half = 5.35; let pitch = s.whole ? 1.1 : tall && !near_ ? 1.12 : .8, dist = near_ ? Math.max(14.6, .8 * half / th) : s.whole ? Math.max(half / th + 4, 34) : Math.max(half / th + (tall ? 3.2 : 1.2), tall ? 0 : 14.6), seen = dist * tv * 1.45 * 100;
  let y; if ((tall && !near_) || s.whole) { const lo = 200 + seen * .62, hi = 1985 - seen * .6; y = lo < hi && !s.whole ? Math.min(hi, Math.max(lo, want)) : (lo + hi) / 2 - (tall ? seen * .06 : 0); }
  else { const h = Math.sin(pitch) * dist, c = Math.cos(pitch) * dist, near = (c - h / Math.tan(pitch + fov / 2)) * 100, hi = 2150 - near /* low enough for the whole of both cards on the apron */, lo = 640, k = Math.max(0, Math.min(1, (want - 250) / 1350)); y = lo + (hi - lo) * k; }
  if (tall && !s.whole && !near_) { const k = Math.max(0, Math.min(1, (want - 500) / 1150)); s.k = first || s.k == null ? k : s.k + (k - s.k) * (1 - Math.exp(-dt * 2.4)); pitch = 1.1 - .3 * soft(s.k); [dist, y] = fitTall(pitch, fov, wide, 1 - 2 * (s.band ?? .2) - .015); s.y = y; s.v = 0; }
  const a = (y - s.y) * 30 - s.v * 10.4; s.v += a * dt; s.y += s.v * dt; if (first) { s.y = y; s.v = 0; first = false; }
  { const room = near_ ? Math.max(0, 4.9 - dist * th * .9) : 0, px = Math.max(-room, Math.min(room, (wantX - 437) / 100 * .9)) * (wantX > 868 ? 1 : Math.max(0, Math.min(1, (1500 - want) / 500))); /* a ball in the shooter lane pulls the view over to it */ /* centred when the ball is at the flippers, so both are always in view */ s.x = first || s.x == null ? px : s.x + (px - s.x) * (1 - Math.exp(-dt * 5)); }
  let ex = 437 / 100 - 4.7647 + .12 + (s.x || 0), ey = Math.sin(pitch) * dist, ez = s.y / 100 - 10.8 + Math.cos(pitch) * dist, p = -pitch, yw = 0, f = fov;
  s.mix += ((play ? 1 : 0) - s.mix) * (1 - Math.exp(-dt * (play ? 2.6 : 1.4))); if (play && s.mix > .995) s.mix = 1; s.hud += ((s.ready ? 1 : 0) - s.hud) * (1 - Math.exp(-dt * 7)); let dip = 1;
  if (s.mix < 1) { shotAt += dt; let q = SHOTS[show]; if (shotAt > q[2]) { shotAt = 0; show = (show + 1) % SHOTS.length; q = SHOTS[show]; } const k = shotAt / q[2], v = q[0].map((a, i) => mix(a, q[1][i], i < 3 ? k : soft(k))), m = soft(s.mix); dip = Math.min(1, shotAt / .7, (q[2] - shotAt) / .5); dip = mix(Math.max(0, dip), 1, Math.min(1, s.mix * 4)); const back = tall ? 1.35 : 1;
    ex = mix(v[0], ex, m); ey = mix(v[1] * back, ey, m); ez = mix(v[2] * (tall && v[2] > 14 ? 1.25 : 1), ez, m); p = mix(v[3] * D, p, m); yw = mix(v[4] * D, 0, m); f = mix(v[5] * D * (tall ? 1.5 : 1), fov, m); }
  // the picture fades up over a second of the clock once the machine is loaded: counted in time, so a slow or uneven frame rate cannot leave the table dark
  if (s.ready && s.lit == null) { s.lit = time; s.seen = 0; } if (s.lit != null) s.seen++; s.light = s.lit == null ? 0 : Math.min(1, Math.max((time - s.lit) / 1.1, s.seen / 120));
  { const k = soft(s.box = (s.box || 0) + (((R.laton || R.latwait > 0) && play ? 1 : 0) - (s.box || 0)) * (1 - Math.exp(-dt * 2.2))); if (k > .001) { const d = tall ? Math.max(5.6, Math.min(11, 1.9 / (.376 * wide))) : Math.max(3.5, Math.min(5.2, 1.9 / (.255 * wide))) /* far enough back to see the box from wall to wall */; ex = mix(ex, -.395, k); ey = mix(ey, 1.3 + d * .82, k); ez = mix(ez, -9.62 + d * .57, k); p = mix(p, -.96, k); f = mix(f, tall ? .72 : .5, k); } }
  if (s.free) { [ex, ey, ez] = s.free.at; p = s.free.pitch; yw = s.free.yaw; f = s.free.fov; dip = 1; }
  // basis
  const cp = Math.cos(p), sp = Math.sin(p), cy = Math.cos(yw), sy = Math.sin(yw), F = [-sy * cp, sp, -cy * cp], Rr = [cy, 0, -sy], U = [sy * sp, cp, cy * sp], tf = Math.tan(f / 2);
  fin.copyWithin(0, 16, 32); fin.set([...Rr, tf * wide, ...U, tf, ...F, 0, ex, ey, ez, 0], 16); turn = turn % 16 + 1; const jx = halton(turn, 2) / H * 2 * tf, jy = halton(turn, 3) / H * 2 * tf;
  glo[44] = (ex + 4.7647) * 100; glo[45] = (ez + 10.8) * 100; glo[46] = ey * 100; fin[32] = 1; fin[33] = mood.exposure * soft(Math.min(1, s.light)) * soft(dip);
  s.out = { at: [1, ex, ey, ez], rotation: [p + jy * .5, yw + jx * .5, 0], camera: f }; return s.out;
}
