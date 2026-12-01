import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE,
  checkLoginRateLimit,
  createSessionToken,
  resetLoginRateLimit,
  verifyAdminPassword,
} from '@/lib/admin-auth';

/** POST /api/admin/login  后台登录（单管理员，密码见 ADMIN_PASSWORD） */
export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (!checkLoginRateLimit(ip)) {
    return NextResponse.json({ error: '尝试次数过多，请 10 分钟后再试' }, { status: 429 });
  }

  let password = '';
  try {
    const body = (await request.json()) as { password?: string };
    password = body.password ?? '';
  } catch {
    return NextResponse.json({ error: '参数错误' }, { status: 400 });
  }

  if (!verifyAdminPassword(password)) {
    return NextResponse.json({ error: '密码错误' }, { status: 401 });
  }
  resetLoginRateLimit(ip);

  const isHttps =
    request.nextUrl.protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https';
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: 7 * 24 * 3600,
  });
  return response;
}
