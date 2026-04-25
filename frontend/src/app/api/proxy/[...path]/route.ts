import { NextRequest, NextResponse } from 'next/server';
import { readSession } from '@/lib/session';

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:8090';

async function handler(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  const session = readSession();
  if (!session) {
    return NextResponse.json({ message: 'Unauthorized', code: 'NO_SESSION' }, { status: 401 });
  }

  const path = params.path.join('/');
  const search = new URL(request.url).search;
  const backendUrl = `${BACKEND_URL}/${path}${search}`;
  const { token } = session;

  const isBodyMethod = ['POST', 'PUT', 'PATCH'].includes(request.method);
  const contentType = request.headers.get('content-type') ?? '';
  const isMultipart = contentType.includes('multipart/form-data');

  // Build forwarded headers
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };

  let body: BodyInit | undefined;
  if (isBodyMethod) {
    if (isMultipart) {
      // Read raw bytes and forward with the original Content-Type (includes boundary).
      // Using arrayBuffer preserves the raw multipart encoding so Spring can parse it.
      headers['Content-Type'] = contentType;
      body = await request.arrayBuffer();
    } else {
      headers['Content-Type'] = 'application/json';
      body = await request.text();
    }
  }

  const backendRes = await fetch(backendUrl, {
    method: request.method,
    headers,
    body,
  });

  // 204 No Content
  if (backendRes.status === 204) return new NextResponse(null, { status: 204 });

  // Binary response (images)
  const resContentType = backendRes.headers.get('content-type') ?? '';
  if (resContentType.startsWith('image/') || resContentType.startsWith('application/octet-stream')) {
    const buffer = await backendRes.arrayBuffer();
    return new NextResponse(buffer, {
      status: backendRes.status,
      headers: { 'Content-Type': resContentType },
    });
  }

  // JSON / text response
  const text = await backendRes.text();
  if (!text) return new NextResponse(null, { status: backendRes.status });

  try {
    return NextResponse.json(JSON.parse(text), { status: backendRes.status });
  } catch {
    return new NextResponse(text, { status: backendRes.status });
  }
}

export const GET    = handler;
export const POST   = handler;
export const PUT    = handler;
export const PATCH  = handler;
export const DELETE = handler;
