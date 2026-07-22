import { NextRequest, NextResponse } from 'next/server';
import { checkBusinessAccountEligibility } from '@/lib/ngo/business-account-eligibility';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const ownerEmail = req.nextUrl.searchParams.get('ownerEmail')?.trim();

    if (!ownerEmail || !ownerEmail.includes('@')) {
      return NextResponse.json({ error: 'A valid ownerEmail is required.' }, { status: 400 });
    }

    const eligibility = checkBusinessAccountEligibility(ownerEmail);
    return NextResponse.json({ eligibility });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
