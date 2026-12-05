// US-35: CSV aman. Kutip ganda di-escape, sel dibungkus kutip bila ada koma/kutip/baris baru,
// dan sel yang diawali = + - @ diberi awalan ' agar tidak dieksekusi sebagai rumus Excel (CSV injection)
export function sel(v) {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buatCsv(header, baris) {
  return "\uFEFF" + [header, ...baris].map((r) => r.map(sel).join(",")).join("\r\n") + "\r\n";
}

// Parser CSV sederhana (US-46): mendukung kutip ganda & koma/baris baru dalam kutip
export function parseCsv(teks) {
  const rows = [];
  let row = [], cur = "", q = false;
  const t = teks.replace(/^\uFEFF/, "");
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"' && t[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === "," || c === ";") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && t[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
    else cur += c;
  }
  if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim() !== ""));
}
