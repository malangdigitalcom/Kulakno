"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

// State browser (localStorage): keranjang US-21, favorit US-24, terakhir dilihat US-36, bandingkan US-37
const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const tulis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* penyimpanan penuh/diblokir */ } };
const daftarId = (x) => (Array.isArray(x) ? x.filter((i) => typeof i === "string") : []);
export const MAKS_TERAKHIR = 8;

export default function AppState({ children }) {
  const [siap, setSiap] = useState(false);
  const [cart, setCart] = useState([]);
  const [fav, setFav] = useState([]);
  const [terakhir, setTerakhir] = useState([]);
  const [banding, setBanding] = useState([]);

  useEffect(() => {
    setCart(baca("kulakno:cart", []).filter((i) => i && i.id && i.jumlah > 0));
    setFav(daftarId(baca("kulakno:fav", [])));
    setTerakhir(daftarId(baca("kulakno:terakhir", [])).slice(0, MAKS_TERAKHIR));
    setBanding(daftarId(baca("kulakno:banding", [])).slice(0, 2));
    setSiap(true);
  }, []);
  useEffect(() => { if (siap) tulis("kulakno:cart", cart); }, [cart, siap]);
  useEffect(() => { if (siap) tulis("kulakno:fav", fav); }, [fav, siap]);
  useEffect(() => { if (siap) tulis("kulakno:terakhir", terakhir); }, [terakhir, siap]);
  useEffect(() => { if (siap) tulis("kulakno:banding", banding); }, [banding, siap]);

  // item keranjang: { id, key, nama, harga, jumlah, maks, varian? }
  const tambah = useCallback((item) => setCart((c) => {
    const key = item.key ?? item.id;
    const ada = c.find((i) => (i.key ?? i.id) === key);
    if (ada) return c.map((i) => ((i.key ?? i.id) === key ? { ...i, jumlah: Math.min(i.jumlah + item.jumlah, item.maks || 999) } : i));
    return [...c, { ...item, key, jumlah: Math.min(item.jumlah, item.maks || 999) }];
  }), []);
  const ubahJumlah = (key, n) => setCart((c) => c.map((i) => ((i.key ?? i.id) === key ? { ...i, jumlah: Math.min(Math.max(1, n || 1), i.maks || 999) } : i)));
  const hapus = (key) => setCart((c) => c.filter((i) => (i.key ?? i.id) !== key));
  const kosongkan = () => setCart([]);
  const toggleFav = (id) => setFav((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  // US-36: pindahkan ke teratas, tanpa duplikat, dibatasi
  const catatDilihat = useCallback((id) => setTerakhir((t) => [id, ...t.filter((x) => x !== id)].slice(0, MAKS_TERAKHIR)), []);
  // US-37: maksimal 2; memilih ke-3 menggantikan pilihan paling lama
  const toggleBanding = (id) => setBanding((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id].slice(-2)));
  const hapusBanding = (id) => setBanding((b) => b.filter((x) => x !== id));
  const kosongBanding = () => setBanding([]);

  const total = cart.reduce((s, i) => s + i.harga * i.jumlah, 0);
  const jumlahItem = cart.reduce((s, i) => s + i.jumlah, 0);
  return (
    <Ctx.Provider value={{ siap, cart, total, jumlahItem, tambah, ubahJumlah, hapus, kosongkan, fav, toggleFav, terakhir, catatDilihat, banding, toggleBanding, hapusBanding, kosongBanding }}>
      {children}
    </Ctx.Provider>
  );
}
