// Last Invention, the pinball machine: loads it, runs it, shows it.
import * as L from "./look.js";
import "./stand.js"; import "./under.js"; import "./solid.js"; import "./wire.js"; import "./clear.js"; import "./ball.js"; import { fin } from "./screen.js";
import { pack, unpackMesh, picture } from "./game/assets.js";
import { P, R, T, host, start, tick, frame, key } from "./game/machine.js";
import { ui, listen, pads, release } from "./game/input.js";
import { mute, hush } from "./game/sound.js";
import { loadDisplay, drawDisplay, setOver, setHint, line, wash } from "./game/display.js";
import * as V from "./game/view.js";
import { dev } from "./dev.js";
import { board, boardStep, refresh, best } from "./board.js";
export const G = { P, R, T, V, key, L, fin, ready: false, speed: 1, host };
const paint = (k, b) => { const c = L.paperOf[k], x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(b, 0, 0, c.width, c.height); if (b.close) b.close(); gpu.writeTexture(c); if (k === "skinIn") L.turns.skin = 30; };
async function load() {
  const both = pack("both"), art = pack(L.small ? "small" : "big"), s = L.small ? "_s" : "", m = await pack("mesh");
  await unpackMesh(m["solid.mesh"], L.solidV, null, L.solidI); await unpackMesh(m["clear.mesh"], L.clearV, null, L.clearI); await unpackMesh(m["wire.mesh"], L.wireV, L.wireL, L.wireI);
  for (const a of [L.solidV, L.solidI, L.clearV, L.clearI, L.wireV, L.wireL, L.wireI]) gpu.writeBuffer(a);
  const b = await both; await loadDisplay(b["dots.bin"]); for (const n of ["rough", "insert", "env"]) paint(n, await picture(b[n + ".webp"]));
  const a = await art; for (const [k, f] of [["skinIn", "skin"], ["la", "la"], ["lb", "lb"], ["lc", "lc"], ["ld", "ld"]]) paint(k, await picture(a[f + s + ".webp"]));
}
let made = false, eye = null, left = 0, idle = 0, shots = 0; const warned = {};
// done from the frame loop, on every player's own device; the room's rules would do it once for everybody
let helpBtn = null;
const sit = () => { if (made || !me) return; made = true; for (const k of ["solid", "wire", "clear", "ball"]) spawn({ at: [1, 0, 0, 0], [k]: true, seat: true, player: me }); eye = spawn({ at: [1, 0, 9, 12], rotation: [-.9, 0, 0], camera: .7, seat: true, player: me }); helpBtn = spawn({ seat: true, player: me, press: {}, class: "htp", style: "position:absolute;top:14px;right:14px;height:44px;padding:0 14px 0 10px;display:flex;align-items:center;gap:10px;background:rgba(12,10,24,.86);border:2px solid #35e0c8;border-radius:10px;box-shadow:0 3px 0 #0a6b62;cursor:pointer;font:italic 800 15px system-ui,sans-serif;letter-spacing:.04em;color:#fff;z-index:5; &:hover { background:rgba(24,34,52,.95); } &:active { transform:translateY(2px);box-shadow:0 1px 0 #0a6b62; } @media (max-width:700px) { display:none; }", children: [{ text: "?", style: "width:26px;height:26px;border-radius:50%;background:#35e0c8;color:#0c0a18;display:flex;align-items:center;justify-content:center;font:800 17px system-ui,sans-serif;" }, { class: "t", text: "HOW TO PLAY" }, { class: "k", text: "H", style: "border:1.5px solid #8a8fa8;border-radius:5px;padding:1px 7px;font:600 12px system-ui,sans-serif;color:#c9cde0;" }] }); };
let save = {}; const keep = () => { try { storage.write("pinball", new TextEncoder().encode(JSON.stringify(save)).buffer).catch(() => {}); } catch {} };
// the rules ask the shared board through the same door as their saved values: ONLINE, TOP0 to TOP9 and MINE to read, POST to send a finished score
host.load = (k) => { if (k === "ONLINE") return board.ready ? "1" : ""; if (k === "MINE") { const m = board.mine; return m ? m.rank + "|" + m.name + "|" + m.score : ""; } if (k.startsWith("TOP")) { const r = board.rows.find((r) => r.rank === +k.slice(3) + 1); return r ? r.name + "|" + r.score : ""; } return save[k] ?? ""; };
host.save = (k, v) => { if (k === "POST") { best(v); refresh(); return; } save[k] = v; keep(); };
const options = () => { host.options["LUMEN speaks"] = save.voice ?? 1; host.options["Music volume"] = (save.music ?? 6) / 10; mute(!!save.mute); V.cam.whole = !!save.whole; };
(async () => { try { const b = await storage.read("pinball"); if (b) save = JSON.parse(new TextDecoder().decode(b)) || {}; } catch {} options(); start(); await load(); G.ready = V.cam.ready = true; console.log("machine ready"); })().catch((e) => console.error("load", e.message, e.stack));
listen();
// the menu lives on the display: flippers choose, start changes
const HELP = [["THE GOAL", "PLAY ALL EIGHT STAGES", "REACH AGI, THEN TAKE", "THE SINGULARITY"], ["THE DISPLAY", "THE MIDDLE LINE ALWAYS", "NAMES YOUR NEXT SHOT", "ARROWS LIGHT IT TOO"], ["SKILL SHOT", "HOLD THE PLUNGER:", "SHORT G, MIDDLE P, FULL U", "HIT THE FLASHING LANE"], ["ZERO SHOT", "HOLD LEFT FLIPPER AT", "LAUNCH. MIDDLE RAMP OR", "THE SEED: 5 MILLION"], ["STAGES", "TERMINAL, LEFT SAUCER,", "STARTS THE LIT STAGE", "2 RAMPS WAKE IT AGAIN"], ["BUDGET", "EVERY STAGE IS TIMED", "EACH PAYING HIT: +8 SEC", "SIDE RAMP BUYS IT BACK"], ["CAPABILITY", "3 LEFT RAMPS: ONE STEP", "IT MULTIPLIES ALL SCORES", "BE FIRST TO AGI"], ["ALIGNMENT", "3 RIGHT RAMPS: ONE STEP", "IT MULTIPLIES THE BONUS", "AND PICKS THE ENDING"], ["WARNING SHOT", "CAPABILITY 3 AHEAD:", "RIGHT RAMP IN 15 SEC", "OR LOSE A STEP"], ["TRAINING RUN", "DROP R-E-D: LOCK IS LIT", "MIDDLE RAMP LOCKS A BALL", "ORBITS, RAMPS: JACKPOTS"], ["SELF-IMPROVEMENT", "HIT THE SEED 4 TIMES", "LOOPS BUILD THE JACKPOT", "MIDDLE RAMP COLLECTS"], ["SWARM", "40 BUMPER HITS, THEN", "EITHER LOOP. EACH RAMP", "ADDS ANOTHER AGENT"], ["THE LOOP", "G-P-U LANES CHARGE IT", "EACH LAP PAYS DOUBLE", "BOTH FLIPPERS BANK IT"], ["LATENT SPACE", "3 RIGHT RAMPS LIGHT IT", "FIND DECEPTION IN THE", "BOX, THEN THE HOLE"], ["THE LAB", "RIGHT SAUCER. D-A-T-A", "EARNS A PROMPT. 6 FLIGHTS", "OPEN A MINI GAME"], ["MINI GAMES", "SIX ON THIS DISPLAY", "FLIPPERS AND START PLAY", "ALL SIX: 25 MILLION"], ["SAVES", "GUARDRAIL: R-E-D DOWN", "CHECKPOINT: 60 SPINS", "BALL SAVE: 14 SECONDS"], ["BONUS", "SHOTS, CHAINS, STAGES,", "FLIGHTS. TIMES LANES,", "TIMES ALIGNMENT"], ["THE ENDING", "ALIGNMENT 4 OR MORE:", "THE LAST INVENTION", "3 OR LESS: IT TURNS"]];
const items = [["PLAY ON", () => ""], ["HOW TO PLAY", () => ""], ["LUMEN", () => save.voice === 0 ? "SILENT" : "SPEAKS"], ["MUSIC", () => String(save.music ?? 6)], ["SOUND", () => save.mute ? "OFF" : "ON"], ["VIEW", () => save.whole ? "WHOLE TABLE" : "FOLLOW BALL"], ["LEAVE GAME", () => ""]];
const change = (n) => { if (n === 2) save.voice = save.voice === 0 ? 1 : 0; if (n === 3) save.music = ((save.music ?? 6) + 1) % 11; if (n === 4) save.mute = !save.mute; if (n === 5) save.whole = !save.whole; options(); R.table1_optionevent(0); if (n === 2 && save.voice === 0) R.voicestop(); keep(); };
const menu = (on) => { ui.menu = on ? { n: 0 } : null; if (on) release(); hush(on); setOver(on ? () => { wash(.12); const m = ui.menu, [a, b] = items[m.n]; if (m.help != null) { const h = HELP[m.help]; line(h[0], 3, "g"); line(h[1], 17, "w"); line(h[2], 28, "w"); line(h[3], 39, "w"); line((m.help + 1) + " OF " + HELP.length + "  FLIPPERS TURN", 53, "c"); return; } line("PAUSED", 3, "g"); line(a + (b() ? " " + b() : ""), 22, "w", a.length + b().length > 12 ? 0 : 1); line("FLIPPERS CHOOSE", 41, "a"); line(m.n === 1 ? "START: READ" : m.n === 0 || m.n === 6 ? "START: DO IT" : "START: CHANGE", 52, "c"); } : null); };
ui.onMenu = (k) => { const m = ui.menu; if (k === "mute") return change(4); if (k === "view") return change(5); if (k === "voice") return change(2); if (k === "help") { if (m && m.help != null) { m.help = null; if (m.only) menu(false); } else { if (!m) { menu(true); ui.menu.only = true; } ui.menu.help = 0; } return; } if (k === "menu") { if (m) menu(false); else if (R.ingame) menu(true); return; } if (!m) return; if (m.help != null) { if (k === "leftflipper") m.help = (m.help + HELP.length - 1) % HELP.length; else if (k === "rightflipper") m.help = (m.help + 1) % HELP.length; else if (k === "startgame" || k === "plunger") { m.help = null; if (m.only) menu(false); } return; } if (k === "leftflipper") m.n = (m.n + items.length - 1) % items.length; else if (k === "rightflipper") m.n = (m.n + 1) % items.length; else if (k === "startgame" || k === "plunger") { if (m.n === 0) menu(false); else if (m.n === 1) m.help = 0; else if (m.n === 6) { menu(false); leave(); } else change(m.n); } };
const leave = () => { R.leavegame(); for (const b of P.balls) if (b.x > 868 && b.y > 1500 && !b.lock) b.vely = -48; };
on("frame", (now, dt) => {
  boardStep(); if (!R.ingame) refresh(); if (helpBtn?.press?.pressed) ui.onMenu("help");
  sit();
  if (now < 30) for (const t of having("stand")) destroy(t);
  if (!(dt > 0) || !(dt < 1e3)) { if (!warned.dt) { warned.dt = 1; console.warn('frame time', String(dt)); } dt = .016; } dt = Math.max(.001, Math.min(.12, dt)); pads(); if (G.ready && !G.hold && !ui.menu) { left += dt * 1000 * G.speed; let n = Math.min(120 * G.speed, Math.floor(left)); left -= n; if (left > 200) left = 0; while (n--) tick(); frame(); }
  if (dev && G.ready) dev(G, now);
  V.moveParts(dt); V.lights(dt, now); const o = V.follow(dt, canvas.width, canvas.height, now); if (eye) { eye.at = o.at; eye.rotation = o.rotation; eye.camera = o.camera; }
  if (G.ready && drawDisplay()) gpu.writeTexture(L.dots);
  if (L.turns.skin > 0) L.turns.skin--;
  // how to play, said on the display when it helps
  { const th = ui.touch || L.small, lane = R.ingame && P.balls.some((b) => b.x > 868 && b.y > 1850 && Math.abs(b.vely) < 1.5); idle = lane && !P.plunger.held ? idle + dt : 0; const at = Math.floor(now / 4) % 4; if (lane && P.plunger.held) shots++;
    setHint(ui.menu ? null : !R.ingame && !R.enton && !R.maton ? (at === 1 ? (th ? "TAP TO START" : "SPACE TO START") : at === 3 ? (th ? "TAP LEFT, TAP RIGHT" : "SHIFT KEYS FLIP") : at === 2 ? (th ? "TAP HERE: HOW TO PLAY" : "H: HOW TO PLAY") : null) : lane && P.plunger.held && R.waiting ? /* which top lane this much pull reaches, as measured */ (P.plunger.pull < .4 ? "POWER: SOFT" : P.plunger.pull < .57 ? "POWER: LANE G" : P.plunger.pull < .995 ? "POWER: LANE P" : "POWER: LANE U"): idle > 1.6 && shots < 400 && !(R.msgt > 0) ? (th ? "HOLD RIGHT, LET GO" : "HOLD SPACE, LET GO") : null); }
  // the display hangs beside the table on a wide screen and above it on a tall one
  const W = canvas.width, H = canvas.height, [sl, st] = canvas.safeArea || [0, 0], wide = W > H * 1.15, w = wide ? Math.max(.21, Math.min(.3, 300 / W)) * W : Math.min(W * .94, H * .6), x = wide ? sl + W * .014 : (W - w) / 2, y = st + (wide ? W * .014 : W * .02), show = G.noHud ? 0 : V.cam.hud; ui.box = [x, y, w, w / 3]; fin.set(show > .02 ? [x / W, y / H - (1 - show) * .4, w / W, w / 3 / H] : [0, 0, 0, 0], 36);
  // a number that is not one must never reach the pictures: it would black out the whole table
  [L.mats, L.glo, L.lamps, L.emits, L.ballsB].forEach((a, k) => { for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) { if (!warned[k]) { warned[k] = 1; console.warn('bad number in', ['mats', 'glo', 'lamps', 'emits', 'balls'][k], i, String(a[i])); } a[i] = 0; } });
  for (const a of [L.mats, L.glo, L.lamps, L.emits, L.ballsB, fin]) gpu.writeBuffer(a);
});
