import { NextResponse } from 'next/server';
import { getCurrentNgo } from '@/lib/ngo/ngo-auth';

export async function GET() {
  const ngo = await getCurrentNgo();
  if (!ngo) {
    return NextResponse.json({ ngo: null }, { status: 401 });
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...publicNgo } = ngo;
  return NextResponse.json({ ngo: publicNgo });
}
