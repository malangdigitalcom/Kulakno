// Membuat ikon PWA (PNG) ke public/icons tanpa dependensi tambahan. Jalankan: node scripts/buat-ikon.mjs
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (tipe, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(tipe), data]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
};
const jarak = (px, py, ax, ay, bx, by) => { // jarak titik ke segmen
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
};

function png(S, skala) { // skala < 1 => area aman (maskable)
  const raw = Buffer.alloc(S * (S * 3 + 1));
  for (let y = 0; y < S; y++) {
    raw[y * (S * 3 + 1)] = 0;
    for (let x = 0; x < S; x++) {
      const u = (x / S - 0.5) / skala + 0.5, v = (y / S - 0.5) / skala + 0.5;
      const huruf = (u > 0.3 && u < 0.4 && v > 0.25 && v < 0.75) || jarak(u, v, 0.4, 0.5, 0.7, 0.25) < 0.05 || jarak(u, v, 0.4, 0.5, 0.7, 0.75) < 0.05;
      const o = y * (S * 3 + 1) + 1 + x * 3;
      [raw[o], raw[o + 1], raw[o + 2]] = huruf ? [255, 255, 255] : [4, 120, 87];
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(S, 0); ihdr.writeUInt32BE(S, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

mkdirSync("public/icons", { recursive: true });
writeFileSync("public/icons/icon-192.png", png(192, 1));
writeFileSync("public/icons/icon-512.png", png(512, 1));
writeFileSync("public/icons/icon-maskable-512.png", png(512, 0.8));
console.log("Ikon dibuat di public/icons");
