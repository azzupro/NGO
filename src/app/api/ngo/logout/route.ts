import { NextResponse } from 'next/server';
import { NGO_COOKIE } from '@/lib/ngo/ngo-auth';

export async function POST() {
  const res = NextResponse.json({ success: true });
  res.cookies.set(NGO_COOKIE, '', { path: '/', maxAge: 0 });
  return res;
}
