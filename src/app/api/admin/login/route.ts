import { NextResponse } from 'next/server';
import { adminPassword, adminSessionSecret } from '@/lib/admin-auth';
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  createAdminSessionToken,
  passwordsMatch,
} from '@/lib/admin-session';

export const runtime = 'nodejs';

// Freio simples contra tentativa e erro: por IP, em memória da instância.
const attempts = new Map<string, { count: number; blockedUntil: number }>();
const MAX_ATTEMPTS = 8;
const BLOCK_MS = 5 * 60 * 1000;

function clientKey(request: Request) {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
}

export async function POST(request: Request) {
  const expected = adminPassword();
  if (!expected) {
    return NextResponse.json(
      { error: 'Painel bloqueado: crie a variável ADMIN_PASSWORD na Vercel (Production) e faça um novo deploy.' },
      { status: 503 },
    );
  }
  const key = clientKey(request);
  const record = attempts.get(key);
  if (record && record.blockedUntil > Date.now()) {
    return NextResponse.json({ error: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.' }, { status: 429 });
  }
  let body: Record<string, unknown>;
  try { body = await request.json() as Record<string, unknown>; }
  catch { return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 }); }
  const candidate = typeof body.password === 'string' ? body.password : '';
  if (!passwordsMatch(candidate, expected)) {
    const count = (record?.count || 0) + 1;
    attempts.set(key, { count, blockedUntil: count >= MAX_ATTEMPTS ? Date.now() + BLOCK_MS : 0 });
    await new Promise((resolve) => setTimeout(resolve, 600));
    return NextResponse.json({ error: 'Senha incorreta.' }, { status: 401 });
  }
  attempts.delete(key);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, createAdminSessionToken(adminSessionSecret()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return response;
}
