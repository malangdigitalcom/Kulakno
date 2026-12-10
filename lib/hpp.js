// Perhitungan HPP & pencocokan rekomendasi produk katalog berjalan sepenuhnya di browser (rahasia usaha).

export const SATUAN_HPP = ["kg", "gram", "liter", "ml", "butir", "pcs", "pack"];

const num = (v) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : NaN;
  const s = String(v ?? "").trim().replace(",", ".");
  if (!s) return NaN;
  return Number(s);
};

// Hitung biaya bahan, HPP per porsi, dan margin (%) secara aman tanpa NaN/Infinity
export function hitungHpp({ porsi, hargaJual, bahan = [] }) {
  const nPorsi = num(porsi);
  const nJual = num(hargaJual);

  if (!Number.isFinite(nPorsi) || nPorsi <= 0) {
    return {
      valid: false,
      error: "Isi jumlah porsi per resep lebih dari 0.",
      rincian: [],
      totalBiaya: 0,
      hppPerPorsi: 0,
      marginPersen: null,
      labaPerPorsi: null,
    };
  }

  const rincian = bahan.map((b) => {
    const t = num(b.takaran);
    const h = num(b.hargaSatuan);
    const biaya = Number.isFinite(t) && t > 0 && Number.isFinite(h) && h >= 0 ? t * h : 0;
    return { id: b.id, biaya };
  });

  const totalBiaya = rincian.reduce((s, x) => s + x.biaya, 0);
  const hppPerPorsi = totalBiaya / nPorsi;

  const jualValid = Number.isFinite(nJual) && nJual > 0;
  const labaPerPorsi = jualValid ? nJual - hppPerPorsi : null;
  const marginPersen = jualValid ? ((nJual - hppPerPorsi) / nJual) * 100 : null;

  return {
    valid: true,
    error: "",
    rincian,
    totalBiaya,
    hppPerPorsi,
    marginPersen,
    labaPerPorsi,
  };
}

function normalisasiSatuan(raw) {
  const s = String(raw || "").toLowerCase();
  if (s === "kg" || s === "kilogram") return "kg";
  if (s === "g" || s === "gr" || s === "gram") return "gram";
  if (s === "l" || s === "lt" || s === "liter") return "liter";
  if (s === "ml") return "ml";
  if (s === "butir" || s === "btr") return "butir";
  if (s === "pcs" || s === "buah" || s === "bh") return "pcs";
  if (s === "pack" || s === "pak" || s === "dus" || s === "box") return "pack";
  return "";
}

// Konversi takaran/harga antar satuan yang sepadan (kg <-> gram, liter <-> ml)
export function konversiHargaKeSatuan(hargaPerUnit, dariSatuan, keSatuan) {
  const a = normalisasiSatuan(dariSatuan);
  const b = normalisasiSatuan(keSatuan);
  if (!Number.isFinite(hargaPerUnit) || hargaPerUnit <= 0 || !a || !b) return null;
  if (a === b) return hargaPerUnit;
  if (a === "kg" && b === "gram") return hargaPerUnit / 1000;
  if (a === "gram" && b === "kg") return hargaPerUnit * 1000;
  if (a === "liter" && b === "ml") return hargaPerUnit / 1000;
  if (a === "ml" && b === "liter") return hargaPerUnit * 1000;
  return null;
}

// Ambil satuan & isi per slot dari kolom DB atau uraian nama produk (mis. "5.2 kg", "500 pcs")
export function infoSatuanProduk(p) {
  if (!p || !Number.isFinite(p.harga) || p.harga <= 0) return null;

  if (Number(p.isi_per_slot) > 0 && p.satuan) {
    const isi = Number(p.isi_per_slot);
    const sat = normalisasiSatuan(p.satuan) || p.satuan;
    return {
      satuan: sat,
      isi,
      hargaPerUnit: Math.round(p.harga / isi),
      normalPerUnit: p.harga_normal ? Math.round(p.harga_normal / isi) : null,
      sumber: "db",
    };
  }

  const m = String(p.nama || "").match(/(\d+(?:[.,]\d+)?)\s*(kg|kilogram|gram|gr|g|liter|lt|l|ml|butir|pcs|pack|pak)\b/i);
  if (m) {
    const isi = Number(m[1].replace(",", "."));
    const sat = normalisasiSatuan(m[2]);
    if (Number.isFinite(isi) && isi > 0 && sat) {
      return {
        satuan: sat,
        isi,
        hargaPerUnit: Math.round(p.harga / isi),
        normalPerUnit: p.harga_normal ? Math.round(p.harga_normal / isi) : null,
        sumber: "nama",
      };
    }
  }
  return null;
}

const STOPWORDS = new Set(["dan", "atau", "yang", "untuk", "isi", "kemasan", "refill", "dus", "box", "pcs", "pack", "kg", "gram", "liter", "ml"]);

function tokenKata(teks) {
  return String(teks || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
}

// Cari produk katalog aktif yang cocok dengan nama bahan & satuan resep UMKM
export function cariRekomendasiKatalog(namaBahan, satuanBahan, produkList = [], batas = 3) {
  const tokens = tokenKata(namaBahan);
  if (tokens.length === 0) return [];

  const sekarang = Date.now();
  const skor = [];

  for (const p of produkList) {
    if (!p || p.sisa_slot <= 0) continue;
    if (p.batas_po && new Date(p.batas_po).getTime() <= sekarang) continue;

    const namaLower = String(p.nama || "").toLowerCase();
    const katLower = String(p.kategori?.nama || "").toLowerCase();
    let cocok = 0;

    for (const t of tokens) {
      if (namaLower.includes(t)) cocok += 3;
      else if (katLower.includes(t)) cocok += 1;
    }
    if (cocok === 0) continue;

    const info = infoSatuanProduk(p);
    const hargaCocok = info ? konversiHargaKeSatuan(info.hargaPerUnit, info.satuan, satuanBahan) : null;
    if (hargaCocok !== null) cocok += 2;
    if (p.badge === "Terlaris" || p.badge === "Hemat Grosir") cocok += 1;

    skor.push({
      produk: p,
      info,
      hargaSatuanCocok: hargaCocok !== null ? Math.round(hargaCocok) : null,
      skor: cocok,
    });
  }

  skor.sort((a, b) => b.skor - a.skor || a.produk.harga - b.produk.harga);
  return skor.slice(0, batas);
}
