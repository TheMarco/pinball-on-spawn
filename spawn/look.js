// Shared by every part of the machine: the lamps, the baked light, the surroundings that metal and glass reflect.
import { COUNTS, PARTS } from "./game/store.js";
export const small = Math.min(canvas.width, canvas.height) < 520;
const paper = (w, h) => { const c = new OffscreenCanvas(w, h); c.getContext("2d").fillRect(0, 0, w, h); return c; };
const [SW, SH] = small ? [4096, 2328] : [8192, 4656], [LW, LH] = small ? [2048, 1164] : [4096, 2328];
export const paperOf = { skinIn: paper(SW, SH), rough: paper(2048, 1164), insert: paper(1024, 2328), env: paper(4096, 1536), la: paper(LW, LH), lb: paper(LW, LH), lc: paper(LW, LH), ld: paper(LW, LH) };
export const dots = new Uint8Array(192 * 64 * 4).fill(255);
const raw = "rgba8unorm", tex = (k) => ({ source: paperOf[k], format: raw });
export const textures = { skinIn: { source: paperOf.skinIn, format: "rgba8unorm-srgb" }, skin: { size: [SW, SH], format: "rgba8unorm-srgb", mipLevelCount: 7 }, rough: tex("rough"), insert: tex("insert"), envmap: tex("env"), la: tex("la"), lb: tex("lb"), lc: tex("lc"), ld: tex("ld"), dmd: { source: dots, size: [192, 64], format: "rgba8unorm-srgb" } };
export const NP = PARTS.parts.length, solidV = new Uint32Array(COUNTS.solid.v * 5), solidI = new Uint32Array(COUNTS.solid.i), wireV = new Uint32Array(COUNTS.wire.v * 5), wireL = new Uint32Array(COUNTS.wire.v * 5), wireI = new Uint32Array(COUNTS.wire.i), clearV = new Uint32Array(COUNTS.clear.v * 5), clearI = new Uint32Array(COUNTS.clear.i);
// glo: 0 room, 1 gi, 2 backbox, 3 the Core, 4-9 flashers, 10 time/balls/core/dark, 11 eye, 12 neon/box lid/latent space; balls: place+radius, turn, trail
export const mats = new Float32Array(48 * 16), glo = new Float32Array(16 * 4), lamps = new Float32Array(64 * 4), emits = new Float32Array(96 * 4), ballsB = new Float32Array(8 * 8);
export const buffers = { solidV, solidI, wireV, wireL, wireI, clearV, clearI, mats, glo, lamps, emits, ballsB };
export const turns = { skin: 2 };
export const passes = [{ label: "skin with smaller copies", shader: "skinCopy", target: "skin", times: () => turns.skin > 0 ? 1 : 0 }];
export const shader = `
struct Glo { room: vec4f, gi: vec4f, box: vec4f, sun: vec4f, fl: array<vec4f, 6>, misc: vec4f, eye: vec4f, more: array<vec4f, 4> }
struct BallS { at: vec4f, q: vec4f }
var<uniform> glo: Glo;
var<uniform> lamps: array<vec4f, 64>;
var<uniform> emits: array<vec4f, 96>;
var<uniform> mats: array<mat4x4f, 48>;
var<uniform> ballsB: array<BallS, 8>;
fn skinCopy(p: Pixel) -> vec4f { return textureLoad(skinIn, vec2i(p.px.xy), 0); }
fn fromTable(p: vec3f) -> vec3f { return vec3f(p.x / 100. - 4.7647, p.z / 100., p.y / 100. - 10.8); }
fn toTable(w: vec3f) -> vec3f { return vec3f((w.x + 4.7647) * 100., (w.z + 10.8) * 100., w.y * 100.); }
struct Raw { p: vec3f, id: u32, em: u32, n: vec3f, uv: vec2f, m: f32, c: f32, r: f32, k: u32 }
fn octN(a: vec2f) -> vec3f { var n = vec3f(a, 1. - abs(a.x) - abs(a.y)); let t = max(-n.z, 0.); n = vec3f(n.x + select(t, -t, n.x >= 0.), n.y + select(t, -t, n.y >= 0.), n.z); return normalize(n); }
fn unpackV(a: u32, b: u32, c: u32, d: u32, e: u32) -> Raw {
  var o: Raw; let q = vec3f(f32(a & 65535u), f32(a >> 16u), f32(b & 65535u)); let k = e >> 24u;
  o.p = select(q / 16. + vec3f(-1060., -3000., -1000.), q + vec3f(-8000., -12000., -4000.), k > 127u) * vec3f(1., -1., 1.); o.k = k & 127u;
  o.id = b >> 16u & 255u; o.em = b >> 24u; let n = octN(unpack2x16snorm(c)); o.n = vec3f(n.x, -n.y, n.z); o.uv = unpack2x16unorm(d); let f = unpack4x8unorm(e); o.m = f.x; o.c = f.y; o.r = f.z; return o;
}
fn un(a: vec3f, m: f32) -> vec3f { return pow(a, vec3f(2.2)) * m; }
// what is seen from the middle of the table toward d (table axes, y toward the player), at one of four sharpnesses
fn envAt(uv: vec2f, l: f32, row: f32) -> vec3f { let e = clamp(uv, vec2f(.0006, .002), vec2f(.9994, .998)); return un(textureSampleLevel(envmap, linearSampler, vec2f((e.x + l) / 4., (e.y + row) / 3.), 0.).rgb, 12.); }
fn environment(d: vec3f, rough: f32) -> vec3f {
  let uv = vec2f(.5 + atan2(d.x, -d.y) / 6.2831853, acos(clamp(d.z, -1., 1.)) / 3.1415927); let l = clamp(sqrt(max(rough - .04, 0.)) * 3.6, 0., 3.); let a = floor(l); let f = l - a; let b = min(a + 1., 3.);
  return mix(envAt(uv, a, 0.), envAt(uv, b, 0.), f) * glo.room.rgb + mix(envAt(uv, a, 1.), envAt(uv, b, 1.), f) * glo.gi.rgb + mix(envAt(uv, a, 2.), envAt(uv, b, 2.), f) * glo.box.rgb;
}
// a reflection leaving p: bent so that it lands where it should in a box as big as the machine
fn reflected(p: vec3f, d: vec3f, rough: f32) -> vec3f {
  let lo = vec3f(-10., -40., -2.); let hi = vec3f(963., 2300., 1300.); let c = vec3f(437., 1050., 190.);
  let t = max((lo - p) / d, (hi - p) / d); let s = max(min(t.x, min(t.y, t.z)), 1.); let far = select(1., 0., d.z > .75);
  return environment(normalize(mix(d, normalize(p + d * s - c), .75 * far)), rough);
}
fn ledColor(p: vec3f) -> vec3f { let i = clamp((p.y - 250.) / 62., 0., 23.); let a = u32(i); let b = min(a + 1u, 23u); let f = i - f32(a); let L = mix(emits[1u + a].rgb, emits[1u + b].rgb, f); let R = mix(emits[25u + a].rgb, emits[25u + b].rgb, f); return mix(L, R, smoothstep(100., 850., p.x)); }
fn flashColor(i: u32, x: f32) -> vec3f { return mix(glo.fl[i * 2u].rgb, glo.fl[i * 2u + 1u].rgb, smoothstep(250., 640., x)); }
fn lightOf(p: vec3f, a: vec3f, b: vec3f, c: vec3f, d: vec3f) -> vec3f {
  let m = un(c, 3.); let f = un(d, 6.);
  return un(a, 4.) * glo.room.rgb + un(b, 6.) * glo.gi.rgb + m.x * glo.sun.rgb + m.y * ledColor(p) + m.z * glo.box.rgb + f.x * flashColor(0u, p.x) + f.y * flashColor(1u, p.x) + f.z * flashColor(2u, p.x);
}
// the soft dark patch a ball leaves on what is under and beside it
fn ballShade(p: vec3f, n: vec3f) -> f32 {
  var s = 1.; for (var i = 0u; i < u32(glo.misc.y); i++) { let b = ballsB[i].at; let v = b.xyz - p; let d2 = dot(v, v); let r2 = b.w * b.w; if (d2 > r2 * 30.) { continue; } let c = max(dot(v, n) / sqrt(d2), 0.); s *= 1. - clamp(c * r2 / d2 * 1.05, 0., .93); } return s;
}
// flippers move, so their shade is drawn live: more.z of each row holds nothing else
fn flipShade(p: vec3f) -> f32 { if (abs(p.y - 1700.) > 700. || p.z > 20.) { return 1.; } var s = 1.; for (var i = 0u; i < 3u; i++) { let a = ballsB[i + 5u].q; let e = a.zw - a.xy; let t = clamp(dot(p.xy - a.xy, e) / dot(e, e), 0., 1.); let d = length(p.xy - a.xy - e * t - vec2f(0., 5.)) - mix(19., 10., t); s *= 1. - .78 * (1. - smoothstep(-10., 26., d)); } return s; }
fn lampGlow(p: vec3f, n: vec3f, v: vec3f, rough: f32) -> vec3f { // flashers seen as small bright spots in shiny things
  var s = vec3f(0.); let q = max(rough, .08); let a2 = q * q * q * q; for (var i = 0u; i < 6u; i++) { let c = glo.fl[i]; if (c.w < .01) { continue; } let l = vec3f(lampPlace(i)) - p; let d2 = dot(l, l); let h = normalize(l / sqrt(d2) + v); let nh = max(dot(n, h), 0.); let k = nh * nh * (a2 - 1.) + 1.; s += c.rgb * a2 / (k * k) * max(dot(n, l) / sqrt(d2), 0.) * 9000. / (d2 + 4000.) * .1; } return s;
}
fn lampPlace(i: u32) -> vec3f { if (i == 0u) { return vec3f(214., 32., 84.); } if (i == 1u) { return vec3f(662., 32., 84.); } if (i == 2u) { return vec3f(134., 650., 80.); } if (i == 3u) { return vec3f(740., 650., 80.); } if (i == 4u) { return vec3f(178., 1488., 84.); } return vec3f(696., 1488., 84.); }
fn surface_(p: vec3f, n0: vec3f, albedo: vec3f, light: vec3f, metal: f32, coat: f32, rough: f32) -> vec3f {
  let v = normalize(glo.eye.xyz - p); let n = select(n0, -n0, dot(n0, v) < 0.); let nv = max(dot(n, v), .02); let R = reflect(-v, n);
  let open = clamp(dot(light, vec3f(.3, .5, .2)) * 1.6 + .12, 0., 1.); // reflections are dim where no light gets in
  let F = .04 + .96 * pow(1. - nv, 5.); var c = albedo * light * (1. - metal);
  let e = min(reflected(p, R, rough), vec3f(mix(6., 1.5, smoothstep(.1, .35, rough)))) * open; let g = lampGlow(p, n, v, rough);
  c += metal * (albedo + (1. - albedo) * pow(1. - nv, 5.)) * (e * 1.15 + g + light * .25);
  c += (1. - metal) * (F * coat * (min(reflected(p, R, min(rough, .12)), vec3f(.6)) * open + g) + F * (1. - coat) * (1. - rough) * (e + g)); return c;
}
fn dotColor(uv: vec2f, px: f32) -> vec3f { // the display: round lit dots, 192 by 64
  let g = uv * vec2f(192., 64.); let c = textureLoad(dmd, vec2i(clamp(g, vec2f(0.), vec2f(191., 63.))), 0).rgb; let d = length(fract(g) - .5); let w = clamp(px * .7, .06, .6); let m = mix(1. - smoothstep(.44 - w, .44 + w, d), .62, smoothstep(.35, .9, px)); return c * m * 1.45 + vec3f(.012, .008, .014) * m;
}
`;
