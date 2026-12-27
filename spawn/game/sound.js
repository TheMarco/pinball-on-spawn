// The machine's voice: knocks and bells, the music, LUMEN's lines. Packs are fetched when they are first needed.
import { pack } from "./assets.js";
import { host } from "./vb.js";
let c = null, bus = {}, noise = null; const buf = new Map(), live = new Map(), packs = new Map(); export const sound = { muted: false, paused: false };
const group = (n) => n.startsWith("mus_") ? "mus" + n.slice(4) : n.startsWith("vo_") ? "vo" : "fx";
const files_ = (g) => { let p = packs.get(g); if (!p) { p = pack(g); packs.set(g, p); p.catch(() => packs.delete(g)); if (g.startsWith("mus")) for (const k of packs.keys()) if (k.startsWith("mus") && k !== g && packs.size > 8) { packs.delete(k); buf.delete("mus_" + k.slice(3)); break; } } return p; };
function decoded(n) { let b = buf.get(n); if (!b) { b = files_(group(n)).then((z) => { const f = z[n + ".mp3"]; if (!f) throw new Error("no sound " + n); return c.decodeAudioData(f.slice().buffer); }); buf.set(n, b); b.then((v) => buf.set(n, v), () => buf.set(n, null)); } return b; }
export function wake() { // browsers let sound begin at the first press
  if (c) { if (c.state !== "running" && !sound.paused) c.resume(); return; }
  c = new AudioContext({ latencyHint: "interactive" }); c.resume(); const G = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; };
  const lim = c.createDynamicsCompressor(); lim.threshold.value = -4; lim.ratio.value = 16; lim.knee.value = 2; lim.attack.value = .002; lim.release.value = .12; lim.connect(c.destination); bus.all = G(sound.muted ? 0 : 1, lim); bus.fx = G(.9, bus.all); bus.mus = G(1.25, bus.all); bus.rad = G(1.15, bus.all);
  noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = noise.getChannelData(0); let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; a = a * .985 + w * .12; b = b * .8 + w * .2; d[i] = a * .7 + b * .25; }
  files_("fx").then((z) => { for (const n in z) decoded(n.slice(0, -4)); }).catch(() => {}); files_("vo").catch(() => {}); for (const [n, a] of [...live]) if (a.wait) { live.delete(n); play(n, ...a.args); }
}
const stopOne = (n, fade = .03) => { const a = live.get(n); if (!a) return; live.delete(n); a.dead = true; if (a.g) { a.g.gain.setTargetAtTime(0, c.currentTime, fade); const s = a.s; setTimeout(() => { try { s.stop(); } catch {} a.g.disconnect(); }, fade * 5000 + 40); } };
function roll(n, vol, pan, pitch) { // the ball on the wood: a low rumble that brightens with speed
  let a = live.get(n); if (!a) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = noise; s.loop = true; f.type = "bandpass"; f.Q.value = .8; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(p); p.connect(bus.fx); s.start(0, Math.random() * 2); a = { s, f, g, p }; live.set(n, a); }
  const t = c.currentTime, v = Math.min(1, Math.sqrt(Math.max(0, vol)) * 1.4); a.g.gain.setTargetAtTime(v * .5, t, .04); a.f.frequency.setTargetAtTime(170 + 900 * v, t, .05); a.s.playbackRate.setTargetAtTime(.7 + v * .7, t, .05); a.p.pan.setTargetAtTime(pan * .6, t, .05);
}
let talking = 0; const talk = (d) => { talking = Math.max(0, talking + d); bus.fx.gain.setTargetAtTime(talking ? .4 : .9, c.currentTime, talking ? .05 : .25); }; // while LUMEN speaks the bells and knocks step back, as the music does
const gap = new Map(); // when each short sound last began: a ball that rattles on a wall must not fire the same clank many times a second
export async function play(n, loop = 0, vol = 1, pan = 0, rnd = 0, pitch = 0, same = 0) {
  n = String(n).toLowerCase(); loop = +loop < 0 ? 1 : 0; /* as in the table: only a count below 0 goes on for ever */ if (host.quiet) return; vol = Math.max(0, Math.min(1.5, +vol || 0)); pan = Math.max(-1, Math.min(1, +pan || 0));
  const music = n.startsWith("mus_"), keep = music || n.startsWith("vo_"); if (!c) { if (music) { for (const k of live.keys()) if (k.startsWith("mus_")) live.delete(k); live.set(n, { wait: 1, args: [loop ? -1 : 0, vol, pan, rnd, pitch, same] }); } return; }
  if (n.startsWith("fx_ballrolling")) return roll(n, vol, pan, pitch); if (n.startsWith("fx_ball_drop")) n = "fx_ball_drop"; if (sound.paused && !music) return;
  if (!keep && !loop) { const t = c.currentTime; if (t - (gap.get(n) ?? -1) < .07) return; gap.set(n, t); if (n.startsWith("metalhit")) vol *= .55; else if (n === "fx_spinner") vol *= .5; }
  if (n.startsWith("sfx_")) vol *= .55; /* measured with tools/mixcheck.py: the made effects stood 8 dB over the music */
  const cur = live.get(n); if (cur && (music || same && loop)) { cur.vol = vol; if (cur.g) cur.g.gain.setTargetAtTime(vol, c.currentTime, vol < .3 ? .1 : .3); return; } if (vol < .004 && !music) return;
  const a = { vol }; if (keep || loop) { if (cur) stopOne(n); live.set(n, a); } let b = decoded(n); if (!b) return; if (b.then) { try { b = await b; } catch (e) { console.warn("sound", n, e.message); if (live.get(n) === a) live.delete(n); return; } if (a.dead || !keep && !loop && !buf.get(n)) return; }
  // music goes round with a slow crossfade from its end into its start: a made track does not meet itself cleanly at the seam
  if (music && loop && b.duration > 12) { const g = c.createGain(), X = 2.5, len = b.duration - .06; g.gain.value = 0; g.gain.setTargetAtTime(a.vol, c.currentTime, .4); g.connect(bus.mus); a.g = g;
    const run = (first) => { if (a.dead || live.get(n) !== a) return; const s = c.createBufferSource(), e = c.createGain(), t = c.currentTime; s.buffer = b; e.gain.setValueAtTime(first ? 1 : 0, t); if (!first) e.gain.linearRampToValueAtTime(1, t + X); e.gain.setValueAtTime(1, t + len - X); e.gain.linearRampToValueAtTime(0, t + len); s.connect(e); e.connect(g); s.start(t, .026); a.s = s; s.onended = () => e.disconnect();
      const next = t + len - X, wait = () => { if (a.dead) return; const left = next - c.currentTime; if (left > .03) setTimeout(wait, Math.max(20, left * 1000)); else run(false); }; setTimeout(wait, (len - X) * 1000); };
    run(true); return; }
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = !!loop; if (loop) { s.loopStart = .026; s.loopEnd = b.duration - .03; } s.playbackRate.value = Math.max(.5, Math.min(2, 1 + (+pitch || 0) / 90000 + (keep || n.startsWith("sfx_") ? 0 : (Math.random() - .5) * .05) /* the made effects are in tune with the music: only the mechanical ones vary */)); g.gain.value = music ? 0 : a.vol; if (music) g.gain.setTargetAtTime(a.vol, c.currentTime, .25);
  s.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan * .7; g.connect(p); p.connect(bus.fx); } else g.connect(music ? bus.mus : n.startsWith("vo_") ? bus.rad : bus.fx); a.s = s; a.g = g; s.start(0, music ? .026 : 0); if (n.startsWith("vo_")) talk(1); s.onended = () => { if (live.get(n) === a) live.delete(n); g.disconnect(); if (n.startsWith("vo_")) talk(-1); };
}
export const stop = (n) => { n = String(n).toLowerCase(); stopOne(n, n.startsWith("mus_") ? .45 : .04); };
export const mute = (m) => { sound.muted = m; if (c) bus.all.gain.setTargetAtTime(m ? 0 : 1, c.currentTime, .02); };
export const hush = (p) => { sound.paused = p; if (c) p ? c.suspend() : c.resume(); };
host.play = play; host.stop = stop;
