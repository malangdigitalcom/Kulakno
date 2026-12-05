// US-11 filter + US-15 urutan. Form GET: semua parameter di URL; mengubah filter otomatis kembali ke halaman 1
export default function FilterBar({ kategori, q = "", aktif = "", urut = "", aksi = "/katalog", sembunyiKategori = false }) {
  return (
    <form action={aksi} className="mb-5 flex flex-col gap-2 sm:flex-row">
      <input name="q" defaultValue={q} placeholder="Cari bahan baku / kemasan..." className="flex-1 rounded-lg border bg-white px-3 py-2" />
      {!sembunyiKategori && (
        <select name="kategori" defaultValue={aktif} className="rounded-lg border bg-white px-3 py-2" aria-label="Kategori">
          <option value="">Semua kategori</option>
          {kategori.map((k) => <option key={k.id} value={k.slug}>{k.nama}</option>)}
        </select>
      )}
      <select name="urut" defaultValue={urut} className="rounded-lg border bg-white px-3 py-2" aria-label="Urutkan">
        <option value="">Urutan pilihan Kulakno</option>
        <option value="terbaru">Terbaru</option>
        <option value="termurah">Termurah</option>
        <option value="termahal">Termahal</option>
      </select>
      <button className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white">Terapkan</button>
      {(q || aktif || urut) && <a href={aksi} className="rounded-lg border px-4 py-2 text-center">Reset</a>}
    </form>
  );
}
