// Makes public/textures/grain.png: a tileable grey texture (multi-scale value noise, like rough paper or stone) that
// the scene library's <Backdrop> lays over every shot's background (owner 9 Dec 2026, quality gate Q4: no plain or
// empty backgrounds). Our own procedural texture: no third-party asset. Run once: node scripts/make-texture.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const N = 512;
// deterministic random lattice per octave
let seed = 20261209;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const octave = (cell) => {
  const n = N / cell;
  const g = Array.from({ length: n * n }, rnd);
  const at = (x, y) => g[((y + n) % n) * n + ((x + n) % n)];
  const sm = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const fx = x / cell, fy = y / cell;
    const x0 = Math.floor(fx), y0 = Math.floor(fy);
    const tx = sm(fx - x0), ty = sm(fy - y0);
    const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  };
};
const oct = [[128, 0.3], [64, 0.25], [32, 0.2], [16, 0.13], [8, 0.08], [4, 0.04]].map(([c, w]) => [octave(c), w]);
const px = Buffer.alloc(N * (N * 2 + 1)); // grey + alpha, one filter byte per row
for (let y = 0; y < N; y++) {
  px[y * (N * 2 + 1)] = 0;
  for (let x = 0; x < N; x++) {
    let v = 0;
    for (const [f, w] of oct) v += f(x, y) * w;
    const g = Math.max(0, Math.min(255, Math.round((v - 0.5) * 2.4 * 128 + 128)));
    px[y * (N * 2 + 1) + 1 + x * 2] = g;
    px[y * (N * 2 + 1) + 2 + x * 2] = 255;
  }
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(zlib.crc32(td) >>> 0);
  return Buffer.concat([len, td, crc]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(N, 0);
ihdr.writeUInt32BE(N, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 4; // grey + alpha
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(px)), chunk("IEND", Buffer.alloc(0))]);
const out = path.resolve(import.meta.dirname, "..", "public", "textures", "grain.png");
mkdirSync(path.dirname(out), { recursive: true });
writeFileSync(out, png);
console.log(`wrote ${out} (${png.length} bytes)`);
