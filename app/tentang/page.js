import CSButton from "@/components/CSButton";
import { getToko } from "@/lib/pengaturan";
import Ikon from "@/components/Ikon";

export const metadata = { title: "Tentang Kulakno" };

export default async function Tentang() {
  const TOKO = await getToko();
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Tentang {TOKO.nama}</h1>
      <p>{TOKO.nama} adalah <i>buying group</i> bahan baku & kemasan untuk UMKM: kita patungan slot kuota supaya dapat harga grosir dari supplier.</p>
      <section className="rounded-xl border bg-white p-4">
        <h2 className="mb-2 font-bold">Alur PO, DP, dan COD</h2>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          <li>Daftar / login akun UMKM (agar tidak ada PO palsu).</li>
          <li>Pilih item & jumlah slot selama slot masih tersedia.</li>
          <li>Bayar DP (simulasi di aplikasi) — slot otomatis berkurang dan bill DP terbit.</li>
          <li>Pelunasan sisa dilakukan <b>COD di luar aplikasi</b> saat serah-terima barang.</li>
        </ol>
      </section>
      <section className="rounded-xl border bg-white p-4 text-sm">
        <h2 className="mb-2 font-bold">Titik ambil & kontak</h2>
        <p className="flex items-center gap-2"><Ikon nama="pin" className="h-4 w-4 text-emerald-700" />{TOKO.alamat}</p><p className="flex items-center gap-2"><Ikon nama="jam" className="h-4 w-4 text-emerald-700" />{TOKO.jamBuka}</p><p className="flex items-center gap-2"><Ikon nama="telepon" className="h-4 w-4 text-emerald-700" />WhatsApp CS: {TOKO.wa}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <CSButton nomor={TOKO.wa} topik="request" label="Request barang" />
          <CSButton nomor={TOKO.wa} topik="status" label="Tanya status" />
          <CSButton nomor={TOKO.wa} topik="bantuan" label="Bantuan lain" />
        </div>
      </section>
    </div>
  );
}
