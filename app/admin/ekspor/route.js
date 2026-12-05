import { getAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { buatCsv } from "@/lib/csv";

export const dynamic = "force-dynamic";

const HEADER = ["ID UMKM", "Nama UMKM", "Pesan Apa", "Varian", "Jumlah Slot", "Supplier Siapa", "Total Harga", "DP (%)", "DP Nominal", "Sisa COD", "Status DP", "Catatan Pelunasan", "Kode Invoice", "Waktu Pesan"];

// US-35 + K-03/K-12: CSV dibuat di server, hanya untuk admin yang login
export async function GET() {
  if (!(await getAdmin())) return new Response("Tidak diizinkan", { status: 401 });
  const { data, error } = await supabaseAdmin().from("pesanan_po").select("*").order("created_at", { ascending: false });
  if (error) return new Response("Gagal mengambil data", { status: 500 });
  const baris = (data ?? []).map((p) => [p.umkm_id, p.nama_umkm, p.nama_produk, p.varian ?? "", p.jumlah, p.supplier, p.total, p.dp_persen, p.dp_nominal, p.sisa_cod, p.status_dp, p.catatan_cod, p.kode_invoice, new Date(p.created_at).toISOString()]);
  const tgl = new Date().toISOString().slice(0, 10);
  return new Response(buatCsv(HEADER, baris), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pemesan-po-kulakno-${tgl}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
