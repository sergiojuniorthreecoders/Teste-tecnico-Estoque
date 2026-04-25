import { NextRequest, NextResponse } from 'next/server';
import { writeSession } from '@/lib/session';

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:8090';

export async function POST(request: NextRequest) {
  const body = await request.json();

  const backendRes = await fetch(`${BACKEND_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await backendRes.json();
  if (!backendRes.ok) return NextResponse.json(data, { status: backendRes.status });

  const res = NextResponse.json({ username: data.username, role: data.role }, { status: 201 });
  writeSession(res, { token: data.token, username: data.username, role: data.role }, data.expiresIn / 1000);
  return res;
}
