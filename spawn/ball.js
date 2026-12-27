// The steel ball: it mirrors the picture under it, the machine around it and the other balls, and its fine scratches turn as it rolls.
export const local = true, schema = "bool", vertexCount = 48 * 24 * 6, bounds = 200, instances = 8;
export const shader = `
struct VertexOutput { at: vec3f, p: vec3f, n: vec3f, @interpolate(flat) id: u32 }
fn turnBack(q: vec4f, v: vec3f) -> vec3f { let u = -q.xyz; return v + 2. * cross(u, cross(u, v) + q.w * v); }
fn vertex(v: VertexInput, k: Thing, j: u32) -> VertexOutput {
  let cell = v.vertexIndex / 6u; let corner = array(vec2u(0u, 0u), vec2u(1u, 0u), vec2u(0u, 1u), vec2u(0u, 1u), vec2u(1u, 0u), vec2u(1u, 1u))[v.vertexIndex % 6u]; let a = f32(cell % 48u + corner.x) / 48. * 6.2831853; let b = f32(cell / 48u + corner.y) / 24. * 3.1415927;
  let n = vec3f(sin(b) * cos(a), sin(b) * sin(a), cos(b)); let s = ballsB[j]; let on = select(0., 1., f32(j) < glo.misc.y);
  var o: VertexOutput; o.n = n; o.p = s.at.xyz + n * s.at.w * on; o.at = fromTable(o.p); o.id = j; return o;
}
fn under(p: vec3f) -> vec3f { // the playfield as lit, straight from the shared picture
  let u = vec2f(clamp(p.x / 952.94, .001, .999) * .25, clamp(p.y / 2164.7, .001, .999)); let t = textureSampleLevel(skin, linearSampler, u, 1.).rgb;
  var c = t * lightOf(p, textureSampleLevel(la, linearSampler, u, 0.).rgb, textureSampleLevel(lb, linearSampler, u, 0.).rgb, textureSampleLevel(lc, linearSampler, u, 0.).rgb, textureSampleLevel(ld, linearSampler, u, 0.).rgb);
  let w = u * vec2f(4., 1.); let m = textureSampleLevel(insert, linearSampler, w, 0.).rgb; let id = u32(textureLoad(insert, vec2i(w * vec2f(1024., 2328.)), 0).r * 255. + .5); if (id > 0u) { c += lamps[id - 1u].rgb * (m.g * (t * 1.5 + .22) + m.b * t * .5); } return c;
}
fn fragment(c: VertexOutput) -> vec4f {
  let s = ballsB[c.id]; let v = normalize(glo.eye.xyz - c.p); var n = normalize(c.n); let o = turnBack(select(vec4f(0., 0., 0., 1.), s.q, c.id < 5u), n);
  // scratches: a few families of thin arcs fixed to the steel
  var w = 0.; for (var i = 0u; i < 5u; i++) { let h = hash(i, 7u) * 2. - 1.; let ax = normalize(h.xyz); let d = dot(o, ax) * 60. + h.w * 9.; let e = abs(fract(d) - .5); let g = hash(u32(i32(floor(d)) + 400), i); let arc = dot(o, normalize(cross(ax, g.xyz * 2. - 1.))); w += (1. - smoothstep(.0, .05, e)) * step(.55, g.w) * smoothstep(.35, .9, arc) * (h.x + .3); }
  n = normalize(n + (hash(3u, 5u).xyz - .5) * w * .22); let R = reflect(-v, n); let nv = max(dot(n, v), 0.);
  var e = vec3f(0.); let boxed = s.at.z > 110. && s.at.y < 215. && s.at.x > 240. && s.at.x < 634.; let floorZ = select(0., 112., boxed);
  if (R.z < -.02) { let t = (s.at.z - s.at.w - floorZ + (c.p.z - s.at.z + s.at.w)) / -R.z; let hit = c.p + R * t; let near = length(hit.xy - s.at.xy) / s.at.w; let shade = smoothstep(.1, 1.9, near); let inside = step(0., hit.x) * step(hit.x, 952.) * step(0., hit.y) * select(1., 0., boxed); let g = under(hit) * shade; e = mix(reflected(c.p, R, .05), g, inside * smoothstep(900., 300., t)); }
  else { e = min(reflected(c.p, R, .03 + abs(w) * .1), vec3f(5.)); }
  // a pale lamp above every ball, as a player's eye expects of steel
  let up = max(R.z, 0.); e += vec3f(.62, .68, .8) * (.25 + .75 * smoothstep(.15, .95, up)) * smoothstep(-.05, .25, R.z) * (.5 + .5 * glo.room.x / .6);
  for (var i = 0u; i < u32(glo.misc.y); i++) { if (i == c.id) { continue; } let q = c.p - ballsB[i].at.xyz; let b = dot(q, R); let d = b * b - dot(q, q) + ballsB[i].at.w * ballsB[i].at.w; if (d > 0. && b < 0.) { let m = normalize(q + R * (-b - sqrt(d))); e = environment(reflect(R, m), .1) * .8; } }
  let base = vec3f(.86, .87, .9); return vec4f(e * (base + (1. - base) * pow(1. - nv, 5.)) * (1. - .25 * abs(w)) + lampGlow(c.p, n, v, .12), .5);
}
`;
