// From light to picture: steady the edges over time, let bright things glow, and set the tones.
import { small } from "./look.js";
const hdr = "rgba16float";
export const fin = new Float32Array(12 * 4);
export const buffers = { fin };
export const textures = { steady: { size: 1, format: hdr }, steadyLast: { size: 1, format: hdr }, glowA: { size: .25, format: hdr }, glowB: { size: .25, format: hdr }, glowC: { size: .0625, format: hdr }, glowD: { size: .0625, format: hdr } };
export const passes = [
  { label: "steady", shader: "steadyNow", target: "steady" }, { label: "keep", shader: "steadyKeep", target: "steadyLast" },
  { label: "bright", shader: "glowPick", target: "glowA" }, { label: "bright across", shader: "glowX", target: "glowB" }, { label: "bright down", shader: "glowY", target: "glowA" },
  { label: "wide", shader: "wideX", target: "glowC" }, { label: "wide down", shader: "wideY", target: "glowD" },
  { label: "glass", shader: "glass", target: "display" }];
export const shader = `
struct Fin { pr: vec4f, pu: vec4f, pf: vec4f, pe: vec4f, r: vec4f, u: vec4f, f: vec4f, e: vec4f, a: vec4f, hud: vec4f, k: vec4f, l: vec4f }
var<uniform> fin: Fin;
fn squash(c: vec3f) -> vec3f { return c / (1. + max(c.r, max(c.g, c.b))); }
fn unsquash(c: vec3f) -> vec3f { return c / max(1. - max(c.r, max(c.g, c.b)), .002); }
fn steadyNow(p: Pixel) -> vec4f {
  let s = vec2f(textureDimensions(steadyLast)); let px = 1. / s; let raw = scene(p.uv); let c = squash(max(raw.rgb, vec3f(0.))); let live = clamp((1. - raw.a) * 1.3, 0., .6); if (fin.a.x < .5) { return vec4f(c, 1.); }
  var lo = c; var hi = c; var m = c; var near = depth(p.uv); for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { if (x == 0 && y == 0) { continue; } let u = p.uv + vec2f(f32(x), f32(y)) * px; let q = squash(max(scene(u).rgb, vec3f(0.))); lo = min(lo, q); hi = max(hi, q); m += q; if ((x + y) % 2 == 0) { near = min(near, depth(u)); } } }
  // where this point was in the picture before
  let q = (p.uv * 2. - 1.) * vec2f(1., -1.); let w = fin.e.xyz + normalize(fin.f.xyz + fin.r.xyz * q.x * fin.r.w + fin.u.xyz * q.y * fin.u.w) * min(near, 400.); let d = w - fin.pe.xyz; let z = dot(d, fin.pf.xyz);
  let last = vec2f(dot(d, fin.pr.xyz) / (z * fin.pr.w), dot(d, fin.pu.xyz) / (z * fin.pu.w)) * vec2f(.5, -.5) + .5; if (any(last < vec2f(0.)) || any(last > vec2f(1.)) || z <= 0.) { return vec4f(m / 9., 1.); }
  let old = textureSampleLevel(steadyLast, linearSampler, last, 0.).rgb; let av = m / 9.; let kept = clamp(old, mix(lo, av, .12), mix(hi, av, .12)); let move = length((last - p.uv) * s); return vec4f(mix(kept, c, max(live, clamp(.07 + move * .01, .07, .16))), 1.);
}
fn steadyKeep(p: Pixel) -> vec4f { return vec4f(textureLoad(steady, vec2i(p.px.xy), 0).rgb, 1.); }
fn glowPick(p: Pixel) -> vec4f { let o = 1. / vec2f(textureDimensions(steady)); var c = vec3f(0.); for (var i = 0; i < 4; i++) { let d = vec2f(f32(i & 1) * 2. - 1., f32(i >> 1) * 2. - 1.); c += min(unsquash(textureSampleLevel(steady, linearSampler, p.uv + d * o, 0.).rgb), vec3f(24.)); } c *= .25; let l = max(c.r, max(c.g, c.b)); return vec4f(c * smoothstep(.7, 2.4, l), 1.); }
fn glowX(p: Pixel) -> vec4f { let o = 1. / f32(textureDimensions(glowA).x); var c = vec3f(0.); var w = 0.; for (var i = -8; i <= 8; i++) { let g = exp(-f32(i * i) / 22.); c += textureSampleLevel(glowA, linearSampler, p.uv + vec2f(f32(i) * o, 0.), 0.).rgb * g; w += g; } return vec4f(c / w, 1.); }
fn glowY(p: Pixel) -> vec4f { let o = 1. / f32(textureDimensions(glowB).y); var c = vec3f(0.); var w = 0.; for (var i = -8; i <= 8; i++) { let g = exp(-f32(i * i) / 22.); c += textureSampleLevel(glowB, linearSampler, p.uv + vec2f(0., f32(i) * o), 0.).rgb * g; w += g; } return vec4f(c / w, 1.); }
fn wideX(p: Pixel) -> vec4f { let o = 1. / f32(textureDimensions(glowC).x); var c = vec3f(0.); var w = 0.; for (var i = -10; i <= 10; i++) { let g = exp(-f32(i * i) / 34.); c += textureSampleLevel(glowA, linearSampler, p.uv + vec2f(f32(i) * o, 0.), 0.).rgb * g; w += g; } return vec4f(c / w, 1.); }
fn wideY(p: Pixel) -> vec4f { let o = 1. / f32(textureDimensions(glowC).y); var c = vec3f(0.); var w = 0.; for (var i = -10; i <= 10; i++) { let g = exp(-f32(i * i) / 34.); c += textureSampleLevel(glowC, linearSampler, p.uv + vec2f(0., f32(i) * o), 0.).rgb * g; w += g; } return vec4f(c / w, 1.); }
fn tone(c0: vec3f) -> vec3f { // a filmic curve that lets bright colours go pale, as film does
  let c = mat3x3f(.842479, .0423282, .0423756, .0784336, .878468, .0784336, .0792237, .0791661, .879142) * max(c0, vec3f(1e-6)); let x = clamp((log2(c) + 12.47393) / 16.5, vec3f(0.), vec3f(1.)); let x2 = x * x; let x4 = x2 * x2;
  var o = 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + .4298 * x2 + .1191 * x - .00232; let l = dot(o, vec3f(.2126, .7152, .0722)); o = pow(max(o, vec3f(0.)), vec3f(1.12)); o = l + (o - l) * 1.32;
  o = mat3x3f(1.19688, -.0528968, -.0529716, -.0980209, 1.1519, -.0980434, -.0990297, -.0989612, 1.15107) * o; return pow(clamp(o, vec3f(0.), vec3f(1.)), vec3f(2.2));
}
fn glass(p: Pixel) -> vec4f {
  let s = vec2f(textureDimensions(steady)); let o = 1. / s; let m = textureSampleLevel(steady, linearSampler, p.uv, 0.).rgb;
  let b = (textureSampleLevel(steady, linearSampler, p.uv + vec2f(o.x, 0.), 0.).rgb + textureSampleLevel(steady, linearSampler, p.uv - vec2f(o.x, 0.), 0.).rgb + textureSampleLevel(steady, linearSampler, p.uv + vec2f(0., o.y), 0.).rgb + textureSampleLevel(steady, linearSampler, p.uv - vec2f(0., o.y), 0.).rgb) * .25;
  var c = unsquash(clamp(m + (m - b) * .35, vec3f(0.), vec3f(.998))); c += textureSampleLevel(glowA, linearSampler, p.uv, 0.).rgb * .16 + textureSampleLevel(glowD, linearSampler, p.uv, 0.).rgb * .14;
  let v = (p.uv - .5) * vec2f(1.05, 1.); c *= 1. - dot(v, v) * .55; c = tone(c * fin.a.y);
  let h = fin.hud; if (h.z > 0.) { let q = (p.uv - h.xy) / h.zw; let bd = vec2f(.012, .036); if (all(q > -bd) && all(q < 1. + bd)) { let ins = all(q > vec2f(0.)) && all(q < vec2f(1.)); c = select(vec3f(.004, .003, .006), dotColor(clamp(q, vec2f(0.), vec2f(1.)), 192. / (h.z * s.x)), ins); } }
  return vec4f(c, 1.);
}
`;
