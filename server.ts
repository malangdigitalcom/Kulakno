import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import {
  hariIni,
  NAMA_APLIKASI,
  selisihHariPo,
  statusPo,
  WILAYAH_LAYANAN,
} from './src/shared/hitung.ts';
import type { ProdukAdmin, ProdukPublik, RingkasanDashboard } from './src/shared/types.ts';
import { validasiPasswordBaru, validasiProduk } from './src/shared/validasi.ts';
import { buatDeskripsiProdukAI } from './src/server/ai.ts';
import {
  bootstrapEnvAdminIfConfigured,
  createAdminSession,
  hashPassword,
  needsFirstRunSetup,
  requireAdmin,
  revokeAdminSession,
  verifyPassword,
  type AdminRequest,
  type AdminUserRecord,
} from './src/server/auth.ts';
import {
  ADMIN_COLUMNS,
  db,
  mapProdukAdmin,
  mapProdukPublik,
  PUBLIC_COLUMNS,
  seedInitialProductsIfEmpty,
} from './src/server/db.ts';

dotenv.config({ path: '.env.local' });
dotenv.config();

const PORT = 3000;
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

seedInitialProductsIfEmpty();
bootstrapEnvAdminIfConfigured();

function getConfiguredWhatsapp(): { number: string | null; configured: boolean } {
  const raw = process.env.ADMIN_WHATSAPP_NUMBER?.trim() ?? '';
  if (!raw || raw.toLowerCase() === 'belum dikonfirmasi') {
    return { number: null, configured: false };
  }
  const digits = raw.replace(/[^\d]/g, '');
  if (digits.length < 8) {
    return { number: null, configured: false };
  }
  return { number: digits, configured: true };
}

function deleteLocalUploadIfOwned(fotoUrl: string | null | undefined): void {
  if (!fotoUrl || !fotoUrl.startsWith('/uploads/')) return;
  const filename = fotoUrl.slice('/uploads/'.length);
  if (!filename || filename.includes('/') || filename.includes('\\') || filename.includes('..')) {
    return;
  }
  const resolvedPath = path.resolve(UPLOAD_DIR, filename);
  if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) return;
  if (fs.existsSync(resolvedPath)) {
    try {
      fs.unlinkSync(resolvedPath);
    } catch {
      // Ignore cleanup errors
    }
  }
}

function detectImageType(buffer: Buffer): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024, // 2 MB
    files: 1,
  },
});

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Serve uploaded product photos safely
  app.use(
    '/uploads',
    express.static(UPLOAD_DIR, {
      maxAge: '7d',
      dotfiles: 'deny',
    })
  );

  // ---------------- PUBLIC CONFIG & CATALOG API ----------------

  app.get('/api/config', (_req, res) => {
    const wa = getConfiguredWhatsapp();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      namaAplikasi: NAMA_APLIKASI,
      wilayah: WILAYAH_LAYANAN,
      whatsappNumber: wa.number,
      whatsappConfigured: wa.configured,
    });
  });

  app.get('/api/produk', (req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const rows = db
        .prepare(
          `SELECT ${PUBLIC_COLUMNS} FROM produk WHERE status_aktif = 1 ORDER BY id DESC`
        )
        .all() as unknown as Parameters<typeof mapProdukPublik>[0][];

      const allActive: ProdukPublik[] = rows.map(mapProdukPublik);
      const today = hariIni();

      const categories = Array.from(
        new Set(allActive.map((p) => p.kategori).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b, 'id'));

      const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
      const kategori =
        typeof req.query.kategori === 'string' ? req.query.kategori.trim() : '';
      const statusFilter =
        typeof req.query.status === 'string' ? req.query.status.trim() : '';
      const pageRaw = Number(req.query.page ?? 1);
      const limitRaw = Number(req.query.limit ?? 8);
      const limit = Number.isInteger(limitRaw) && limitRaw >= 8 && limitRaw <= 12 ? limitRaw : 8;

      const filtered = allActive.filter((item) => {
        if (q) {
          const hay = `${item.nama_produk} ${item.deskripsi ?? ''} ${item.kode_produk}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (kategori && item.kategori !== kategori) {
          return false;
        }
        if (statusFilter === 'dibuka') {
          if (statusPo(item, today) !== 'dibuka') return false;
        } else if (statusFilter === 'penuh_ditutup') {
          if (statusPo(item, today) === 'dibuka') return false;
        }
        return true;
      });

      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const page =
        Number.isInteger(pageRaw) && pageRaw >= 1
          ? Math.min(pageRaw, totalPages)
          : 1;
      const start = (page - 1) * limit;
      const items = filtered.slice(start, start + limit);

      res.json({
        items,
        total,
        page,
        limit,
        totalPages,
        categories,
      });
    } catch (err) {
      console.error('[GET /api/produk] error:', err);
      res.status(500).json({ error: 'Gagal memuat data katalog.' });
    }
  });

  app.get('/api/produk/:id', (req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(404).json({ error: 'Paket patungan tidak ditemukan.' });
        return;
      }

      const row = db
        .prepare(
          `SELECT ${PUBLIC_COLUMNS} FROM produk WHERE id = ? AND status_aktif = 1`
        )
        .get(id) as Parameters<typeof mapProdukPublik>[0] | undefined;

      if (!row) {
        res.status(404).json({ error: 'Paket patungan tidak ditemukan.' });
        return;
      }

      res.json({ item: mapProdukPublik(row) });
    } catch (err) {
      console.error('[GET /api/produk/:id] error:', err);
      res.status(500).json({ error: 'Gagal memuat detail paket.' });
    }
  });

  // ---------------- ADMIN AUTH ROUTES ----------------

  app.get('/api/admin/auth-status', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ needsSetup: needsFirstRunSetup() });
  });

  app.post('/api/admin/setup', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!needsFirstRunSetup()) {
      res.status(403).json({
        error: 'Akun admin sudah diaktifkan. Silakan masuk dengan akun yang terdaftar.',
      });
      return;
    }

    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Masukkan alamat email yang valid.' });
      return;
    }

    const pwError = validasiPasswordBaru(password);
    if (pwError) {
      res.status(400).json({ error: pwError });
      return;
    }

    try {
      const result = db
        .prepare(
          'INSERT INTO admin_users (email, password_hash, must_change_password) VALUES (?, ?, 0)'
        )
        .run(email, hashPassword(password));
      const adminId = Number(result.lastInsertRowid);
      const token = createAdminSession(adminId);
      res.status(201).json({
        token,
        email,
        mustChangePassword: false,
      });
    } catch (err) {
      console.error('[POST /api/admin/setup] error:', err);
      res.status(403).json({ error: 'Akun admin sudah tersedia.' });
    }
  });

  app.post('/api/admin/login', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(401).json({ error: 'Email atau password tidak sesuai.' });
      return;
    }

    const user = db
      .prepare('SELECT id, email, password_hash, must_change_password FROM admin_users WHERE email = ?')
      .get(email) as AdminUserRecord | undefined;

    if (!user || !verifyPassword(password, user.password_hash)) {
      res.status(401).json({ error: 'Email atau password tidak sesuai.' });
      return;
    }

    const token = createAdminSession(user.id);
    res.json({
      token,
      email: user.email,
      mustChangePassword: Boolean(user.must_change_password),
    });
  });

  app.post('/api/admin/logout', requireAdmin, (req: AdminRequest, res) => {
    if (req.admin?.jti) {
      revokeAdminSession(req.admin.jti);
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/me', requireAdmin, (req: AdminRequest, res) => {
    res.json({
      id: req.admin!.id,
      email: req.admin!.email,
      mustChangePassword: req.admin!.mustChangePassword,
    });
  });

  app.post('/api/admin/ganti-password', requireAdmin, (req: AdminRequest, res) => {
    const oldPassword = typeof req.body?.oldPassword === 'string' ? req.body.oldPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!oldPassword) {
      res.status(400).json({ error: 'Masukkan password lama terlebih dahulu.' });
      return;
    }

    const pwError = validasiPasswordBaru(newPassword);
    if (pwError) {
      res.status(400).json({ error: pwError });
      return;
    }

    const user = db
      .prepare('SELECT id, password_hash FROM admin_users WHERE id = ?')
      .get(req.admin!.id) as { id: number; password_hash: string } | undefined;

    if (!user || !verifyPassword(oldPassword, user.password_hash)) {
      res.status(400).json({ error: 'Password lama tidak sesuai.' });
      return;
    }

    if (oldPassword === newPassword) {
      res.status(400).json({ error: 'Password baru harus berbeda dari password lama.' });
      return;
    }

    db.prepare(
      "UPDATE admin_users SET password_hash = ?, must_change_password = 0, updated_at = datetime('now') WHERE id = ?"
    ).run(hashPassword(newPassword), user.id);

    res.json({ ok: true, message: 'Password berhasil diperbarui.' });
  });

  // ---------------- PROTECTED ADMIN PRODUCT ROUTES ----------------

  app.get('/api/admin/produk', requireAdmin, (_req: AdminRequest, res) => {
    try {
      const rows = db
        .prepare(`SELECT ${ADMIN_COLUMNS} FROM produk ORDER BY id DESC`)
        .all() as unknown as Parameters<typeof mapProdukAdmin>[0][];

      const items: ProdukAdmin[] = rows.map(mapProdukAdmin);
      const today = hariIni();

      let poDibuka = 0;
      let poPenuh = 0;
      let segeraTutup = 0;

      for (const item of items) {
        const st = statusPo(item, today);
        if (st === 'dibuka') poDibuka += 1;
        if (st === 'penuh') poPenuh += 1;
        const diff = selisihHariPo(item.batas_po, today);
        if (st === 'dibuka' && diff !== null && diff >= 0 && diff < 3) {
          segeraTutup += 1;
        }
      }

      const summary: RingkasanDashboard = {
        totalProduk: items.length,
        poDibuka,
        poPenuh,
        segeraTutup,
      };

      res.json({ items, summary });
    } catch (err) {
      console.error('[GET /api/admin/produk] error:', err);
      res.status(500).json({ error: 'Gagal memuat daftar produk.' });
    }
  });

  app.get('/api/admin/produk/next-code', requireAdmin, (_req: AdminRequest, res) => {
    const rows = db
      .prepare('SELECT kode_produk FROM produk')
      .all() as { kode_produk: string }[];
    let maxNum = 0;
    for (const r of rows) {
      const m = /^GB-(\d+)$/i.exec(r.kode_produk.trim());
      if (m) {
        const n = Number(m[1]);
        if (Number.isFinite(n) && n > maxNum) maxNum = n;
      }
    }
    const nextCode = `GB-${String(maxNum + 1).padStart(3, '0')}`;
    res.json({ nextCode });
  });

  app.get('/api/admin/produk/:id', requireAdmin, (req: AdminRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
      return;
    }
    const row = db
      .prepare(`SELECT ${ADMIN_COLUMNS} FROM produk WHERE id = ?`)
      .get(id) as Parameters<typeof mapProdukAdmin>[0] | undefined;

    if (!row) {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
      return;
    }
    res.json({ item: mapProdukAdmin(row) });
  });

  app.post('/api/admin/produk', requireAdmin, (req: AdminRequest, res) => {
    const check = validasiProduk(req.body ?? {});
    if (!check.valid || !check.parsed) {
      res.status(400).json({
        error: 'Periksa kembali kolom yang masih belum sesuai.',
        errors: check.errors,
      });
      return;
    }

    const p = check.parsed;
    const dup = db
      .prepare('SELECT id FROM produk WHERE upper(kode_produk) = ?')
      .get(p.kode_produk) as { id: number } | undefined;
    if (dup) {
      res.status(400).json({
        error: 'Kode produk sudah digunakan.',
        errors: { kode_produk: `Kode ${p.kode_produk} sudah dipakai produk lain.` },
      });
      return;
    }

    try {
      const result = db
        .prepare(
          `INSERT INTO produk (
            kode_produk, nama_produk, kategori, deskripsi, foto_url,
            satuan_porsi, harga_grosir, harga_eceran_normal,
            kuota_target, kuota_terisi, batas_po, po_dibuka, status_aktif, catatan_supplier
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          p.kode_produk,
          p.nama_produk,
          p.kategori,
          p.deskripsi,
          p.foto_url,
          p.satuan_porsi,
          p.harga_grosir,
          p.harga_eceran_normal,
          p.kuota_target,
          p.kuota_terisi,
          p.batas_po,
          p.po_dibuka ? 1 : 0,
          p.status_aktif ? 1 : 0,
          p.catatan_supplier
        );

      const newId = Number(result.lastInsertRowid);
      const created = db
        .prepare(`SELECT ${ADMIN_COLUMNS} FROM produk WHERE id = ?`)
        .get(newId) as unknown as Parameters<typeof mapProdukAdmin>[0];
      res.status(201).json({ item: mapProdukAdmin(created) });
    } catch (err) {
      console.error('[POST /api/admin/produk] error:', err);
      res.status(500).json({ error: 'Gagal menyimpan produk baru.' });
    }
  });

  app.put('/api/admin/produk/:id', requireAdmin, (req: AdminRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
      return;
    }

    const existing = db
      .prepare(`SELECT ${ADMIN_COLUMNS} FROM produk WHERE id = ?`)
      .get(id) as Parameters<typeof mapProdukAdmin>[0] | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
      return;
    }

    const check = validasiProduk(req.body ?? {});
    if (!check.valid || !check.parsed) {
      res.status(400).json({
        error: 'Periksa kembali kolom yang masih belum sesuai.',
        errors: check.errors,
      });
      return;
    }

    const p = check.parsed;
    const dup = db
      .prepare('SELECT id FROM produk WHERE upper(kode_produk) = ? AND id != ?')
      .get(p.kode_produk, id) as { id: number } | undefined;
    if (dup) {
      res.status(400).json({
        error: 'Kode produk sudah digunakan.',
        errors: { kode_produk: `Kode ${p.kode_produk} sudah dipakai produk lain.` },
      });
      return;
    }

    try {
      db.prepare(
        `UPDATE produk SET
          kode_produk = ?,
          nama_produk = ?,
          kategori = ?,
          deskripsi = ?,
          foto_url = ?,
          satuan_porsi = ?,
          harga_grosir = ?,
          harga_eceran_normal = ?,
          kuota_target = ?,
          kuota_terisi = ?,
          batas_po = ?,
          po_dibuka = ?,
          status_aktif = ?,
          catatan_supplier = ?
        WHERE id = ?`
      ).run(
        p.kode_produk,
        p.nama_produk,
        p.kategori,
        p.deskripsi,
        p.foto_url,
        p.satuan_porsi,
        p.harga_grosir,
        p.harga_eceran_normal,
        p.kuota_target,
        p.kuota_terisi,
        p.batas_po,
        p.po_dibuka ? 1 : 0,
        p.status_aktif ? 1 : 0,
        p.catatan_supplier,
        id
      );

      if (existing.foto_url && existing.foto_url !== p.foto_url) {
        deleteLocalUploadIfOwned(existing.foto_url);
      }

      const updated = db
        .prepare(`SELECT ${ADMIN_COLUMNS} FROM produk WHERE id = ?`)
        .get(id) as unknown as Parameters<typeof mapProdukAdmin>[0];
      res.json({ item: mapProdukAdmin(updated) });
    } catch (err) {
      console.error('[PUT /api/admin/produk/:id] error:', err);
      res.status(500).json({ error: 'Gagal memperbarui produk.' });
    }
  });

  app.patch('/api/admin/produk/:id/kuota', requireAdmin, (req: AdminRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
      return;
    }

    const row = db
      .prepare(`SELECT ${ADMIN_COLUMNS} FROM produk WHERE id = ?`)
      .get(id) as Parameters<typeof mapProdukAdmin>[0] | undefined;

    if (!row) {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
      return;
    }

    let nextTerisi: number;
    if (req.body && req.body.kuota_terisi !== undefined) {
      nextTerisi = Number(req.body.kuota_terisi);
    } else if (req.body && req.body.delta !== undefined) {
      nextTerisi = Number(row.kuota_terisi) + Number(req.body.delta);
    } else {
      res.status(400).json({ error: 'Nilai kuota baru harus disertakan.' });
      return;
    }

    if (
      !Number.isInteger(nextTerisi) ||
      nextTerisi < 0 ||
      nextTerisi > Number(row.kuota_target)
    ) {
      res.status(400).json({
        error: `Kuota terisi harus antara 0 sampai ${row.kuota_target}.`,
      });
      return;
    }

    db.prepare('UPDATE produk SET kuota_terisi = ? WHERE id = ?').run(nextTerisi, id);
    const updated = db
      .prepare(`SELECT ${ADMIN_COLUMNS} FROM produk WHERE id = ?`)
      .get(id) as unknown as Parameters<typeof mapProdukAdmin>[0];
    res.json({ item: mapProdukAdmin(updated) });
  });

  app.patch('/api/admin/produk/:id/po', requireAdmin, (req: AdminRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
      return;
    }
    const row = db
      .prepare(`SELECT ${ADMIN_COLUMNS} FROM produk WHERE id = ?`)
      .get(id) as Parameters<typeof mapProdukAdmin>[0] | undefined;
    if (!row) {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
      return;
    }

    const poDibuka =
      typeof req.body?.po_dibuka === 'boolean'
        ? req.body.po_dibuka
        : !Boolean(row.po_dibuka);

    db.prepare('UPDATE produk SET po_dibuka = ? WHERE id = ?').run(poDibuka ? 1 : 0, id);
    const updated = db
      .prepare(`SELECT ${ADMIN_COLUMNS} FROM produk WHERE id = ?`)
      .get(id) as unknown as Parameters<typeof mapProdukAdmin>[0];
    res.json({ item: mapProdukAdmin(updated) });
  });

  app.patch('/api/admin/produk/:id/aktif', requireAdmin, (req: AdminRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
      return;
    }
    const row = db
      .prepare(`SELECT ${ADMIN_COLUMNS} FROM produk WHERE id = ?`)
      .get(id) as Parameters<typeof mapProdukAdmin>[0] | undefined;
    if (!row) {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
      return;
    }

    const statusAktif =
      typeof req.body?.status_aktif === 'boolean'
        ? req.body.status_aktif
        : !Boolean(row.status_aktif);

    db.prepare('UPDATE produk SET status_aktif = ? WHERE id = ?').run(
      statusAktif ? 1 : 0,
      id
    );
    const updated = db
      .prepare(`SELECT ${ADMIN_COLUMNS} FROM produk WHERE id = ?`)
      .get(id) as unknown as Parameters<typeof mapProdukAdmin>[0];
    res.json({ item: mapProdukAdmin(updated) });
  });

  app.delete('/api/admin/produk/:id', requireAdmin, (req: AdminRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
      return;
    }
    const existing = db
      .prepare('SELECT id, foto_url FROM produk WHERE id = ?')
      .get(id) as { id: number; foto_url: string | null } | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
      return;
    }

    db.prepare('DELETE FROM produk WHERE id = ?').run(id);
    deleteLocalUploadIfOwned(existing.foto_url);
    res.json({ ok: true });
  });

  // Upload product image (JPEG, PNG, WebP, max 2MB)
  app.post('/api/admin/upload', requireAdmin, (req: AdminRequest, res) => {
    upload.single('foto')(req, res, (err: unknown) => {
      if (err) {
        if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
          res.status(400).json({ error: 'Ukuran foto maksimal 2 MB.' });
          return;
        }
        res.status(400).json({ error: 'Gagal memproses berkas foto.' });
        return;
      }

      if (!req.file || !req.file.buffer) {
        res.status(400).json({ error: 'Pilih berkas foto terlebih dahulu.' });
        return;
      }

      const detected = detectImageType(req.file.buffer);
      if (!detected) {
        res.status(400).json({ error: 'Foto harus berformat JPEG, PNG, atau WebP.' });
        return;
      }

      const filename = `${crypto.randomUUID()}.${detected.ext}`;
      const targetPath = path.resolve(UPLOAD_DIR, filename);
      if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
        res.status(400).json({ error: 'Nama berkas tidak valid.' });
        return;
      }

      fs.writeFileSync(targetPath, req.file.buffer);
      res.status(201).json({ url: `/uploads/${filename}` });
    });
  });

  // AI description generation (strictly server-side, never receives catatan_supplier)
  app.post('/api/admin/ai-deskripsi', requireAdmin, async (req: AdminRequest, res) => {
    const nama_produk =
      typeof req.body?.nama_produk === 'string' ? req.body.nama_produk : '';
    const kategori = typeof req.body?.kategori === 'string' ? req.body.kategori : 'Umum';
    const satuan_porsi =
      typeof req.body?.satuan_porsi === 'string' ? req.body.satuan_porsi : '';

    const result = await buatDeskripsiProdukAI({
      nama_produk,
      kategori,
      satuan_porsi,
    });

    if (!result.ok) {
      res.status(503).json({ error: result.error });
      return;
    }

    res.json({ deskripsi: result.deskripsi });
  });

  const httpServer = http.createServer(app);

  // ---------------- VITE DEV OR STATIC PRODUCTION SERVE ----------------

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Kulakno server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Kulakno server:', err);
  process.exit(1);
});
