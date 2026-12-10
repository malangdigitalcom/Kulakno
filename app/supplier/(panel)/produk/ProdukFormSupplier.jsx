"use client";
import { useActionState, useState, useTransition } from "react";
import { simpanProdukSupplier } from "./actions";
import { buatDeskripsiSupplier } from "./ai-actions";
import { BADGES } from "@/lib/validasi";

function Field({ label, error, children }) {
  return (
    <label className="block text-sm font-medium">{label}
      <div className="mt-1 font-normal">{children}</div>
      {error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </label>
  );
}
const input = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800";

export default function ProdukFormSupplier({ awal, kategori, namaSupplier, terverifikasi }) {
  const [state, action, pending] = useActionState(simpanProdukSupplier, null);
  const v = state?.values ?? awal;
  const e = state?.errors ?? {};
  const [deskripsi, setDeskripsi] = useState(v.deskripsi ?? "");
  const [nama, setNama] = useState(v.nama ?? "");
  const [kat, setKat] = useState(v.kategori_id ?? "");
  const [aiBusy, startAi] = useTransition();
  const [aiMsg, setAiMsg] = useState("");

  function generate() {
    setAiMsg("");
    const namaKat = kategori.find((k) => k.id === kat)?.nama ?? "";
    startAi(async () => {
      const r = await buatDeskripsiSupplier(nama, namaKat);
      if (r.error) setAiMsg(r.error);
      else setDeskripsi(r.teks);
    });
  }

  return (
    <form action={action} className="grid max-w-2xl gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      {awal.id && <input type="hidden" name="id" value={awal.id} />}
      {e._form && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">{e._form}</p>}

      {!terverifikasi && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          Akun Anda masih menunggu verifikasi Admin Kulakno. Produk disimpan sebagai draf (nonaktif) hingga akun diverifikasi.
        </p>
      )}

      <Field label="Nama produk" error={e.nama}><input name="nama" value={nama} onChange={(x) => setNama(x.target.value)} className={input} /></Field>
      <Field label="Kategori" error={e.kategori_id}>
        <select name="kategori_id" value={kat} onChange={(x) => setKat(x.target.value)} className={input}>
          <option value="">— Tanpa kategori —</option>
          {kategori.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select>
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Harga grosir / slot (Rp)" error={e.harga}><input name="harga" inputMode="numeric" defaultValue={v.harga} className={input} /></Field>
        <Field label="Harga eceran/normal (opsional)" error={e.harga_normal}><input name="harga_normal" inputMode="numeric" defaultValue={v.harga_normal} className={input} /></Field>
        <Field label="Total slot" error={e.slot_total}><input name="slot_total" inputMode="numeric" defaultValue={v.slot_total} className={input} /></Field>
        <Field label="Sisa slot" error={e.sisa_slot}><input name="sisa_slot" inputMode="numeric" defaultValue={v.sisa_slot} className={input} /></Field>
        <Field label="DP (%)" error={e.dp_persen}><input name="dp_persen" inputMode="numeric" defaultValue={v.dp_persen} className={input} /></Field>
        <Field label="Badge" error={e.badge}>
          <select name="badge" defaultValue={v.badge ?? ""} className={input}>{BADGES.map((b) => <option key={b} value={b}>{b || "— Tanpa badge —"}</option>)}</select>
        </Field>
      </div>

      <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-600">
        Supplier tercatat otomatis: <strong className="text-gray-900">{namaSupplier}</strong>
      </div>

      <Field label="Batas tanggal &amp; waktu PO (WIB, opsional)" error={e.batas_po}>
        <input type="datetime-local" name="batas_po" defaultValue={v.batas_po ?? ""} className={input} />
        <p className="mt-1 text-xs text-gray-500">
          Kosongkan jika tanpa batas waktu. Jika batas waktu lewat dan slot tersisa, pesanan masuk alur refund DP.
        </p>
      </Field>

      <Field label="Foto utama (JPG/PNG/WebP, maks 2 MB)" error={e.foto}><input type="file" name="foto" accept="image/jpeg,image/png,image/webp" className={input} /></Field>
      <Field label="Foto tambahan (maks 4, galeri)" error={e.foto_tambahan}><input type="file" name="foto_tambahan" multiple accept="image/jpeg,image/png,image/webp" className={input} /></Field>
      <Field label="…atau URL foto utama (opsional)" error={e.foto_url}><input name="foto_url" defaultValue={v.foto_url ?? ""} placeholder="https://..." className={input} /></Field>
      <div>
        <Field label="Deskripsi" error={e.deskripsi}>
          <textarea name="deskripsi" rows={4} value={deskripsi} onChange={(x) => setDeskripsi(x.target.value)} className={input} />
        </Field>
        <button type="button" onClick={generate} disabled={aiBusy} className="mt-2 inline-flex min-h-9 items-center rounded-lg border border-emerald-600 px-3 py-1.5 text-sm font-medium text-emerald-700 transition-colors hover:bg-gray-50 disabled:opacity-50">
          {aiBusy ? "AI menulis..." : "Buat deskripsi dengan AI"}
        </button>
        {aiMsg && <p role="alert" className="mt-1 text-xs text-red-600">{aiMsg}</p>}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="aktif" defaultChecked={terverifikasi ? (v.aktif ?? true) : false} disabled={!terverifikasi} />
        <span>Aktif (tampil di katalog){!terverifikasi ? " — butuh verifikasi admin" : ""}</span>
      </label>
      <button disabled={pending} className="min-h-11 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60">{pending ? "Menyimpan..." : "Simpan Produk"}</button>
    </form>
  );
}
