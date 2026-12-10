import { buatCode128Bars, buatQrMatrix } from "@/lib/qrcode";

export default function QrBarcode({ qrValue, kode, label = "Scan QR atau masukkan kode di akun UMKM" }) {
  const matrix = buatQrMatrix(qrValue);
  const qSize = matrix.length;
  const pad = 3;
  const qrView = qSize + pad * 2;
  const c128 = buatCode128Bars(kode);

  // Gabungkan modul hitam per baris menjadi path tunggal agar SVG ringan dan tajam
  let qrPath = "";
  for (let r = 0; r < qSize; r++) {
    for (let c = 0; c < qSize; c++) {
      if (matrix[r][c]) qrPath += `M${c + pad},${r + pad}h1v1h-1z`;
    }
  }

  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
      <div className="shrink-0 rounded-lg border border-gray-200 bg-white p-2">
        <svg
          viewBox={`0 0 ${qrView} ${qrView}`}
          className="h-32 w-32 sm:h-36 sm:w-36"
          shapeRendering="crispEdges"
          role="img"
          aria-label={`QR Code verifikasi surat jalan ${kode}`}
        >
          <rect width={qrView} height={qrView} fill="#ffffff" />
          <path d={qrPath} fill="#111111" />
        </svg>
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Barcode Verifikasi &amp; Pelunasan COD
          </p>
          <p className="mt-0.5 text-xs text-gray-600">{label}</p>
        </div>

        <div className="inline-block max-w-full rounded-lg border border-gray-200 bg-white px-3 py-2">
          <svg
            viewBox={`0 0 ${c128.width} 36`}
            className="h-9 w-full max-w-56"
            shapeRendering="crispEdges"
            aria-hidden="true"
          >
            <rect width={c128.width} height="36" fill="#ffffff" />
            {c128.bars.map(([x, w], i) => (
              <rect key={i} x={x} y="0" width={w} height="36" fill="#111111" />
            ))}
          </svg>
          <p className="mt-1 text-center font-mono text-sm font-bold tracking-widest text-gray-900">
            {kode}
          </p>
        </div>
      </div>
    </div>
  );
}
