// The ball, in table units (50 = one ball), speeds in units per hundredth of a second, as the rules expect.
// One step is a thousandth of a second. x to the right, y toward the player, z up.
import D from "./tabledata.js";
const DT = 0.1, SLOPE = 6 * Math.PI / 180, G = 1.763, GY = G * Math.sin(SLOPE) * DT, GZ = G * Math.cos(SLOPE) * DT, CELL = 64, COLS = 16, ROWS = 35, W = 952.94, H = 2164.7;
const rad = (a) => a * Math.PI / 180, hypot = Math.hypot;
export const FLOOR = { e: .25, mu: .075 }, CORE = D.core;
let seed = 20261226; export const rand = () => { seed = Math.imul(seed ^ seed >>> 15, 1 | seed); seed = seed + Math.imul(seed ^ seed >>> 7, 61 | seed) ^ seed; return ((seed ^ seed >>> 14) >>> 0) / 4294967296; };
export const reseed = (v) => { seed = v | 0; };

// ---- shapes
export const walls = D.walls.map((w) => ({ ...w, r: w.r || 0, up: true, hitAt: -99, box: null }));
export const wall = Object.fromEntries(walls.map((w) => [w.n, w]));
const segs = []; // a, b, z range at both ends, owner
for (const w of walls) {
  const p = w.p, n = p.length / 2; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; segs.push({ ax: p[i * 2], ay: p[i * 2 + 1], bx: p[j * 2], by: p[j * 2 + 1], za: w.z0, zb: w.z0, zc: w.z1, zd: w.z1, w, k: i }); x0 = Math.min(x0, p[i * 2]); x1 = Math.max(x1, p[i * 2]); y0 = Math.min(y0, p[i * 2 + 1]); y1 = Math.max(y1, p[i * 2 + 1]); }
  w.box = [x0, y0, x1, y1];
}
const edge = { n: "", e: .25, ef: 0, mu: .1, sc: 0, r: 0, up: true, hitAt: 0 };
for (const [ax, ay, bx, by] of [[0, 0, W, 0], [0, 0, 0, H], [W, 0, W, H], [0, H, W, H]]) segs.push({ ax, ay, bx, by, za: 0, zb: 0, zc: 400, zd: 400, w: edge, k: 0 });
export const ramps = D.ramp.map((r) => {
  const q = []; for (let i = 0; i < r.p.length; i += 4) q.push({ x: r.p[i], y: r.p[i + 1], z: r.p[i + 2], w: r.p[i + 3] / 2 });
  const own = { n: r.n, e: .2, ef: 0, mu: .02, sc: 0, r: 0, up: true, ramp: true, hitAt: 0 }; const L = [], R = [];
  q.forEach((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = hypot(b.x - a.x, b.y - a.y), nx = (b.y - a.y) / l, ny = -(b.x - a.x) / l; L.push([p.x + nx * p.w, p.y + ny * p.w, p.z]); R.push([p.x - nx * p.w, p.y - ny * p.w, p.z]); });
  for (const S of [L, R]) for (let i = 0; i + 1 < S.length; i++) segs.push({ ax: S[i][0], ay: S[i][1], bx: S[i + 1][0], by: S[i + 1][1], za: S[i][2] - 1, zb: S[i + 1][2] - 1, zc: S[i][2] + 62, zd: S[i + 1][2] + 62, w: own, k: i });
  const e = L.length - 1; if (!r.open) segs.push({ ax: L[e][0], ay: L[e][1], bx: R[e][0], by: R[e][1], za: L[e][2], zb: L[e][2], zc: L[e][2] + 62, zd: L[e][2] + 62, w: own, k: 0 });
  return { n: r.n, q, box: [Math.min(...L.concat(R).map((v) => v[0])), Math.min(...L.concat(R).map((v) => v[1])), Math.max(...L.concat(R).map((v) => v[0])), Math.max(...L.concat(R).map((v) => v[1]))] };
});
{ // the gate at the end of the launch lane lets a ball through one way
  const g = D.gate, a = rad(g.rot), h = g.len / 2; segs.push({ ax: g.c[0] - h * Math.cos(a), ay: g.c[1] - h * Math.sin(a), bx: g.c[0] + h * Math.cos(a), by: g.c[1] + h * Math.sin(a), za: 0, zb: 0, zc: 56, zd: 56, w: { n: "gate", e: .4, ef: 0, mu: .15, sc: 0, r: 0, up: true, gate: [-Math.sin(a), Math.cos(a)], set: "gates", hitAt: -99 }, k: 0 });
}
const grid = Array.from({ length: COLS * ROWS }, () => []);
segs.forEach((s) => { const m = 32 + s.w.r, x0 = Math.max(0, Math.floor((Math.min(s.ax, s.bx) - m) / CELL)), x1 = Math.min(COLS - 1, Math.floor((Math.max(s.ax, s.bx) + m) / CELL)), y0 = Math.max(0, Math.floor((Math.min(s.ay, s.by) - m) / CELL)), y1 = Math.min(ROWS - 1, Math.floor((Math.max(s.ay, s.by) + m) / CELL)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) grid[y * COLS + x].push(s); });
const inside = (p, x, y) => { let c = false; for (let i = 0, n = p.length / 2, j = n - 1; i < n; j = i++) { const yi = p[i * 2 + 1], yj = p[j * 2 + 1]; if (yi > y !== yj > y && x < (p[j * 2] - p[i * 2]) * (y - yi) / (yj - yi) + p[i * 2]) c = !c; } return c; };

export const bumpers = D.bump.map((b) => ({ ...b, at: -99, dx: 0, dy: 0 }));
export const triggers = D.trig.map((t) => { const x = t.p.filter((_, i) => !(i & 1)), y = t.p.filter((_, i) => i & 1); return { ...t, box: [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)], at: -99, x: t.c[0], y: t.c[1] }; });
export const kickers = Object.fromEntries(D.kick.map((k) => [k.n, { ...k, enabled: k.on, x: k.c[0], y: k.c[1], ball: null }]));
export const flippers = Object.fromEntries(D.flip.map((f) => [f.n, { ...f, x: f.c[0], y: f.c[1], a0: rad(f.a0), a1: rad(f.a1), a: rad(f.a0), v: 0, on: false, I: f.m * f.len * f.len / 3, dir: Math.sign(f.a1 - f.a0) }]));
export const spinner = { a: 0, v: 0, turned: 0, ...D.spin }, gate = { a: 0, v: 0 }, plunger = { pull: 0, held: false, y: 1980, at: 0, v: 0 };
export const balls = []; export const clock = { ms: 0 };
export const on = { event() {}, collide() {} };
let nextId = 1;
export function addBall(x, y, z, r = 25, m = 1) { const b = { id: nextId++, x, y, z, velx: 0, vely: 0, velz: 0, wx: 0, wy: 0, wz: 0, r, m, I: .4 * r * r, lock: null, away: null, get radius() { return this.r; }, set radius(v) { this.r = v; }, inT: new Set(), uservalue: 0, color: 0, q: [0, 0, 0, 1], ramp: null, air: 0 }; balls.push(b); return b; }
export function removeBall(b) { const i = balls.indexOf(b); if (i >= 0) balls.splice(i, 1); if (b && b.lock) { b.lock.ball = null; b.lock = null; } if (b) b.gone = true; }

// One contact: n points at the ball. e, ef: bounce and how it fades with speed. sx, sy: speed of the surface. inv: how easily the surface gives way
function contact(b, nx, ny, nz, e, ef, mu, sc, sx = 0, sy = 0, inv = 0) {
  const vn = (b.velx - sx) * nx + (b.vely - sy) * ny + b.velz * nz; if (vn >= 0) return 0;
  const k = -vn < .25 ? 0 : e / (1 + ef * -vn / 18.53), j = -(1 + k) * vn / (1 + inv);
  b.velx += j * nx; b.vely += j * ny; b.velz += j * nz;
  // the skin of the ball against the surface: speed of the touching point, sideways only
  const R = b.r, cx = b.velx - sx - R * (b.wy * nz - b.wz * ny), cy = b.vely - sy - R * (b.wz * nx - b.wx * nz), cz = b.velz - R * (b.wx * ny - b.wy * nx), cn = cx * nx + cy * ny + cz * nz, tx = cx - cn * nx, ty = cy - cn * ny, tz = cz - cn * nz, t = Math.sqrt(tx * tx + ty * ty + tz * tz);
  if (t > 1e-5) { const f = Math.min(mu * j, t / 3.5) / t, fx = -tx * f, fy = -ty * f, fz = -tz * f; b.velx += fx; b.vely += fy; b.velz += fz; const c = -R / (.4 * R * R); b.wx += c * (ny * fz - nz * fy); b.wy += c * (nz * fx - nx * fz); b.wz += c * (nx * fy - ny * fx); }
  if (sc && -vn > 2) { let s = rand() * 2 - 1; s *= (1 - s * s) * 2.598 * sc * Math.PI / 180 * .2; const c = Math.cos(s), q = Math.sin(s), vx = b.velx; b.velx = vx * c - b.vely * q; b.vely = vx * q + b.vely * c; }
  return -vn;
}
function hitSegs(b) {
  const list = grid[Math.max(0, Math.min(ROWS - 1, Math.floor(b.y / CELL))) * COLS + Math.max(0, Math.min(COLS - 1, Math.floor(b.x / CELL)))];
  for (let i = 0; i < list.length; i++) {
    const s = list[i], w = s.w; if (!w.up) continue;
    const ex = s.bx - s.ax, ey = s.by - s.ay, t = Math.max(0, Math.min(1, ((b.x - s.ax) * ex + (b.y - s.ay) * ey) / (ex * ex + ey * ey || 1))), dx = b.x - s.ax - ex * t, dy = b.y - s.ay - ey * t, R = b.r + w.r, dd = dx * dx + dy * dy; if (dd >= R * R) continue;
    const z0 = s.za + (s.zb - s.za) * t, z1 = s.zc + (s.zd - s.zc) * t; if (b.z + b.r * .8 <= z0 || b.z - b.r * .8 >= z1) continue;
    const dz = b.z > z1 ? b.z - z1 : b.z < z0 ? b.z - z0 : 0, d2 = dd + dz * dz; if (d2 >= R * R) continue;
    const d = Math.sqrt(d2) || 1e-6; let nx = dx / d, ny = dy / d, nz = dz / d;
    if (w.ramp && dz < 0) continue; // under the ramp
    if (w.gate) { const side = b.velx * w.gate[0] + b.vely * w.gate[1]; const from = Math.sign(-w.gate[0]) ; if (b.velx * .866 + b.vely * .5 <= 0 || b.gate) { b.gate = 12; gate.v = Math.max(gate.v, .25 + Math.abs(side) * .02); if (from) w.hitAt = clock.ms; continue; } }
    b.x += nx * (R - d); b.y += ny * (R - d); if (nz) b.z += nz * (R - d);
    let sling = false;
    if (w.sling !== undefined && s.k === w.sling) { const v = b.velx * nx + b.vely * ny; if (v <= -1) { const u = t * 2 - 1, f = .5 * (1 - u * u) * w.force; b.velx -= nx * f; b.vely -= ny * f; sling = true; } }
    const v = contact(b, nx, ny, nz, w.e, w.ef, w.mu, w.sc);
    if (sling && clock.ms - w.hitAt > 60) { w.hitAt = clock.ms; on.event(w.n, "slingshot", b); }
    else if (v > (w.tgt || 1) && !w.ramp && w.n) { const first = clock.ms - w.hitAt > 40; w.hitAt = clock.ms; if (first) { b.hitv = v; if (w.set) on.event(w.set, "hit", b, 0); if (w.tgt && w.drop) { if (w.up) { w.up = false; on.event(w.n, "hit", b); on.event(w.n, "dropped", b); } } else on.event(w.n, "hit", b); } }
    if (b.gone) return;
  }
}
// A wall that comes up out of the floor waits until no ball is on it; a ball that still ends up inside a wall is put back outside.
const edgeNear = (w, x, y) => { const p = w.p, n = p.length / 2; let best = 1e18, qx = 0, qy = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, ax = p[i * 2], ay = p[i * 2 + 1], ex = p[j * 2] - ax, ey = p[j * 2 + 1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1))), dx = ax + ex * t - x, dy = ay + ey * t - y, d = dx * dx + dy * dy; if (d < best) { best = d; qx = ax + ex * t; qy = ay + ey * t; } } return [Math.sqrt(best), qx, qy]; };
const clearOf = (w) => { for (const b of balls) { if (b.z - b.r >= w.z1 || b.z + b.r <= w.z0) continue; const o = w.box, m = b.r + w.r + 1; if (b.x < o[0] - m || b.x > o[2] + m || b.y < o[1] - m || b.y > o[3] + m) continue; if (inside(w.p, b.x, b.y) || edgeNear(w, b.x, b.y)[0] < m) return false; } return true; };
const rising = walls.filter((w) => w.drop);
export function setUp(w, up) { if (!up) { w.up = false; w.rise = false; } else if (!w.up) { if (clearOf(w)) { w.up = true; w.rise = false; } else w.rise = true; } }
function unbury(b) {
  for (const w of walls) { if (!w.up || w.r || w.sling !== undefined || b.z - b.r * .8 >= w.z1 || b.z + b.r * .8 <= w.z0) continue; const o = w.box; if (b.x <= o[0] || b.x >= o[2] || b.y <= o[1] || b.y >= o[3] || !inside(w.p, b.x, b.y)) continue;
    const [d, qx, qy] = edgeNear(w, b.x, b.y), nx = d > 1e-6 ? (qx - b.x) / d : 0, ny = d > 1e-6 ? (qy - b.y) / d : 1; b.x = qx + nx * (b.r + .5); b.y = qy + ny * (b.r + .5); const v = b.velx * nx + b.vely * ny; if (v < 0) { b.velx -= 1.3 * v * nx; b.vely -= 1.3 * v * ny; } }
}
function hitRamps(b) {
  b.ramp = null;
  for (const r of ramps) {
    if (b.x < r.box[0] || b.x > r.box[2] || b.y < r.box[1] || b.y > r.box[3] + 12) continue;
    let best = 1e9, bi = 0, bt = 0; const q = r.q;
    for (let i = 0; i + 1 < q.length; i++) { const p = q[i], n = q[i + 1], ex = n.x - p.x, ey = n.y - p.y, t = Math.max(0, Math.min(1, ((b.x - p.x) * ex + (b.y - p.y) * ey) / (ex * ex + ey * ey))), d = hypot(b.x - p.x - ex * t, b.y - p.y - ey * t); if (d < best) { best = d; bi = i; bt = t; } }
    const p = q[bi], n = q[bi + 1]; if (best > p.w + (n.w - p.w) * bt || bi === 0 && bt === 0) continue;
    const ex = n.x - p.x, ey = n.y - p.y, l = hypot(ex, ey), s = (n.z - p.z) / l, h = p.z + (n.z - p.z) * bt; if (b.z < h - 2) continue;
    const c = 1 / Math.sqrt(1 + s * s), nx = -s * ex / l * c, ny = -s * ey / l * c, d = (b.z - h) * c - b.r;
    if (d < 1.5) b.ramp = r.n; if (d >= 0) continue;
    b.x -= nx * d; b.y -= ny * d; b.z -= c * d; contact(b, nx, ny, c, .2, 0, .02, 0); b.air = 0; return true;
  }
  return false;
}
function floorAt(b) { // the highest flat thing under the ball
  if (b.z < -8) return hypot(b.x - CORE[0], b.y - CORE[1]) < 170 ? CORE[3] : -400;
  let h = 0; if (b.z > 60) for (const w of walls) if (w.z1 > h && w.z1 <= b.z + 2 && w.up && !w.r && b.x > w.box[0] && b.x < w.box[2] && b.y > w.box[1] && b.y < w.box[3] && inside(w.p, b.x, b.y)) h = w.z1;
  return h;
}
function hitFlipper(b, f) {
  if (b.z - b.r * .6 > f.z1 || b.z + b.r * .6 < f.z0) return; const px = b.x - f.x, py = b.y - f.y, far = f.len + b.r + 4; if (px * px + py * py > far * far) return;
  const s = Math.sin(f.a), c = -Math.cos(f.a), L = f.len - f.r1, t = Math.max(0, Math.min(1, (px * s + py * c) / L)), dx = px - s * L * t, dy = py - c * L * t, d = hypot(dx, dy) || 1e-6, R = f.r0 + (f.r1 - f.r0) * t, o = R + b.r - d; if (o <= 0) return;
  let nx = dx / d, ny = dy / d; if (t > 0 && t < 1) { const k = (f.r0 - f.r1) / L; nx += s * k; ny += c * k; const l = hypot(nx, ny); nx /= l; ny /= l; } // the face leans with the taper
  b.x += nx * o; b.y += ny * o; const rx = s * L * t + nx * R, ry = c * L * t + ny * R, rn = rx * ny - ry * nx;
  const stop = (f.a === f.a1 && -rn * f.dir > 0) || (f.a === f.a0 && -rn * f.dir < 0), inv = stop ? 0 : rn * rn / f.I, v0x = b.velx, v0y = b.vely;
  const v = contact(b, nx, ny, 0, f.e, f.ef, f.mu, 0, -f.v * ry, f.v * rx, inv); if (inv) { const j = (b.velx - v0x) * nx + (b.vely - v0y) * ny; f.v -= j * rn / f.I; }
  if (v > 1.5 && clock.ms - (f.hitAt || 0) > 60) { f.hitAt = clock.ms; b.hitv = v; on.event(f.n, "collide", b, v); }
}
export function flip(f, d) { f.on = d; }
function stepFlipper(f) {
  let T = f.on ? f.dir * f.str : -f.dir * f.str * f.ret; const left = Math.abs(f.a1 - f.a); if (f.on && left < .105) T *= .75;
  f.v += T / f.I * DT; f.a += f.v * DT; const lo = Math.min(f.a0, f.a1), hi = Math.max(f.a0, f.a1);
  if (!(f.a === f.a) || !(f.v === f.v)) { f.a = f.on ? f.a1 : f.a0; f.v = 0; } // a flipper never stays broken
  if (f.a <= lo || f.a >= hi) { f.a = f.a <= lo ? lo : hi; f.v = Math.abs(f.v) > .12 ? -f.v * .22 : 0; }
}
function turn(b) { // the attitude of the ball, so that its scratches roll with it
  const a = DT * .5, q = b.q, x = b.wx * a, y = b.wy * a, z = b.wz * a; const n0 = q[0] + x * q[3] + y * q[2] - z * q[1], n1 = q[1] + y * q[3] + z * q[0] - x * q[2], n2 = q[2] + z * q[3] + x * q[1] - y * q[0], n3 = q[3] - x * q[0] - y * q[1] - z * q[2], l = 1 / Math.sqrt(n0 * n0 + n1 * n1 + n2 * n2 + n3 * n3); q[0] = n0 * l; q[1] = n1 * l; q[2] = n2 * l; q[3] = n3 * l;
}
function stepBall(b) {
  if (b.lock) return; if (b.gate > 0) b.gate--;
  b.vely += GY; b.velz -= GZ; const v = Math.sqrt(b.velx * b.velx + b.vely * b.vely); if (v > 110) { b.velx *= 110 / v; b.vely *= 110 / v; }
  const y0 = b.y; b.x += b.velx * DT; b.y += b.vely * DT; b.z += b.velz * DT;
  const core = b.z < -8;
  if (core || !hitRamps(b)) { const h = floorAt(b); if (b.z < h + b.r) { const fall = b.velz; b.z = h + b.r; contact(b, 0, 0, 1, FLOOR.e, 0, FLOOR.mu, 0); if (fall < -4) on.event("table", "land", b, -fall); b.air = 0; } else b.air++; }
  if (!core && b.z > 260) { b.z = 260; if (b.velz > 0) b.velz = 0; }
  if (b.z < 60) unbury(b); hitSegs(b); if (b.gone) return;
  for (const u of bumpers) { if (b.z - b.r > u.z1 || b.z + b.r < u.z0) continue; const dx = b.x - u.c[0], dy = b.y - u.c[1], R = u.r + b.r, d2 = dx * dx + dy * dy; if (d2 >= R * R) continue; const d = Math.sqrt(d2) || 1e-6, nx = dx / d, ny = dy / d; b.x += nx * (R - d); b.y += ny * (R - d); const q = contact(b, nx, ny, 0, .3, 0, .1, 0); u.lean = q >= 1 ? 0 : (u.lean || 0) + 1; /* a ball that leans on the skirt for a fifth of a second sets it off too */ if (q >= 1 || u.lean > 200) { u.lean = 0; b.velx += nx * u.f; b.vely += ny * u.f; u.at = clock.ms; u.dx = nx; u.dy = ny; on.event(u.n, "hit", b); if (b.gone) return; } }
  for (const k in flippers) hitFlipper(b, flippers[k]);
  // the plunger's head closes the foot of the launch lane
  if (b.x > 868 && b.y > 1900 && b.y + b.r > plunger.y + plunger.at) { b.y = plunger.y + plunger.at - b.r; if (plunger.v < 0) { b.vely = Math.min(b.vely, plunger.v); } else if (b.vely > 0) b.vely *= -.2; }
  // the spinner in the left orbit
  if (b.z < 60 && !core && Math.abs(b.x - spinner.c[0]) < spinner.len / 2 && (y0 - spinner.c[1]) * (b.y - spinner.c[1]) < 0) { spinner.v = -b.vely / 26; b.vely *= .97; }
  for (const t of triggers) { const o = t.box, low = t.s ? b.ramp === t.s || b.z > 45 : b.z < 62 && b.z > 0, now = low && b.x > o[0] && b.x < o[2] && b.y > o[1] && b.y < o[3]; if (now !== b.inT.has(t.n)) { if (now) b.inT.add(t.n); else b.inT.delete(t.n); t.at = clock.ms; on.event(t.n, now ? "hit" : "unhit", b); if (b.gone) return; } }
  for (const n in kickers) { const k = kickers[n], dx = b.x - k.x, dy = b.y - k.y, d = dx * dx + dy * dy; if (b.away === k) { if (d > (k.r + 6) * (k.r + 6)) b.away = null; continue; } if (!k.enabled || k.ball || d > k.r * k.r || b.z - b.r > k.z + k.h || b.z < k.z) continue; b.lock = k; k.ball = b; b.x = k.x; b.y = k.y; b.z = k.z + b.r; b.velx = b.vely = b.velz = b.wx = b.wy = b.wz = 0; on.event(k.n, "hit", b); return; }
  turn(b);
}
export function kick(k, angle, speed) { const b = k.ball; if (!b) return; k.ball = null; b.lock = null; b.away = k; const a = rad(angle); b.velx = Math.sin(a) * speed; b.vely = -Math.cos(a) * speed; b.velz = 0; }
export function nudge(angle, f) { const a = rad(angle); for (const b of balls) if (!b.lock) { b.velx += Math.sin(a) * f * (.6 + rand() * .4); b.vely -= Math.cos(a) * f * (.6 + rand() * .4); } }
function pair(a, b) {
  // two balls at nearly one height meet level: a few units of difference must not throw one of them into the air and over the lane guides
  const dx = b.x - a.x, dy = b.y - a.y, up = b.z - a.z, dz = Math.abs(up) < 8 ? 0 : up, R = a.r + b.r, d2 = dx * dx + dy * dy + dz * dz; if (d2 >= R * R || d2 === 0) return; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, M = a.m + b.m, o = R - d;
  a.x -= nx * o * b.m / M; a.y -= ny * o * b.m / M; b.x += nx * o * a.m / M; b.y += ny * o * a.m / M; const v = (b.velx - a.velx) * nx + (b.vely - a.vely) * ny + (b.velz - a.velz) * nz; if (v >= 0) return;
  const j = -(1 + (v < -.3 ? .9 : 0)) * v / (1 / a.m + 1 / b.m); a.velx -= j * nx / a.m; a.vely -= j * ny / a.m; a.velz -= j * nz / a.m; b.velx += j * nx / b.m; b.vely += j * ny / b.m; b.velz += j * nz / b.m; if (v < -1) on.collide(a, b, -v);
}
export function step() {
  clock.ms++;
  for (const k in flippers) stepFlipper(flippers[k]);
  if (plunger.held) { plunger.pull = Math.min(1, plunger.pull + .0008) /* full in 1.25 s: 0.2 s of hold for lane G, 0.46 s for lane P */; plunger.v = 0; plunger.at = plunger.pull * 70; } else if (plunger.v < 0) { if (plunger.at <= -4) plunger.v = 0; else plunger.at += plunger.v * DT; } else if (plunger.at) { plunger.at *= .98; if (Math.abs(plunger.at) < .05) plunger.at = 0; }
  for (let i = balls.length - 1; i >= 0; i--) if (balls[i]) stepBall(balls[i]);
  for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) { const a = balls[i], b = balls[j]; if (a.lock || b.lock || Math.abs(a.x - b.x) > 60 || Math.abs(a.y - b.y) > 60) continue; pair(a, b); }
  for (const w of rising) if (w.rise && clearOf(w)) { w.up = true; w.rise = false; }
  if (spinner.v) { const w = Math.floor(spinner.a / 6.28318); spinner.a += spinner.v * DT; spinner.v *= .9988; if (Math.floor(spinner.a / 6.28318) !== w) on.event("spinner", "spin", null); if (Math.abs(spinner.v) < .035) { spinner.v = 0; spinner.a = Math.round(spinner.a / 6.28318) * 6.28318; } }
  gate.a = Math.max(0, gate.a + gate.v * DT); gate.v = gate.a > 0 ? gate.v - .02 : 0; if (gate.a > 1.5) { gate.a = 1.5; gate.v = 0; }
}
export function firePlunger() { if (!plunger.held) return; plunger.held = false; plunger.v = -(16 + 48 * plunger.pull); plunger.pull = 0; }
