import assert from "node:assert/strict";
import { cariRekomendasiKatalog, hitungHpp, infoSatuanProduk, konversiHargaKeSatuan } from "../lib/hpp.js";

// 1. Kasus normal
const h1 = hitungHpp({
  porsi: 20,
  hargaJual: 18000,
  bahan: [
    { id: "1", takaran: 2, hargaSatuan: 11000 },
    { id: "2", takaran: 0.5, hargaSatuan: 56000 },
  ],
});
assert.equal(h1.valid, true);
assert.equal(h1.totalBiaya, 50000);
assert.equal(h1.hppPerPorsi, 2500);
assert.ok(Math.abs(h1.marginPersen - ((18000 - 2500) / 18000) * 100) < 0.001);

// 2. Porsi 0 dan harga jual 0 (tidak boleh NaN / Infinity)
const h0 = hitungHpp({ porsi: 0, hargaJual: 0, bahan: [{ id: "1", takaran: 1, hargaSatuan: 10000 }] });
assert.equal(h0.valid, false);
assert.equal(Number.isNaN(h0.hppPerPorsi), false);
assert.equal(h0.marginPersen, null);

const hJual0 = hitungHpp({ porsi: 10, hargaJual: 0, bahan: [{ id: "1", takaran: 1, hargaSatuan: 10000 }] });
assert.equal(hJual0.valid, true);
assert.equal(hJual0.hppPerPorsi, 1000);
assert.equal(hJual0.marginPersen, null);

// 3. Rekomendasi katalog & konversi satuan
const produk = [
  { id: "a", nama: "Saus Tomat Kemasan 5 kg", harga: 55000, harga_normal: 63000, sisa_slot: 10, badge: "Terlaris", kategori: { nama: "Bumbu & Saus" } },
  { id: "b", nama: "Kecap Manis Refill 5.2 kg", harga: 85000, harga_normal: 95000, sisa_slot: 0, kategori: { nama: "Bumbu & Saus" } },
];
const info = infoSatuanProduk(produk[0]);
assert.equal(info.satuan, "kg");
assert.equal(info.hargaPerUnit, 11000);
assert.equal(konversiHargaKeSatuan(11000, "kg", "gram"), 11);

const rek = cariRekomendasiKatalog("Saus Tomat", "gram", produk);
assert.equal(rek.length, 1);
assert.equal(rek[0].produk.id, "a");
assert.equal(rek[0].hargaSatuanCocok, 11);

console.log("✅ Semua uji logika HPP & rekomendasi katalog lolos");
