<div className="divide-y divide-zinc-800 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/70">
  {pesanan.map((p) => {
    const prod = p.produk_id ? produkMap[p.produk_id] : null;
    const kuotaGagal = Boolean(
      prod?.batas_po &&
        new Date(prod.batas_po) <= sekarang &&
        prod.sisa_slot > 0 &&
        p.status_dp === "sukses"
    );
    const kuotaPenuh = Boolean(prod && prod.sisa_slot <= 0 && p.status_dp === "sukses");
    const bisaPesanUlang = Boolean(
      prod && prod.sisa_slot > 0 && (!prod.batas_po || new Date(prod.batas_po) > sekarang)
    );
    const tahapAktif = getTahapAktif(p, { kuotaGagal, kuotaPenuh });

    let badgeText = STATUS_LABEL[p.status_dp] ?? p.status_dp;
    let badgeClass = "bg-red-950/80 text-red-200 border border-red-800/60";

    if (kuotaGagal) {
      badgeText = "Kuota Tidak Tercapai · Refund DP";
      badgeClass = "bg-red-950/80 text-red-200 border border-red-800/60";
    } else if (kuotaPenuh) {
      badgeText = "Kuota Penuh · Siap Diproses";
      badgeClass = "bg-emerald-950/80 text-emerald-300 border border-emerald-800/60";
    } else if (p.status_dp === "sukses") {
      badgeText = `${STATUS_LABEL[p.status_dp] ?? "DP Sukses"} · Slot Terkunci`;
      badgeClass = "bg-emerald-950/80 text-emerald-300 border border-emerald-800/60";
    } else if (p.status_dp === "menunggu") {
      badgeText = STATUS_LABEL[p.status_dp] ?? "Menunggu DP";
      badgeClass = "bg-amber-950/80 text-amber-200 border border-amber-800/60";
    }

    return (
      <details key={p.id} className="group px-3.5 py-3 transition-colors hover:bg-white/[0.03] sm:px-4">
        <summary className="flex cursor-pointer list-none flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 [&::-webkit-details-marker]:hidden">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-zinc-400 sm:text-xs">
              <span className="font-mono font-medium text-zinc-200">{p.kode_invoice}</span>
              <span>•</span>
              <span className="whitespace-nowrap">{fmtTanggal.format(new Date(p.created_at))} WIB</span>
              <span>•</span>
              <span className="whitespace-nowrap font-mono font-semibold text-zinc-200">
                {p.jumlah} slot
              </span>
              <span>•</span>
              <span className="whitespace-nowrap font-mono text-emerald-400">
                DP {rupiah(p.dp_nominal)}
              </span>
              <span>•</span>
              <span className="whitespace-nowrap font-mono text-zinc-300">
                COD {rupiah(p.sisa_cod)}
              </span>
            </div>

            <div className="flex items-start justify-between gap-2 sm:items-center sm:justify-start">
              <h3 className="font-display text-sm font-bold leading-snug text-zinc-100 sm:truncate sm:text-base">
                {p.nama_produk}
                {p.varian ? (
                  <span className="ml-1.5 text-xs font-normal text-zinc-400">({p.varian})</span>
                ) : null}
              </h3>
              <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded bg-zinc-800/80 px-1.5 py-0.5 text-[11px] text-zinc-300 group-open:hidden">
                ▾ Detail
              </span>
              <span className="hidden shrink-0 items-center whitespace-nowrap rounded bg-zinc-800/80 px-1.5 py-0.5 text-[11px] text-zinc-300 group-open:inline-flex">
                ▴ Tutup
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-0.5 sm:justify-end sm:pt-0">
            <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold sm:text-xs ${badgeClass}`}>
              {badgeText}
            </span>

            {bisaPesanUlang && (
              <Link
                href={`/umkm/pesan?produk=${p.produk_id}&jumlah=${p.jumlah}`}
                className="inline-flex min-h-[30px] items-center whitespace-nowrap rounded-lg border border-emerald-700/80 bg-emerald-950/50 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/50"
              >
                Pesan Ulang
              </Link>
            )}

            {p.status_dp === "sukses" && (
              <Link
                href={`/umkm/bill/${p.id}`}
                className="inline-flex min-h-[30px] items-center whitespace-nowrap rounded-lg border border-zinc-700 bg-zinc-800/80 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
              >
                Bill DP
              </Link>
            )}

            {p.status_dp === "menunggu" && !kuotaGagal && (
              <Link
                href={`/umkm/bayar/${p.id}`}
                className="inline-flex min-h-[30px] items-center whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                Bayar DP
              </Link>
            )}
          </div>
        </summary>

        <div className="mt-3 space-y-2.5 border-t border-zinc-800 pt-3 text-xs">
          <div className="flex flex-col gap-2 text-zinc-300 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-0.5 font-semibold text-zinc-300">Garis Waktu:</span>
              {ALUR_PESANAN.map((tahap, idx) => {
                const aktif = tahapAktif >= idx;
                return (
                  <span
                    key={tahap}
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      aktif
                        ? "border border-emerald-800/70 bg-emerald-950 text-emerald-300"
                        : "border border-zinc-800 bg-zinc-800/80 text-zinc-400"
                    }`}
                  >
                    {idx + 1}. {tahap}
                  </span>
                );
              })}
            </div>

            {prod?.batas_po && (
              <span className="text-zinc-400 sm:shrink-0">
                Batas PO: <b className="text-zinc-200">{fmtTanggal.format(new Date(prod.batas_po))} WIB</b>
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1 rounded-lg border border-zinc-800/80 bg-zinc-950/70 px-3 py-2 text-zinc-300 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
            <span>
              Total: <b className="font-mono text-zinc-100">{rupiah(p.total)}</b> ({p.dp_persen}% DP)
            </span>
            <span className="text-zinc-400">
              {kuotaGagal
                ? "Kuota tidak tercapai: slot dilepas & DP dikembalikan 100% (tidak ada tagihan COD)."
                : p.catatan_cod}
            </span>
          </div>

          {kuotaGagal && (
            <p className="rounded-lg border border-red-900/70 bg-red-950/60 px-3 py-2 text-red-200">
              Batas waktu PO berakhir sebelum kuota terpenuhi. Slot Anda dilepas dan dana DP dikembalikan 100%.
            </p>
          )}
        </div>
      </details>
    );
  })}
</div>