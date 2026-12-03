'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { wajibAdminAction } from '../../../../lib/auth';
import { validasiFoto, validasiProduk } from '../../../../lib/validasi';
import { buatDeskripsiAI } from '../../../../lib/ai';

function extractStoragePath(fotoUrl) {
  if (!fotoUrl || typeof fotoUrl !== 'string') return null;
  const marker = '/storage/v1/object/public/produk-foto/';
  const idx = fotoUrl.indexOf(marker);
  if (idx === -1) return null;
  const rawPath = fotoUrl.slice(idx + marker.length).split('?')[0];
  return rawPath ? decodeURIComponent(rawPath) : null;
}

export async function unggahFotoProdukAction(formData) {
  const auth = await wajibAdminAction();
  if (!auth.ok) {
    return { ok: false, status: 401, error: auth.error };
  }

  const file = formData.get('foto');
  const fotoErr = validasiFoto(file);
  if (fotoErr) {
    return { ok: false, status: 400, error: fotoErr };
  }

  const extMap = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };
  const ext = extMap[file.type] || 'jpg';
  const filePath = `${Date.now()}-${randomUUID()}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadErr } = await auth.supabase.storage
    .from('produk-foto')
    .upload(filePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadErr) {
    console.error('Gagal mengunggah foto ke Supabase Storage:', uploadErr.message);
    return { ok: false, status: 500, error: 'Gagal mengunggah foto.' };
  }

  const {
    data: { publicUrl },
  } = auth.supabase.storage.from('produk-foto').getPublicUrl(filePath);

  return { ok: true, status: 200, url: publicUrl };
}

export async function simpanProdukAction({ id, payload }) {
  const auth = await wajibAdminAction();
  if (!auth.ok) {
    return { ok: false, status: 401, error: auth.error };
  }

  const check = validasiProduk(payload);
  if (!check.valid || !check.parsed) {
    return {
      ok: false,
      status: 400,
      errors: check.errors,
      error: 'Periksa kembali kolom yang masih memiliki galat.',
    };
  }

  const data = check.parsed;

  if (id) {
    const numId = Number(id);
    if (!Number.isInteger(numId) || numId <= 0) {
      return { ok: false, status: 400, error: 'ID produk tidak valid.' };
    }

    const { data: existing, error: readErr } = await auth.supabase
      .from('produk')
      .select('id, foto_url')
      .eq('id', numId)
      .maybeSingle();

    if (readErr || !existing) {
      return { ok: false, status: 404, error: 'Produk tidak ditemukan.' };
    }

    const { error: updateErr } = await auth.supabase
      .from('produk')
      .update(data)
      .eq('id', numId);

    if (updateErr) {
      if (updateErr.code === '23505') {
        return {
          ok: false,
          status: 400,
          errors: { kode_produk: 'Kode produk sudah digunakan. Gunakan kode lain.' },
          error: 'Kode produk sudah terdaftar.',
        };
      }
      console.error('Gagal memperbarui produk:', updateErr.message);
      return { ok: false, status: 500, error: 'Gagal menyimpan perubahan produk.' };
    }

    if (existing.foto_url && existing.foto_url !== data.foto_url) {
      const oldPath = extractStoragePath(existing.foto_url);
      if (oldPath) {
        await auth.supabase.storage.from('produk-foto').remove([oldPath]);
      }
    }

    revalidatePath('/');
    revalidatePath(`/produk/${numId}`);
    revalidatePath('/admin');

    return { ok: true, status: 200, id: numId };
  }

  const { data: inserted, error: insertErr } = await auth.supabase
    .from('produk')
    .insert(data)
    .select('id')
    .single();

  if (insertErr) {
    if (insertErr.code === '23505') {
      return {
        ok: false,
        status: 400,
        errors: { kode_produk: 'Kode produk sudah digunakan. Gunakan kode lain.' },
        error: 'Kode produk sudah terdaftar.',
      };
    }
    console.error('Gagal menambahkan produk:', insertErr.message);
    return { ok: false, status: 500, error: 'Gagal menambahkan produk.' };
  }

  revalidatePath('/');
  revalidatePath('/admin');

  return { ok: true, status: 201, id: inserted.id };
}

export async function buatDeskripsiAIAction({ nama_produk, kategori, satuan_porsi }) {
  const auth = await wajibAdminAction();
  if (!auth.ok) {
    return { ok: false, status: 401, error: auth.error };
  }

  // Strictly pick ONLY nama, kategori, satuan — NEVER pass catatan_supplier
  const res = await buatDeskripsiAI({
    nama: nama_produk,
    kategori,
    satuan: satuan_porsi,
  });

  if (!res.ok) {
    return { ok: false, status: 502, error: res.error };
  }

  return { ok: true, status: 200, deskripsi: res.deskripsi };
}
