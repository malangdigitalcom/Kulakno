import Link from "next/link";
import { requireUmkm } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { rupiah } from "@/lib/format";
import { isKuotaGagal } from "@/lib/po";
import { keluarUmkm } from "./actions";
import Ikon from "@/components/Ikon";
import UmkmNav from "./UmkmNav";
import PesananList from "./PesananList";
import AlamatUmkmCard from "./AlamatUmkmCard";

export const metadata = { title: "Akun UMKM — Kulakno" };
export const dynamic = "force-dynamic";

const fmtTanggal = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

function getTahapAktif(p, { kuotaGagal, kuotaPenuh }) {
  if (kuotaGagal || p.status_dp === "gagal" || p.status_dp === "batal" || p.status_dp === "refund") return -1;
  if (p.status_dp !== "sukses") return 0;
  if (p.status_kirim === "diterima") return 4;
  if (p.status_kirim === "dikirim") return 3;
  if (p.status_kirim === "dipesan" || kuotaPenuh) return 2;
  return 1;
}

export default async function AkunUmkm() {
  const { akun } = await requireUmkm("/umkm");
  const admin = supabaseAdmin();

  const { data } = await admin
    .from("pesanan_po")
    .select("*")
    .eq("umkm_id", akun.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const pesanan = data ?? [];
  const produkIds = [...new Set(pesanan.map((p) => p.produk_id).filter(Boolean))];
  const produkMap = {};

  if (produkIds.length > 0) {
    const { data: listProduk } = await admin
      .from("produk")
      .select("id, batas_po, sisa_slot, slot_total")
      .in("id", produkIds);

    for (const item of listProduk ?? []) {
      produkMap[item.id] = item;
    }
  }

  const sekarang = new Date();
  const pesananSiap = pesanan.map((p) => {
    const prod = p.produk_id ? produkMap[p.produk_id] : null;
    const kuotaGagal = isKuotaGagal(prod, p.status_dp, sekarang);
    const kuotaPenuh = Boolean(prod && prod.sisa_slot <= 0 && p.status_dp === "sukses");
    const bisaPesanUlang = Boolean(
      prod && prod.sisa_slot > 0 && (!prod.batas_po || new Date(prod.batas_po) > sekarang)
    );
    return {
      ...p,
      kuotaGagal,
      kuotaPenuh,
      bisaPesanUlang,
      tahapAktif: getTahapAktif(p, { kuotaGagal, kuotaPenuh }),
      createdAtStr: fmtTanggal.format(new Date(p.created_at)),
      batasPoStr: prod?.batas_po ? fmtTanggal.format(new Date(prod.batas_po)) : null,
    };
  });

  const pesananSukses = pesanan.filter((p) => p.status_dp === "sukses");
  const adaSedangDikirim = pesananSukses.some((p) => p.status_kirim === "dikirim");
  const totalDpTerkunci = pesananSukses.reduce((acc, p) => acc + (p.dp_nominal || 0), 0);
  const inisial = (akun.nama_umkm || "U").slice(0, 2).toUpperCase();

  return (
    <div className="space-y-6">
      {/* Header profil UMKM + menu cepat */}
      <div className="space-y-3">
        <section className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 font-display text-base font-bold text-white">
                {inisial}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate font-display text-lg font-bold text-gray-900 sm:text-xl">
                    {akun.nama_umkm}
                  </h1>
                  <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    Mitra UMKM
                  </span>
                  <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    akun.terverifikasi
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}>
                    {akun.terverifikasi ? "Terverifikasi" : "Menunggu Verifikasi Admin"}
                  </span>
                </div>
                <p className="mt-0.5 break-all text-xs text-gray-500">
                  {akun.nama_pemilik ? `${akun.nama_pemilik} · ` : ""}
                  {akun.email}
                  {akun.kontak ? ` · WA: ${akun.kontak}` : ""}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/katalog"
                className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 sm:flex-none"
              >
                <Ikon nama="tambah" className="h-3.5 w-3.5" />
                <span>Ikut PO Baru</span>
              </Link>
              <form action={keluarUmkm}>
                <button
                  type="submit"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900"
                >
                  <Ikon nama="keluar" className="h-3.5 w-3.5" />
                  <span>Keluar</span>
                </button>
              </form>
            </div>
          </div>

          <AlamatUmkmCard alamatAwal={akun.alamat} mapsAwal={akun.maps_url} terkunciPengiriman={adaSedangDikirim} />
        </section>

        <UmkmNav />
      </div>

      {/* Ringkasan KPI */}
      <section aria-label="Ringkasan akun UMKM" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-500">Total Transaksi PO</p>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Ikon nama="struk" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-gray-900">
            {pesanan.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-500">Slot Terkunci</p>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Ikon nama="centang" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-700">
            {pesananSukses.length}
          </p>
        </div>

        <div className="col-span-2 rounded-xl border border-gray-200 bg-white p-3.5 sm:col-span-1 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-500">Total DP Terkunci</p>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Ikon nama="uang" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-gray-900">
            {rupiah(totalDpTerkunci)}
          </p>
        </div>
      </section>

      {/* Jaminan keamanan dana patungan */}
      <section className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-gray-800 sm:p-4">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-700">
          <Ikon nama="gembok" className="h-4 w-4" />
        </span>
        <div>
          <p className="font-semibold text-emerald-700">
            Jaminan Keamanan Dana Patungan Kulakno
          </p>
          <p className="mt-0.5 leading-relaxed text-gray-700">
            Slot patungan tidak dapat dibatalkan sepihak setelah masuk agar kuota bersama tetap
            terjaga. Jika kuota PO tidak terpenuhi hingga batas waktu berakhir, slot otomatis
            dilepas dan <strong className="font-semibold text-emerald-700">DP dikembalikan 100%</strong>.
          </p>
        </div>
      </section>

      {/* Daftar & filter pesanan PO */}
      <section aria-label="Daftar pesanan PO" className="space-y-3">
        <div>
          <p className="text-xs font-medium text-emerald-700">Riwayat &amp; status slot</p>
          <h2 className="mt-0.5 text-xl font-bold text-gray-900">Pesanan PO Saya</h2>
          <p className="mt-0.5 text-xs text-gray-500">
            Filter berdasarkan status atau buka detail untuk melihat garis waktu dan ketentuan COD.
          </p>
        </div>

        <PesananList pesanan={pesananSiap} />
      </section>
    </div>
  );
}
