import "server-only";

// K-08: Gemini hanya dipanggil dari server, dengan timeout & penanganan error
export async function tanyaGemini({ sistem, pesan, timeoutMs = 15000, maxTokens = 1024 }) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { error: "Fitur AI belum dikonfigurasi (GEMINI_API_KEY kosong)." };
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sistem }] },
        contents: [{ role: "user", parts: [{ text: pesan }] }],
        generationConfig: { maxOutputTokens: maxTokens, temperature: 0.4 },
      }),
      signal: ctrl.signal,
    });
    if (res.status === 429) return { error: "Layanan AI sedang ramai, coba lagi sebentar." };
    if (!res.ok) return { error: `AI gagal menjawab (kode ${res.status}).` };
    const j = await res.json();
    const teks = (j.candidates?.[0]?.content?.parts ?? []).map((p) => p.text || "").join("").trim();
    return teks ? { teks } : { error: "AI tidak mengembalikan jawaban." };
  } catch (e) {
    return { error: e.name === "AbortError" ? "AI terlalu lama merespons (timeout). Coba lagi." : "Tidak dapat menghubungi layanan AI." };
  } finally {
    clearTimeout(timer);
  }
}
