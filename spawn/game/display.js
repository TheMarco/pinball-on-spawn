// The dot display, 192 by 64: a whole scene, then sprites, then letters, all from one sheet of dots.
import NAMES from "./dotnames.js";
import { inflate } from "./assets.js";
import { T, R } from "./machine.js";
import { dots } from "../look.js";
const at = {}; let o = 772; for (const s of NAMES.split(" ")) { const [n, w, h] = s.split(":"); at[n] = [o, +w, +h]; o += w * h; }
let bin = null, pal = null; const out = new Uint32Array(dots.buffer), was = new Uint32Array(192 * 64);
export async function loadDisplay(z) { const b = await inflate(z); pal = new Uint32Array(256); for (let i = 1; i < 256; i++) pal[i] = (255 << 24 | b[i * 3 + 6] << 16 | b[i * 3 + 5] << 8 | b[i * 3 + 4]) >>> 0; bin = b; }
function put(n, x, y) {
  const p = at[n]; if (!p) return; const [s, w, h] = p;
  for (let j = Math.max(0, -y); j < h && y + j < 64; j++) for (let i = Math.max(0, -x), k = s + j * w + i; i < w && x + i < 192; i++, k++) { const c = bin[k]; if (c) out[(y + j) * 192 + x + i] = pal[c]; }
}
const spot = (g) => [Math.round((g.x - 304.52) / 1.38), Math.round((g.y - 1895) / 1.38)]; // from the place the rules gave it back to dots
export function drawDisplay() {
  if (!bin) return false; const b = at[T.dmdback.image]; if (b) { const s = b[0]; for (let i = 0; i < 12288; i++) out[i] = pal[bin[s + i]] || 0xff000000; } else out.fill(0xff000000);
  for (const v of T.vidsprites) if (v.visible && v.image) { const p = at[v.image]; if (p) { const [x, y] = spot(v); put(v.image, x, y); } }
  for (const g of T.glyphs) if (g.visible && g.image) { const p = at[g.image]; if (p) { const [x, y] = spot(g); put(g.image, x, y); } }
  if (over) over(); else if (hint) strip(hint, "a");
  let same = true; for (let i = 0; i < 12288; i++) if (was[i] !== out[i]) { same = false; break; } if (!same) was.set(out); return !same;
}
// my own lines over the picture, for the menu: font 0 to 2, colour letter
export let over = null; export const setOver = (f) => { over = f; };
export const line = (t, y, col = "w", f = 0) => { t = t.toUpperCase(); const wd = [...t].map((ch) => R.fontw(f, ch.charCodeAt(0))); let x = Math.round(96 - wd.reduce((a, b) => a + b, 0) / 2); [...t].forEach((ch, i) => { put("dg_" + f + col + "_" + ch.charCodeAt(0), x - 2, y); x += wd[i]; }); };
export const wash = (k) => { for (let i = 0; i < 12288; i++) { const v = out[i]; out[i] = (0xff000000 | (v >> 16 & 255) * k << 16 | (v >> 8 & 255) * k << 8 | (v & 255) * k) >>> 0; } };
export const strip = (t, col = "w", y = 40) => { for (let i = y * 192; i < 12288; i++) out[i] = 0xff100408; line(t, y + (R.ingame ? 8 : 10), col); };
export let hint = null; export const setHint = (t) => { hint = t; };
