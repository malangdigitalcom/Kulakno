import { GoogleGenAI, ThinkingLevel } from '@google/genai';

function getClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function buatDeskripsiProdukAI(params: {
  nama_produk: string;
  kategori: string;
  satuan_porsi: string;
}): Promise<{ ok: true; deskripsi: string } | { ok: false; error: string }> {
  const ai = getClient();
  if (!ai) {
    return {
      ok: false,
      error: 'Layanan AI belum aktif. Anda tetap bisa menulis deskripsi secara manual.',
    };
  }

  const nama = params.nama_produk.trim();
  const kategori = params.kategori.trim() || 'Umum';
  const satuan = params.satuan_porsi.trim();

  if (!nama || !satuan) {
    return {
      ok: false,
      error: 'Isi nama bahan baku dan satuan porsi terlebih dahulu sebelum membuat deskripsi AI.',
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15_000);

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Buatkan deskripsi singkat katalog untuk bahan baku patungan UMKM F&B berikut:
Nama produk: ${nama}
Kategori: ${kategori}
Satuan porsi: ${satuan}`,
      config: {
        abortSignal: controller.signal,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction: [
          'Anda adalah penulis katalog bahan baku grosir untuk UMKM kuliner di Malang Raya (kafe, restoran, warkop, katering).',
          'Tulis dalam Bahasa Indonesia yang jelas, sopan, dan praktis sebanyak 2 sampai 3 kalimat saja.',
          'Aturan ketat:',
          '1. Gunakan nada netral dan informatif berdasarkan data yang diberikan saja.',
          '2. DILARANG menyebut merek dagang, nama pemasok, nama toko, atau kontak.',
          '3. DILARANG menambahkan klaim yang tidak diberikan (seperti halal, BPOM, organik, impor, grade tertentu, atau klaim kesehatan).',
          '4. Jangan sertakan harga, tanda kutip pembuka/penutup, atau format markdown.',
        ].join('\n'),
      },
    });

    const text = (response.text ?? '').trim();
    if (!text) {
      return {
        ok: false,
        error: 'AI tidak menghasilkan teks deskripsi. Silakan tulis deskripsi secara manual.',
      };
    }
    return { ok: true, deskripsi: text };
  } catch {
    return {
      ok: false,
      error: 'Layanan AI sedang sibuk atau lambat. Silakan ketik deskripsi secara manual.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
