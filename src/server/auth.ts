import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { db } from './db.ts';

const SESSION_TTL_SECONDS = 60 * 60 * 4; // 4 hours
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

export interface AdminUserRecord {
  id: number;
  email: string;
  password_hash: string;
  must_change_password: number;
}

export interface AuthenticatedAdmin {
  id: number;
  email: string;
  mustChangePassword: boolean;
  jti: string;
}

export interface AdminRequest extends Request {
  admin?: AuthenticatedAdmin;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

export function bootstrapEnvAdminIfConfigured(): void {
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD?.trim();
  if (!envEmail || !envPassword) return;

  const existing = db
    .prepare('SELECT id FROM admin_users WHERE email = ?')
    .get(envEmail) as { id: number } | undefined;

  if (!existing) {
    const anyAdmin = db.prepare('SELECT COUNT(*) AS cnt FROM admin_users').get() as { cnt: number };
    if (anyAdmin.cnt === 0) {
      db.prepare(
        'INSERT INTO admin_users (email, password_hash, must_change_password) VALUES (?, ?, 1)'
      ).run(envEmail, hashPassword(envPassword));
    }
  }
}

export function needsFirstRunSetup(): boolean {
  const envEmail = process.env.ADMIN_EMAIL?.trim();
  const envPassword = process.env.ADMIN_PASSWORD?.trim();
  if (envEmail && envPassword) return false;
  const row = db.prepare('SELECT COUNT(*) AS cnt FROM admin_users').get() as { cnt: number };
  return row.cnt === 0;
}

function signToken(payload: { sub: number; jti: string; exp: number }): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySignedToken(token: string): { sub: number; jti: string; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      sub?: unknown;
      jti?: unknown;
      exp?: unknown;
    };
    if (
      typeof parsed.sub !== 'number' ||
      typeof parsed.jti !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    return { sub: parsed.sub, jti: parsed.jti, exp: parsed.exp };
  } catch {
    return null;
  }
}

export function createAdminSession(adminId: number): string {
  const jti = crypto.randomUUID();
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  db.prepare(
    'INSERT INTO admin_sessions (jti, admin_id, expires_at, revoked) VALUES (?, ?, ?, 0)'
  ).run(jti, adminId, expiresAt);

  // Clean up expired sessions periodically
  const nowSec = Math.floor(Date.now() / 1000);
  db.prepare('DELETE FROM admin_sessions WHERE expires_at < ?').run(nowSec);

  return signToken({ sub: adminId, jti, exp: expiresAt });
}

export function revokeAdminSession(jti: string): void {
  db.prepare('UPDATE admin_sessions SET revoked = 1 WHERE jti = ?').run(jti);
}

export function requireAdmin(req: AdminRequest, res: Response, next: NextFunction): void {
  res.setHeader('Cache-Control', 'no-store');
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'Sesi Anda berakhir. Silakan masuk lagi.',
      code: 'UNAUTHORIZED',
    });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifySignedToken(token);
  if (!payload) {
    res.status(401).json({
      error: 'Sesi Anda berakhir. Silakan masuk lagi.',
      code: 'SESSION_EXPIRED',
    });
    return;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.exp <= nowSec) {
    res.status(401).json({
      error: 'Sesi Anda berakhir. Silakan masuk lagi.',
      code: 'SESSION_EXPIRED',
    });
    return;
  }

  const sessionRow = db
    .prepare(
      `SELECT s.jti, s.expires_at, s.revoked, u.id, u.email, u.must_change_password
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.admin_id
       WHERE s.jti = ? AND s.admin_id = ?`
    )
    .get(payload.jti, payload.sub) as
    | {
        jti: string;
        expires_at: number;
        revoked: number;
        id: number;
        email: string;
        must_change_password: number;
      }
    | undefined;

  if (!sessionRow || sessionRow.revoked === 1 || sessionRow.expires_at <= nowSec) {
    res.status(401).json({
      error: 'Sesi Anda berakhir. Silakan masuk lagi.',
      code: 'SESSION_EXPIRED',
    });
    return;
  }

  req.admin = {
    id: sessionRow.id,
    email: sessionRow.email,
    mustChangePassword: Boolean(sessionRow.must_change_password),
    jti: sessionRow.jti,
  };
  next();
}
