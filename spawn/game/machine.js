// Runs the rules on the physics: events, clocks, buttons.
import * as P from "./physics.js";
import { $T, $tr, host } from "./vb.js";
import * as R from "./rules.js";
export { P, R, $T as T, host };
const call = (n, a) => { const f = R[n]; if (f) { f(a); return true; } return false; };
P.on.event = (name, kind, b, v) => { const old = $T.activeball; $T.activeball = b; try { call(name + "_" + kind, v); if (host.event) host.event(name, kind, b, v); } finally { $T.activeball = old; } };
P.on.collide = (a, b, v) => R.onballballcollision(a, b, v);
const every = [["gametimer", 100], ["animtimer", 16], ["rollingtimer", 10], ["bottimer", 10], ["gmtimer", 33]].map(([n, ms]) => ({ n, ms, t: ms })), slings = [["leftslingshot", 50], ["rightslingshot", 50]].map(([n, ms]) => ({ n, ms, t: 0 }));
export function start() { R.table1_optionevent(0); R.table1_init(); }
export function tick() { // a thousandth of a second
  P.step();
  for (const e of every) if (--e.t <= 0) { e.t = e.ms; const o = $T[e.n]; if (!o || o.enabled !== false) call(e.n + "_timer"); }
  for (const e of slings) if ($tr($T[e.n].timerenabled)) { if (--e.t <= 0) { e.t = e.ms; call(e.n + "_timer"); } } else e.t = e.ms;
}
export function frame() { call("frametimer_timer"); }
export const key = (n, down) => (down ? R.table1_keydown : R.table1_keyup)($T[n + "key"] ?? $T[n]);
