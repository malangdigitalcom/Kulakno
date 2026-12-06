# Prompt Lanjutan: Kulakno

Prompt untuk Agent (Antigravity) pada tahap setelah US-01 sampai US-06. Riwayat prompt yang sudah dipakai
ada di [PROMPTS.md](PROMPTS.md). File ini **tidak menggantikannya**.

## Cara pakai

1. Taruh `AGENTS.md` dan `DESIGN.md` di root proyek, serta isi folder `docs/` dan `supabase/` dari paket ini.
   File yang sudah ada dengan nama sama **digabung**, jangan ditimpa buta. `AGENTS.md` lama hanya berisi blok
   Next.js; blok itu sudah dipertahankan di versi baru.
2. Salin satu prompt ke panel Agent, kirim, dan baca dulu rencananya.
3. **Setujui perubahan file. Tolak perintah Git** yang diusulkan AI, Git dilakukan manual.
4. Cek di `localhost:3000` sesuai bagian **Cek**.
5. Catat prompt dan hasilnya di `PROMPTS.md`.
6. Kirim: `git add .`, `git commit -m "US-xx: ..."`, `git push`.

Urutan yang disarankan: Prompt 0, Prompt Audit, SQL tahap G, lalu US-59, US-58, US-56, US-57.

---

## Prompt 0: Kenalan dengan proyek (tanpa mengubah kode)

```text
Baca AGENTS.md, docs/PRD.md, docs/user-stories.md, docs/rancangan-teknis.md, dan DESIGN.md.
Lalu lihat struktur kode yang ada. Jangan mengubah file apa pun.

Ringkas dalam kurang dari 15 baris: apa itu Kulakno, siapa penggunanya, dan alur pesanan
dari pilih slot sampai bill. Sebutkan bagian dokumen yang tidak cocok dengan kode,
dan hal yang masih ambigu. Jangan menebak.
```

**Cek:** ringkasannya benar, menyebut `proxy.js` (bukan middleware), dan menyebut DP simulasi serta COD di luar aplikasi.

---

## Prompt Audit: Periksa penjagaan akses (tanpa mengubah kode)

```text
Baca AGENTS.md aturan keamanan nomor 3, 4, 5, 8, dan 9, serta docs/user-stories.md bagian E.

Jangan mengubah file. Periksa kode dan buat tabel dengan kolom: file, jenis (halaman, Server Action,
Route Handler), siapa yang boleh akses, pemeriksaan sesi di server (ada/tidak, di baris mana),
dan pembatas laju (batasi/batasiDb/tidak ada).

Lalu telusuri skenario SEC-A sampai SEC-E di bagian E dengan membaca kode, dan tulis hasilnya:
terlindungi, tidak terlindungi, atau tidak bisa dipastikan dari kode. Sertakan bukti berupa
nama file dan baris. Jangan menyatakan sesuatu aman jika tidak kamu lihat di kode.
```

**Cek:** file publik yang memang tidak butuh sesi (`api/klik`, `favorit`, `produk/[id]/actions`, `umkm/actions`) tercatat sebagai publik, bukan celah.

---

## Langkah SQL (kamu yang menjalankan, bukan Agent)

Di Supabase, **SQL Editor**, jalankan isi `supabase/05-ratelimit-hpp.sql`. Aman dijalankan ulang.
Lalu cek di **Table Editor**: ada tabel `rate_limit`, tabel `produk` punya kolom `satuan` dan `isi_per_slot`,
dan kategori "Telur & Susu" serta "Sayur & Buah" muncul.

---

## US-59 — Pembatas laju bersama

```text
Baca AGENTS.md aturan keamanan nomor 9 dan docs/user-stories.md bagian US-59.

Saat ini hanya login admin yang memakai batasiDb. Ubah pemanggilan batasi() menjadi
await batasiDb() di file berikut, dengan angka batas dan pesan yang sama:
app/umkm/actions.js (daftar dan login), app/umkm/pesan/actions.js, app/produk/[id]/actions.js
(ulasan dan tanya AI), dan app/api/klik/route.js. Biarkan batasi() di lib/ratelimit.js
sebagai cadangan. Pastikan fungsi yang memanggilnya async.
Jangan mengubah tampilan atau logika lain. Jangan menyentuh SQL.
Jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.
```

**Cek:** tidak ada error saat login UMKM dan pesan slot. Login UMKM salah 11 kali menampilkan "Terlalu banyak percobaan login."
Di Table Editor, tabel `rate_limit` terisi baris baru. Percobaan memakai VPN atau perangkat lain tetap dihitung per IP.

---

## US-58 — Satuan dan isi per slot

```text
Baca AGENTS.md aturan keamanan nomor 5, 7, dan 8, serta docs/user-stories.md bagian US-58.

Tabel produk sekarang punya kolom satuan (kg, liter, butir, pcs; bawaan kg) dan isi_per_slot
(angka lebih dari 0, boleh kosong). Tambahkan keduanya ke:
- form produk app/admin/(panel)/produk/ProdukForm.jsx (pilihan satuan dan kolom isi per slot),
- validasi di lib/validasi.js (satuan harus salah satu dari empat, isi_per_slot kosong atau angka > 0,
  error per field seperti field lain) dan action simpan produk yang memakainya,
- kartu produk components/ProdukCard.jsx dan detail app/produk/[id]/page.js: bila isi_per_slot terisi,
  tampilkan "Rp X / kg" (harga dibagi isi per slot) di bawah harga per slot, satuan mengikuti kolom satuan.

Jangan mengubah tampilan lain. Produk lama tanpa isi_per_slot harus tampil seperti biasa.
Impor CSV tetap berfungsi; kolom baru boleh diabaikan di impor. Ikuti DESIGN.md.
Jangan menjalankan SQL.
```

**Cek:** menyimpan produk dengan isi per slot 0 menampilkan error. Produk "Tepung Terigu 25 kg" diisi satuan kg dan isi 25
menampilkan "Rp 10.600 / kg". Produk tanpa isi per slot tidak berubah.

---

## US-56 — Kalkulator HPP privat

```text
Baca AGENTS.md aturan keamanan nomor 12, DESIGN.md bagian "Halaman baru: Kalkulator HPP",
dan docs/user-stories.md bagian US-56. Rumus ada di docs/PRD.md bagian 7.2.

Buat halaman publik /hpp:
- lib/hpp.js: fungsi murni hitungHpp({ porsi, hargaJual, bahan }) yang mengembalikan biaya per bahan,
  total biaya, HPP per porsi, dan margin persen. Porsi <= 0, harga jual <= 0, dan nilai bukan angka
  tidak boleh menghasilkan NaN atau Infinity; kembalikan null atau pesan yang jelas.
- app/hpp/page.js (Server Component, metadata) dan app/hpp/KalkulatorHpp.jsx ("use client") dengan form:
  nama produk, jumlah porsi per resep, harga jual per porsi, dan daftar bahan yang bisa ditambah atau
  dihapus (nama, takaran, satuan, harga eceran per satuan). Hasil berubah langsung saat mengetik.
- Perhitungan hanya di browser. Jangan membuat Server Action, API, atau tabel untuk resep.
  Boleh menyimpan isian di localStorage dengan try/catch, dan halaman harus tetap jalan bila gagal.
- Tulis di halaman: "Resep tidak dikirim ke server." dan "Tenaga kerja dan operasional belum dihitung."
- Tambahkan tautan "Hitung HPP" di components/Header.jsx.
- Buat scripts/uji-hpp.mjs yang menguji lib/hpp.js dengan node:assert (kasus normal, porsi 0, harga jual 0).

Ikuti DESIGN.md (kartu, warna emerald, mode gelap). Jangan mengubah halaman lain.
Jalankan node scripts/uji-hpp.mjs, node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.
```

**Cek:** `/hpp` bisa dibuka tanpa login. Contoh: 4 bahan, 20 porsi, harga jual Rp18.000 memberi HPP dan margin yang sama
dengan hitungan tanganmu. Tab Network tidak menampilkan permintaan saat mengetik. Lebar 375 px tidak ada geser samping.

---

## US-57 — Ajakan patungan di kalkulator

```text
Baca AGENTS.md aturan keamanan nomor 8 dan 12, DESIGN.md bagian "Halaman baru: Kalkulator HPP",
dan docs/user-stories.md bagian US-57.

Di lib/data.js tambahkan getProdukHarga() yang membaca produk aktif lewat supabasePublik() dan hanya
mengambil kolom id, nama, harga, harga_normal, satuan, isi_per_slot, sisa_slot, dan hanya produk yang
isi_per_slot-nya terisi. Teruskan hasilnya dari app/hpp/page.js ke KalkulatorHpp sebagai props.

Di KalkulatorHpp, tiap baris bahan punya pilihan "Ambil dari Kulakno" (daftar produk di atas). Bila dipilih
dan satuan bahan sama dengan satuan produk:
- tampilkan kotak ajakan: "Beli [takaran] [satuan] lewat patungan: Rp X per [satuan], lebih murah Rp Y dari
  harga eceran. Sisa slot: Z." X = harga / isi_per_slot, eceran = harga_normal / isi_per_slot (bila ada).
  Bila harga_normal kosong, jangan menampilkan perbandingan.
- hitung HPP dua versi (harga yang diketik dan harga patungan) dan tampilkan selisih per porsi.
- tombol "Lihat slot" menuju /produk/[id].
Bila satuan berbeda atau sisa slot 0, tampilkan penjelasan singkat, bukan kotak ajakan.
Tidak ada angka harga di kode. Resep tidak dikirim ke server. Jangan mengubah lib/validasi.js.
Jalankan node scripts/uji-hpp.mjs (tambahkan kasus selisih patungan), node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.
```

**Cek:** pilih produk dengan isi per slot, kotak ajakan muncul dan angkanya cocok dengan halaman produk. Ubah harga produk
di admin lalu muat ulang, angkanya ikut berubah. Bahan tanpa produk cocok tidak menampilkan kotak.

---

## Catatan hasil (tempel ke PROMPTS.md)

```text
## US-xx — judul
**Prompt**: (tempel prompt yang kamu kirim)
**Hasil**:
- yang berhasil dicek (di mana dan bagaimana)
- masalah yang ditemukan dan cara memperbaikinya
```

## Prompt Perbaikan

```text
Ada masalah di US-[nomor].
Langkah: [apa yang saya lakukan]
Harapan: [seharusnya]
Kenyataan: [yang terjadi]
Error: [tempel pesan error, tanpa kunci rahasia]

Cari akar masalahnya dulu dan jelaskan singkat. Perbaiki dengan perubahan sekecil mungkin.
Jangan melonggarkan aturan keamanan atau menghapus pemeriksaan agar error hilang.
Setelah itu jalankan ulang node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.
```
