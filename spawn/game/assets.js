// The packed machine: meshes, one shared picture, its baked light, the display's dots. Everything in zips named by their contents.
import { STORE } from "./store.js";
function unzip(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), out = {}; let o = 0;
  while (o + 30 < b.length && v.getUint32(o, true) === 0x04034b50) { const size = v.getUint32(o + 18, true), n = v.getUint16(o + 26, true), x = v.getUint16(o + 28, true); let name = ""; for (let i = 0; i < n; i++) name += String.fromCharCode(b[o + 30 + i]); const at = o + 30 + n + x; out[name] = b.subarray(at, at + size); o = at + size; }
  return out;
}
export const pack = async (k) => { for (let i = 0; ; i++) { const b = await files.bytes(STORE[k]); if (b) return unzip(b); if (i > 4) throw new Error("no " + k); await new Promise((r) => setTimeout(r, 400 << i)); } };
export const inflate = async (b) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
export const picture = (b) => createImageBitmap(new Blob([b], { type: "image/webp" }), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
// bytes lie by column and indexes as steps, which packs better; put them back in order
export async function unpackMesh(z, verts, extra, index) {
  const b = await inflate(z), d = new DataView(b.buffer), n = d.getUint32(4, true), m = d.getUint32(8, true), s = d.getUint32(12, true); let o = 16;
  const A = new Uint8Array(verts.buffer), E = extra && new Uint8Array(extra.buffer);
  for (let k = 0; k < s; k++, o += n) { const T = k < 20 ? A : E, q = k % 20; for (let i = 0; i < n; i++) T[i * 20 + q] = b[o + i]; }
  let last = 0; for (let i = 0; i < m; i++) { const z = (b[o + i] | b[o + m + i] << 8 | b[o + m * 2 + i] << 16 | b[o + m * 3 + i] << 24) >>> 0; last += (z >>> 1) ^ -(z & 1); index[i] = last; }
}
