// K-01/K-06/K-13: pemeriksaan otomatis sederhana. Jalankan: node scripts/cek-keamanan.mjs
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const masalah = [];
const jalan = (dir) => {
  for (const n of readdirSync(dir)) {
    if (["node_modules", ".next", ".git", "scripts"].includes(n)) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { jalan(p); continue; }
    if (!/\.(js|jsx|mjs)$/.test(n)) continue;
    const t = readFileSync(p, "utf8");
    const klien = /^\s*["']use client["']/.test(t);
    if (/NEXT_PUBLIC_[A-Z_]*(SERVICE|SECRET|GEMINI|PRIVATE)/.test(t)) masalah.push(`${p}: kunci rahasia memakai NEXT_PUBLIC_`);
    if (klien && /SERVICE_ROLE|GEMINI_API_KEY|supabase\/admin/.test(t)) masalah.push(`${p}: komponen klien menyentuh rahasia/server`);
    if (/dangerouslySetInnerHTML/.test(t) && !p.endsWith("layout.js")) masalah.push(`${p}: dangerouslySetInnerHTML (hanya layout.js untuk skrip tema statis)`);
    if (/eyJ[A-Za-z0-9_-]{30,}/.test(t)) masalah.push(`${p}: terlihat seperti token/JWT hardcode`);
    if (/console\.log\(/.test(t)) masalah.push(`${p}: console.log tertinggal`);
  }
};
jalan(".");
if (masalah.length) { console.error("❌ Ditemukan masalah:\n- " + masalah.join("\n- ")); process.exit(1); }
console.log("✅ Pemeriksaan K-01/K-06/K-13 lolos");
