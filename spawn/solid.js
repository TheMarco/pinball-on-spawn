// The wood, the walls, the plastics, the cabinet and the room: surfaces with a place in the shared picture.
import { COUNTS } from "./game/store.js";
export const local = true, schema = "bool", vertexCount = COUNTS.solid.i, indexBuffer = "solidI", bounds = 200;
export const shader = `
var<storage, read> solidV: array<u32>;
struct VertexOutput { at: vec3f, p: vec3f, n: vec3f, uv: vec2f, mt: vec4f, @interpolate(flat) id: vec2u }
fn vertex(v: VertexInput, k: Thing) -> VertexOutput {
  let i = v.vertexIndex * 5u; let r = unpackV(solidV[i], solidV[i + 1u], solidV[i + 2u], solidV[i + 3u], solidV[i + 4u]); let m = mats[r.id]; let p = (m * vec4f(r.p, 1.)).xyz;
  var o: VertexOutput; o.at = fromTable(p); o.p = p; o.n = (m * vec4f(r.n, 0.)).xyz; o.uv = r.uv; o.mt = vec4f(r.m, r.c, r.r, select(0., 1., r.id > 0u)); o.id = vec2u(r.k, r.em); return o;
}
fn fragment(c: VertexOutput) -> vec4f {
  let k = c.id.x; let px = fwidth(c.uv); let tint = textureSample(skin, linearSampler, c.uv).rgb;
  if (k == 2u) { return vec4f(dotColor(vec2f(c.uv.x, c.uv.y), px.x * 192.) * 2.6, 1.); }
  let n = normalize(c.n); let la = textureSampleLevel(la, linearSampler, c.uv, 0.).rgb;
  var light = lightOf(c.p, la, textureSampleLevel(lb, linearSampler, c.uv, 0.).rgb, textureSampleLevel(lc, linearSampler, c.uv, 0.).rgb, textureSampleLevel(ld, linearSampler, c.uv, 0.).rgb);
  let ro = textureSampleLevel(rough, linearSampler, c.uv, 0.).r; if (k == 1u) { return vec4f(tint * (glo.box.rgb * 2.2 + .06) + reflected(c.p, reflect(normalize(c.p - glo.eye.xyz), n), .06) * .04, 1.); }
  light *= ballShade(c.p, n); if (c.uv.x < .25) { light *= flipShade(c.p); }
  var col = tint; var add = vec3f(0.);
  if (k == 6u) { light = light * 1.5 + .05; }
  let pf = c.uv.x < .25;
  if (pf) {
    let u = c.uv * vec2f(4., 1.); let m = textureSampleLevel(insert, linearSampler, u, 0.).rgb; let id = u32(textureLoad(insert, vec2i(u * vec2f(1024., 2328.)), 0).r * 255. + .5);
    if (id > 0u) { let L = lamps[id - 1u]; add = L.rgb * (m.g * (tint * 1.5 + .22) + m.b * tint * .5); }
  }
  let e = emits[c.id.y]; add += e.rgb * mix(vec3f(1.), tint, e.w);
  return vec4f(surface_(c.p, n, col, light, c.mt.x, c.mt.y, ro) + add, 1. - .4 * c.mt.w);
}
`;
