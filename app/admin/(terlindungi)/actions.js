'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { wajibAdminAction } from '../../../lib/auth';
import { klienAdmin } from '../../../lib/supabase/admin';

function extractStoragePath(fotoUrl) {
  if (!fotoUrl || typeof fotoUrl !== 'string') return null;
  const marker = '/storage/v1/object/public/produk-foto/';
  const idx = fotoUrl.indexOf(marker);
  if (idx === -1) return null;
  const rawPath = fotoUrl.slice(idx + marker.length).split('?')[0];
  return rawPath ? decodeURIComponent(rawPath) : null;
}

export async function logoutAction() {
  try {
    const supabase = await klienAdmin();
    await supabase.auth.signOut();
  } catch {
    // Tetap arahkan ke login jika sesi sudah hilang
  }
  redirect('/admin/login');
}

export async function ubahKuotaAction({ produkId, kuotaTerisi, delta }) {
  const auth = await wajibAdminAction();
  if (!auth.ok) {
    return { ok: false, status: 401, error: auth.error };
  }

  const numId = Number(produkId);
  if (!Number.isInteger(numId) || numId <= 0) {
    return { ok: false, status: 400, error: 'ID produk tidak valid.' };
  }

  const { data: existing, error: readErr } = await auth.supabase
    .from('produk')
    .select('id, kuota_target, kuota_terisi')
    .eq('id', numId)
    .maybeSingle();

  if (readErr || !existing) {
    return { ok: false, status: 404, error: 'Produk tidak ditemukan.' };
  }

  const target = Number(existing.kuota_target);
  const current = Number(existing.kuota_terisi);

  let nextVal;
  if (delta !== undefined && delta !== null) {
    const numDelta = Number(delta);
    if (!Number.isInteger(numDelta)) {
      return { ok: false, status: 400, error: 'Perubahan kuota tidak valid.' };
    }
    nextVal = current + numDelta;
  } else {
    nextVal = Number(kuotaTerisi);
  }

  if (!Number.isInteger(nextVal) || nextVal < 0 || nextVal > target) {
    return {
      ok: false,
      status: 400,
      error: `Kuota terisi harus bilangan bulat antara 0 sampai ${target}.`,
    };
  }

  const { error: updateErr } = await auth.supabase
    .from('produk')
    .update({ kuota_terisi: nextVal })
    .eq('id', numId);

  if (updateErr) {
    console.error('Gagal memperbarui kuota:', updateErr.message);
    return { ok: false, status: 500, error: 'Gagal menyimpan kuota.' };
  }

  revalidatePath('/');
  revalidatePath(`/produk/${numId}`);
  revalidatePath('/admin');

  return { ok: true, status: 200, kuota_terisi: nextVal };
}

export async function bukaTutupPoAction(produkId, poDibuka) {
  const auth = await wajibAdminAction();
  if (!auth.ok) {
    return { ok: false, status: 401, error: auth.error };
  }

  const numId = Number(produkId);
  if (!Number.isInteger(numId) || numId <= 0) {
    return { ok: false, status: 400, error: 'ID produk tidak valid.' };
  }

  const nextState = Boolean(poDibuka);
  const { error } = await auth.supabase
    .from('produk')
    .update({ po_dibuka: nextState })
    .eq('id', numId);

  if (error) {
    console.error('Gagal ubah status PO:', error.message);
    return { ok: false, status: 500, error: 'Gagal mengubah status PO.' };
  }

  revalidatePath('/');
  revalidatePath(`/produk/${numId}`);
  revalidatePath('/admin');

  return { ok: true, status: 200, po_dibuka: nextState };
}

export async function ubahStatusAktifAction(produkId, statusAktif) {
  const auth = await wajibAdminAction();
  if (!auth.ok) {
    return { ok: false, status: 401, error: auth.error };
  }

  const numId = Number(produkId);
  if (!Number.isInteger(numId) || numId <= 0) {
    return { ok: false, status: 400, error: 'ID produk tidak valid.' };
  }

  const nextState = Boolean(statusAktif);
  const { error } = await auth.supabase
    .from('produk')
    .update({ status_aktif: nextState })
    .eq('id', numId);

  if (error) {
    console.error('Gagal ubah status aktif:', error.message);
    return { ok: false, status: 500, error: 'Gagal mengubah status katalog.' };
  }

  revalidatePath('/');
  revalidatePath(`/produk/${numId}`);
  revalidatePath('/admin');

  return { ok: true, status: 200, status_aktif: nextState };
}

export async function hapusProdukAction(produkId) {
  const auth = await wajibAdminAction();
  if (!auth.ok) {
    return { ok: false, status: 401, error: auth.error };
  }

  const numId = Number(produkId);
  if (!Number.isInteger(numId) || numId <= 0) {
    return { ok: false, status: 400, error: 'ID produk tidak valid.' };
  }

  const { data: existing } = await auth.supabase
    .from('produk')
    .select('id, foto_url')
    .eq('id', numId)
    .maybeSingle();

  if (!existing) {
    return { ok: false, status: 404, error: 'Produk tidak ditemukan.' };
  }

  const { error: deleteErr } = await auth.supabase
    .from('produk')
    .delete()
    .eq('id', numId);

  if (deleteErr) {
    console.error('Gagal menghapus produk:', deleteErr.message);
    return { ok: false, status: 500, error: 'Gagal menghapus produk.' };
  }

  const oldPath = extractStoragePath(existing.foto_url);
  if (oldPath) {
    await auth.supabase.storage.from('produk-foto').remove([oldPath]);
  }

  revalidatePath('/');
  revalidatePath(`/produk/${numId}`);
  revalidatePath('/admin');

  return { ok: true, status: 200 };
}
