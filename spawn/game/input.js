// Keys, pads and thumbs. The machine has a left and a right button, a plunger, a start button, and someone to shove it.
import { P, R, key } from "./machine.js";
import { wake } from "./sound.js";
export const ui = { touch: false, menu: null, onMenu() {}, box: [0, 0, 0, 0], used: 0 };
const MAP = { ShiftLeft: "leftflipper", KeyZ: "leftflipper", ArrowLeft: "leftflipper", ControlLeft: "leftflipper", ShiftRight: "rightflipper", Slash: "rightflipper", ArrowRight: "rightflipper", ControlRight: "rightflipper", Enter: "startgame", NumpadEnter: "startgame", Digit1: "startgame", Space: "plunger", ArrowDown: "plunger", KeyA: "lefttilt", KeyD: "righttilt", KeyW: "centertilt", ArrowUp: "centertilt", Escape: "menu", KeyP: "menu", KeyM: "mute", KeyC: "view", KeyV: "voice", KeyH: "help", F1: "help", KeyT: "top" };
import { onJar } from '../tipJar.js';
const held = {};
export function press(k, d, src = "k") { // a button stays down while any key or thumb holds it
  const h = held[k] || (held[k] = new Set()), was = h.size > 0; if (d) h.add(src); else h.delete(src); const now = h.size > 0; if (was === now) return; if (d) { wake(); ui.used = 1; }
  if (ui.menu || k === "menu" || k === "mute" || k === "view" || k === "voice" || k === "help" || k === "top") { if (d) ui.onMenu(k); if (d) return; if (ui.menu) return; }
  if (["menu", "mute", "view", "voice", "help", "top"].includes(k)) return; if (d && k === "plunger" && !R.ingame && !R.enton) return key("startgame", true); key(k, d);
}
export const release = () => { for (const k in held) if (held[k].size) { held[k].clear(); if (/flipper|plunger/.test(k)) key(k, false); } };
const waiting = () => P.balls.some((b) => b.x > 868 && b.y > 1850 && Math.abs(b.vely) < 2), fingers = new Map();
export function listen() {
  // Browsers lose key releases: with both Shift (or Control) keys down, letting one go sends nothing, and while Command is down no other key reports its release.
  // So every key event is also read for which modifiers are still down, and a key the browser no longer holds is let go here.
  const mods = (e) => { if (!e.shiftKey) { press("leftflipper", false, "ShiftLeft"); press("rightflipper", false, "ShiftRight"); } if (!e.ctrlKey) { press("leftflipper", false, "ControlLeft"); press("rightflipper", false, "ControlRight"); } };
  const drop = () => { for (const k in held) for (const src of [...held[k]]) if (src.length > 3 && src !== "pad" && src[0] !== "t") press(k, false, src); };
  addEventListener("keydown", (e) => { if (e.code.startsWith("Meta") || e.metaKey) return drop(); mods(e); const k = MAP[e.code]; if (!k || e.altKey) return; e.preventDefault(); press(k, true, e.code); }); // a repeat presses again: it mends a first press that was lost
  addEventListener("keyup", (e) => { if (e.code.startsWith("Meta")) return drop(); const k = MAP[e.code]; if (k) { e.preventDefault(); press(k, false, e.code); } mods(e); });
  addEventListener("blur", release); addEventListener("visibilitychange", release);
  const down = (id, x, y) => { if (onJar(x,y)) return; wake(); if (ui.btns && y < 110 && x > canvas.width - 230) return; if (ui.viewRect && x > ui.viewRect[0] - 6 && x < ui.viewRect[0] + ui.viewRect[2] + 6 && y > ui.viewRect[1] - 6 && y < ui.viewRect[1] + ui.viewRect[3] + 8) return; /* the how to play button, top right, takes its own presses */ const [l, t, w, h] = ui.box; if (x > l - 8 && x < l + w + 8 && y < t + h + 12 && y > t - 12) { if (ui.menu) { press((x - l) / w < .3 ? "leftflipper" : (x - l) / w > .7 ? "rightflipper" : "startgame", true, id); return fingers.set(id, { k: (x - l) / w < .3 ? "leftflipper" : (x - l) / w > .7 ? "rightflipper" : "startgame", x, y }); } if (R.ingame && !R.vidon && !R.enton) return press("menu", true, id), press("menu", false, id); if (!R.ingame && !R.enton && !R.maton) return press("help", true, id), press("help", false, id); }
    const k = !R.ingame && !R.enton || R.vidon && x > canvas.width * .33 && x < canvas.width * .67 ? "startgame" : x < canvas.width / 2 ? "leftflipper" : waiting() ? "plunger" : R.enton && y < canvas.height * .6 ? "startgame" : "rightflipper"; press(k, true, id); fingers.set(id, { k, x, y }); };
  const up = (id) => { const f = fingers.get(id); if (f) { press(f.k, false, id); fingers.delete(id); } };
  const move = (id, x, y) => { const f = fingers.get(id); if (f && !f.n && f.y - y > 70 && Math.abs(x - f.x) < 60 && f.k !== "plunger") { f.n = 1; key(f.k === "leftflipper" ? "lefttilt" : "righttilt", true); } };
  addEventListener("touchstart", (e) => { ui.touch = true; e.preventDefault(); for (const t of e.changedTouches) down("t" + t.identifier, t.clientX, t.clientY); }, { passive: false });
  addEventListener("touchmove", (e) => { e.preventDefault(); for (const t of e.changedTouches) move("t" + t.identifier, t.clientX, t.clientY); }, { passive: false });
  for (const n of ["touchend", "touchcancel"]) addEventListener(n, (e) => { for (const t of e.changedTouches) up("t" + t.identifier); });
  addEventListener("mousedown", (e) => { if (!ui.touch && !e.button) down("m", e.clientX, e.clientY); }); addEventListener("mouseup", () => up("m"));
}
let was = {};
export function pads() { const g = [...(navigator.getGamepads?.() || [])].find(Boolean); if (!g) { for (const k in was) if (was[k]) press(k, false, "pad"); was = {}; return; } const b = (...i) => i.some((n) => (g.buttons[n]?.value || 0) > .35), now = { leftflipper: b(4, 6, 14), rightflipper: b(5, 7, 1), plunger: b(0) || (g.axes[3] || 0) > .5, startgame: b(9), menu: b(8), centertilt: b(12), lefttilt: b(2), righttilt: b(3) }; for (const k in now) if (now[k] !== !!was[k]) press(k, now[k], "pad"); was = now; }
