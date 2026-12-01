import crypto from 'node:crypto';
import { cookies } from 'next/headers';

/**
 * 内容管理后台鉴权：
 * - 单管理员账号，密码取环境变量 ADMIN_PASSWORD（默认 Qizhi@2026，生产务必修改）
 * - 会话为 HMAC-SHA256 签名 Cookie，有效期 7 天，密钥取 ADMIN_SECRET（缺省回退 ADMIN_PASSWORD）
 */
export const ADMIN_COOKIE = 'qz_admin';
const SESSION_TTL_MS = 7 * 24 * 3600 * 1000;

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || 'Qizhi@2026';
}

function sessionSecret(): string {
  return process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || 'qizhi-dev-secret';
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', sessionSecret()).update(payload).digest('hex');
}

export function verifyAdminPassword(input: string): boolean {
  const a = Buffer.from(input);
  const b = Buffer.from(adminPassword());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function createSessionToken(): string {
  const exp = Date.now() + SESSION_TTL_MS;
  return `${exp}.${sign(`admin:${exp}`)}`;
}

export function isValidSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const [expStr, sig] = token.split('.');
  const exp = Number(expStr);
  if (!exp || !sig || Number.isNaN(exp) || exp < Date.now()) return false;
  const expected = sign(`admin:${exp}`);
  return sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export async function isAdminLoggedIn(): Promise<boolean> {
  const store = await cookies();
  return isValidSessionToken(store.get(ADMIN_COOKIE)?.value);
}

/** 登录限速：同一 IP 10 分钟内最多 5 次失败 */
const attempts = new Map<string, { count: number; resetAt: number }>();

export function checkLoginRateLimit(key: string): boolean {
  const now = Date.now();
  const rec = attempts.get(key);
  if (!rec || rec.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  rec.count += 1;
  return rec.count <= 5;
}

/** 登录成功后清除该 IP 的失败计数 */
export function resetLoginRateLimit(key: string): void {
  attempts.delete(key);
}
