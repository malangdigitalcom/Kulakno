import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export async function buatDeskripsiAI({ nama, kategori, satuan }) {
  const apiKey = (process.env.AI_API_KEY || process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return {
      ok: false,
      error: 'Layanan AI belum dikonfigurasi. Anda tetap bisa menulis deskripsi secara manual.',
    };
  }

  const namaBersih = String(nama || '').trim();
  const kategoriBersih = String(kategori || 'Umum').trim() || 'Umum';
  const satuanBersih = String(satuan || '').trim();

  if (!namaBersih || !satuanBersih) {
    return {
      ok: false,
      error: 'Isi nama bahan baku dan satuan porsi terlebih dahulu.',
    };
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Buatkan deskripsi singkat katalog untuk bahan baku patungan UMKM F&B berikut:
Nama produk: ${namaBersih}
Kategori: ${kategoriBersih}
Satuan porsi: ${satuanBersih}`,
      config: {
        abortSignal: controller.signal,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction: [
          'Anda adalah penulis katalog bahan baku grosir untuk UMKM kuliner di Malang Raya.',
          'Tulis dalam Bahasa Indonesia yang jelas, sopan, dan praktis sebanyak 2 sampai 3 kalimat.',
          'Aturan ketat:',
          '1. Gunakan nada netral berdasarkan data yang diberikan saja.',
          '2. DILARANG menyebut merek dagang, nama pemasok, nama toko, atau kontak.',
          '3. DILARANG menambahkan klaim yang tidak diberikan (seperti halal, BPOM, organik, atau klaim kesehatan).',
          '4. Jangan sertakan harga atau format markdown.',
        ].join('\n'),
      },
    });

    const teks = (response.text || '').trim();
    if (!teks) {
      return {
        ok: false,
        error: 'AI tidak menghasilkan deskripsi. Silakan tulis deskripsi secara manual.',
      };
    }

    return { ok: true, deskripsi: teks };
  } catch {
    return {
      ok: false,
      error: 'Layanan AI sedang sibuk atau lambat. Silakan ketik deskripsi secara manual.',
    };
  } finally {
    clearTimeout(timer);
  }
}
