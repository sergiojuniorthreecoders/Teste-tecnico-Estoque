import { cookies } from 'next/headers';
import { encrypt, decrypt } from './encryption';
import { NextResponse } from 'next/server';

export interface SessionData {
  token: string;
  username: string;
  role: 'USER' | 'ADMIN';
}

const SESSION_COOKIE = '__session';
const DAY_IN_SECONDS = 86400;

export function writeSession(res: NextResponse, session: SessionData, maxAge = DAY_IN_SECONDS): void {
  const encrypted = encrypt(JSON.stringify(session));
  res.cookies.set(SESSION_COOKIE, encrypted, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge,
    path: '/',
  });
}

export function readSession(): SessionData | null {
  try {
    const cookieStore = cookies();
    const cookie = cookieStore.get(SESSION_COOKIE);
    if (!cookie?.value) return null;
    return JSON.parse(decrypt(cookie.value)) as SessionData;
  } catch {
    return null;
  }
}

export function clearSession(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE, '', { maxAge: 0, path: '/' });
}
