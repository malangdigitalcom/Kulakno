import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

interface KontrolKuotaProps {
  produkId: number;
  kuotaTerisi: number;
  kuotaTarget: number;
  onUpdated: (newTerisi: number) => void;
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
}

export function KontrolKuota({
  produkId,
  kuotaTerisi,
  kuotaTarget,
  onUpdated,
  authFetch,
}: KontrolKuotaProps) {
  const [nilai, setNilai] = useState<string>(String(kuotaTerisi));
  const [saving, setSaving] = useState(false);
  const [pesan, setPesan] = useState<{ tipe: 'ok' | 'err'; teks: string } | null>(null);

  const numericNilai = Number(nilai);
  const dirty = Number.isInteger(numericNilai) && numericNilai !== kuotaTerisi;

  const adjust = (delta: number) => {
    const base = Number.isInteger(numericNilai) ? numericNilai : kuotaTerisi;
    const next = Math.max(0, Math.min(kuotaTarget, base + delta));
    setNilai(String(next));
    setPesan(null);
  };

  const handleSave = async () => {
    const parsed = Number(nilai);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > kuotaTarget) {
      setPesan({
        tipe: 'err',
        teks: `Harus antara 0 sampai ${kuotaTarget}`,
      });
      return;
    }

    setSaving(true);
    setPesan(null);
    try {
      const res = await authFetch(`/api/admin/produk/${produkId}/kuota`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kuota_terisi: parsed }),
      });
      const json = (await res.json()) as { item?: { kuota_terisi: number }; error?: string };
      if (!res.ok || !json.item) {
        setPesan({
          tipe: 'err',
          teks: json.error || 'Gagal memperbarui kuota.',
        });
        return;
      }
      setNilai(String(json.item.kuota_terisi));
      onUpdated(json.item.kuota_terisi);
      setPesan({ tipe: 'ok', teks: 'Kuota tersimpan' });
    } catch {
      setPesan({ tipe: 'err', teks: 'Gagal terhubung ke server.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => adjust(-1)}
          disabled={saving || (Number.isInteger(numericNilai) && numericNilai <= 0)}
          aria-label="Kurangi kuota terisi"
          className="min-h-[44px] min-w-[44px] rounded-[10px] border border-garis bg-putih hover:bg-kertas text-teks inline-flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>

        <input
          type="number"
          min={0}
          max={kuotaTarget}
          value={nilai}
          onChange={(e) => {
            setNilai(e.target.value);
            setPesan(null);
          }}
          aria-label="Jumlah kuota terisi"
          className="w-16 h-11 px-2 text-center rounded-[10px] border border-garis bg-putih text-sm font-bold text-teks tabular-nums focus:outline-none focus:ring-2 focus:ring-primer-700"
        />

        <button
          type="button"
          onClick={() => adjust(1)}
          disabled={saving || (Number.isInteger(numericNilai) && numericNilai >= kuotaTarget)}
          aria-label="Tambah kuota terisi"
          className="min-h-[44px] min-w-[44px] rounded-[10px] border border-garis bg-putih hover:bg-kertas text-teks inline-flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>

        <span className="text-xs text-teks-redup tabular-nums whitespace-nowrap">
          / {kuotaTarget}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || !dirty}
          className="min-h-[44px] px-3 rounded-[10px] bg-primer-700 hover:bg-primer-900 disabled:bg-jejak disabled:text-teks-redup text-putih text-xs font-bold whitespace-nowrap transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          {saving ? 'Menyimpan...' : 'Simpan kuota'}
        </button>

        {pesan && (
          <span
            className={`text-xs font-medium ${
              pesan.tipe === 'ok' ? 'text-sukses-700' : 'text-bahaya-700'
            }`}
          >
            {pesan.teks}
          </span>
        )}
      </div>
    </div>
  );
}
