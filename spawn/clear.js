// The three plastic ramps: clear, tinted at the edges, with their print. And the smoked glass over the black box, and the lens.
import { COUNTS } from "./game/store.js";
export const local = true, schema = "bool", vertexCount = COUNTS.clear.i, indexBuffer = "clearI", bounds = 200;
export const pipeline = { depthWriteEnabled: false, blend: { color: { srcFactor: "one", dstFactor: "one-minus-src-alpha" }, alpha: { srcFactor: "one", dstFactor: "one-minus-src-alpha" } } };
export const shader = `
var<storage, read> clearV: array<u32>;
struct VertexOutput { at: vec3f, p: vec3f, n: vec3f, uv: vec2f, @interpolate(flat) id: vec2u }
fn vertex(v: VertexInput, k: Thing) -> VertexOutput {
  let i = v.vertexIndex * 5u; let r = unpackV(clearV[i], clearV[i + 1u], clearV[i + 2u], clearV[i + 3u], clearV[i + 4u]);
  var o: VertexOutput; o.at = fromTable(r.p); o.p = r.p; o.n = r.n; o.uv = r.uv; o.id = vec2u(r.k, 0u); return o;
}
fn fragment(c: VertexOutput) -> vec4f {
  let k = c.id.x; let art = textureSample(skin, linearSampler, c.uv).rgb; let v = normalize(glo.eye.xyz - c.p); let n0 = normalize(c.n); let n = select(n0, -n0, dot(n0, v) < 0.); let nv = max(dot(n, v), .02);
  let F = .04 + .96 * pow(1. - nv, 5.); let e = reflected(c.p, reflect(-v, n), .03); let lit = glo.room.rgb * .5 + glo.gi.rgb * .12 + glo.box.rgb * .1 + ledColor(c.p) * .12;
  if (k >= 11u && k < 20u) { let a = textureSampleLevel(rough, linearSampler, c.uv, 0.).r; return vec4f(art * (lit + .3) * a + min(e, vec3f(1.4)) * F * .5, a + F * .5 * (1. - a)); }
  if (k >= 20u) { let lid = select(1., glo.more[0].y, k == 20u); let glint = min(e, vec3f(1.6)) * F * .7; let a = select(.16, .62 * lid, k == 20u); return vec4f(select(vec3f(.1, .5, .6), vec3f(.012, .014, .02), k == 20u) * lit * a + glint * lid, a + F * .25 * lid); }
  let t = array(vec3f(1., .62, .16), vec3f(.2, .8, 1.), vec3f(.85, .9, 1.))[k - 8u]; let side = 1. - abs(n.z);
  let edge = pow(1. - nv, 2.2); let deep = t * t * t; // coloured plastic takes light away before it gives any back
  return vec4f(deep * lit * (.11 + .75 * edge) + min(e, vec3f(1.4)) * F * .6, .34 + .3 * edge + F * .2);
}
`;
