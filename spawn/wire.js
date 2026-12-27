// The wires, posts, rubbers, screws and bulbs: small round things that carry their colour and light in every corner.
import { COUNTS } from "./game/store.js";
export const local = true, schema = "bool", vertexCount = COUNTS.wire.i, indexBuffer = "wireI", bounds = 200;
export const shader = `
var<storage, read> wireV: array<u32>;
var<storage, read> wireL: array<u32>;
struct VertexOutput { at: vec3f, p: vec3f, n: vec3f, uv: vec2f, mt: vec4f, al: vec4f, light: vec3f, @interpolate(flat) id: vec2u }
fn vertex(v: VertexInput, k: Thing) -> VertexOutput {
  let i = v.vertexIndex * 5u; let r = unpackV(wireV[i], wireV[i + 1u], wireV[i + 2u], wireV[i + 3u], wireV[i + 4u]); let m = mats[r.id]; let p = (m * vec4f(r.p, 1.)).xyz; let a = unpack4x8unorm(wireL[i]);
  var o: VertexOutput; o.at = fromTable(p); o.p = p; o.n = (m * vec4f(r.n, 0.)).xyz; o.uv = r.uv; o.al = vec4f(pow(a.rgb, vec3f(2.2)), a.a); o.mt = vec4f(r.m, r.c, r.r, select(0., 1., r.id > 0u));
  o.light = lightOf(p, unpack4x8unorm(wireL[i + 1u]).rgb, unpack4x8unorm(wireL[i + 2u]).rgb, unpack4x8unorm(wireL[i + 3u]).rgb, unpack4x8unorm(wireL[i + 4u]).rgb); o.id = vec2u(r.k, r.em); return o;
}
fn fragment(c: VertexOutput) -> vec4f {
  let k = c.id.x; let blade = textureSample(skin, linearSampler, c.uv).rgb; if (k >= 14u) { return vec4f(c.al.rgb * 9. * glo.more[0].x, 1.); }
  let tint = select(c.al.rgb, blade, k == 7u); let e = emits[c.id.y];
  return vec4f(surface_(c.p, normalize(c.n), tint, c.light * ballShade(c.p, normalize(c.n)), c.mt.x, c.mt.y, max(c.al.a, .05)) + e.rgb * mix(vec3f(1.), tint, e.w), 1. - .4 * c.mt.w);
}
`;
