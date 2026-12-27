// What the rules expect of the machine they were written for: VBScript's words, and every part of the table by its name.
import * as P from "./physics.js";
import D from "./tabledata.js";
import NAMES from "./names.js";
export const host = { play() {}, stop() {}, load() { return ""; }, save() {}, log() {}, params: ["", "", "", "", "", ""], options: {} };
// ---- words
export const $n = (v) => v === true ? -1 : v === false || v == null ? 0 : typeof v === "string" ? Number(v) || 0 : v;
export const $tr = (v) => v === true || v !== false && v != null && $n(v) !== 0;
export const $eq = (a, b) => { if (a === b) return true; if (a == null) return b == null || b === "" || b === 0 || b === false; if (b == null) return $eq(b, a); if (typeof a === "boolean" || typeof b === "boolean") return typeof a !== "string" && typeof b !== "string" && $n(a) === $n(b); return false; };
const logic = (f, g) => (a, b) => typeof a === "boolean" && typeof b === "boolean" ? f(a, b) : g(cint($n(a)), cint($n(b)));
export const $and = logic((a, b) => a && b, (a, b) => a & b), $or = logic((a, b) => a || b, (a, b) => a | b), $not = (a) => typeof a === "boolean" ? !a : a == null ? true : ~cint($n(a));
export const $str = (v) => v == null ? "" : v === true ? "True" : v === false ? "False" : String(v);
export const cint = (v) => { v = $n(v); const f = Math.floor(v), d = v - f; return d > .5 || d === .5 && f % 2 !== 0 ? f + 1 : f; }, clng = cint;
export const $mod = (a, b) => cint(a) % cint(b), $idiv = (a, b) => Math.trunc(cint(a) / cint(b));
export const $dim = (a, b) => b === undefined ? new Array(a + 1).fill(null) : Array.from({ length: a + 1 }, () => new Array(b + 1).fill(null));
export const $list = (a) => a === P.balls ? a.slice() : a;
export const abs = (v) => Math.abs($n(v)), int = (v) => Math.floor($n(v)), fix = (v) => Math.trunc($n(v)), rnd = () => P.rand(), cdbl = (v) => Number(v), csng = cdbl, cstr = $str, len = (s) => $str(s).length;
export const mid = (s, i, n) => $str(s).substr(i - 1, n), left = (s, n) => $str(s).slice(0, n), right = (s, n) => n ? $str(s).slice(-n) : "", ubound = (a) => a.length - 1, split = (s, d) => s === "" ? [] : s.split(d === undefined ? " " : d), array = (...a) => a;
export const log = Math.log, sqr = Math.sqrt, sin = Math.sin, cos = Math.cos, tan = Math.tan, atn = Math.atan, asc = (s) => s.charCodeAt(0), chr = String.fromCharCode, instr = (a, b, c) => c === undefined ? $str(a).indexOf(b) + 1 : $str(b).indexOf(c, a - 1) + 1, string = (n, s) => $str(s).charAt(0).repeat(n), trim = (s) => $str(s).trim();
export const rgb = (r, g, b) => r | g << 8 | b << 16, sgn = (v) => Math.sign($n(v)), isarray = Array.isArray, isempty = (v) => v == null, isobject = (v) => v !== null && typeof v === "object", ucase = (s) => s.toUpperCase(), lcase = (s) => s.toLowerCase(), getref = (f) => f, timer = () => P.clock.ms / 1000;
export const getcustomparam = (i) => host.params[i] || "", loadvalue = (g, k) => host.load(k), savevalue = (g, k, v) => host.save(k, v), playsound = (...a) => host.play(...a), stopsound = (n) => host.stop(n), getballs = () => P.balls.slice(), nudge = (a, f) => P.nudge(a, f);
// ---- parts
export const $T = {}; const T = $T;
for (const n of NAMES) T[n] = { name: n, x: 0, y: 0, z: 0, state: 0, visible: true, image: "", opacity: 0, rotx: 0, roty: 0, rotz: 0, size_x: 1, size_y: 1, size_z: 1, color: 0, enabled: true, blenddisablelighting: 0 };
for (const n in P.kickers) { const k = P.kickers[n]; T[n] = Object.assign(k, { name: n, kick: (a, s) => P.kick(k, a, s), createball: () => k.createsizedballwithmass(25, 1), createsizedballwithmass(r, m) { const b = P.addBall(k.x, k.y, k.z + r, r, m); b.lock = k; k.ball = b; return b; }, destroyball() { if (k.ball) P.removeBall(k.ball); } }); }
for (const t of P.triggers) T[t.n] = Object.assign(t, { name: t.n, destroyball() { P.removeBall(T.activeball); } });
for (const n in P.flippers) { const f = P.flippers[n]; T[n] = Object.assign(f, { rotatetoend() { P.flip(f, true); }, rotatetostart() { P.flip(f, false); }, get currentangle() { return f.a * 180 / Math.PI; } }); }
for (const w of P.walls) { const o = T[w.n] || (T[w.n] = { name: w.n }); Object.defineProperty(o, "isdropped", { get: () => !w.up, set: (v) => { P.setUp(w, !$tr(v)); } }); const n = w.p.length / 2; let x = 0, y = 0; for (let i = 0; i < n; i++) { x += w.p[i * 2] / n; y += w.p[i * 2 + 1] / n; } o.x = x; o.y = y; }
for (const b of P.bumpers) T[b.n] = Object.assign(b, { x: b.c[0], y: b.c[1] });
T.plunger = { x: 898, y: 2105, pullback() { P.plunger.held = true; }, fire() { P.firePlunger(); } };
T.spinner = { x: D.spin.c[0], y: D.spin.c[1] };
T.inserts = Object.keys(D.lights).map((n) => { const [x, y, shape, size, turn, col] = D.lights[n], c = parseInt(col.slice(1), 16); return T[n] = { name: n, x, y, shape, size, turn, state: 0, color: rgb(c >> 16, c >> 8 & 255, c & 255), colorfull: 0 }; });
T.gi = Array.from({ length: 15 }, () => ({ color: 0, intensity: 0 })); T.leds = Array.from({ length: D.leds }, () => ({ material: "Led0", blenddisablelighting: 0 })); T.glyphs = Array.from({ length: 96 }, () => ({ visible: false, image: "" })); T.vidsprites = Array.from({ length: 40 }, () => ({ visible: false, image: "" }));
T.table1 = { width: 952.94, height: 2164.7, showdt: false, option: (n, a, b, s, d) => host.options[n] === undefined ? d : host.options[n] }; T.renderingmode = 0; T.debug = { print: (...a) => host.log(...a) };
Object.defineProperty(T, "gametime", { get: () => P.clock.ms });
["plungerkey", "startgamekey", "leftflipperkey", "rightflipperkey", "lefttiltkey", "righttiltkey", "centertiltkey", "mechanicaltilt"].forEach((k, i) => { T[k] = 101 + i; });
for (const k of ["lsling1", "lsling2", "rsling1", "rsling2"]) T[k].visible = false; T.eye.x = 437; T.eye.y = 620; T.eye.z = 172;
for (const k of ["gmtimer", "bottimer"]) T[k].enabled = false; T.leftslingshot.timerenabled = T.rightslingshot.timerenabled = 0;
