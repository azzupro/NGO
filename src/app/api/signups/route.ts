import { NextRequest, NextResponse } from 'next/server';
import { getAllSignups } from '@/lib/admin/signups-db';
import { isAdminAuthenticated } from '@/lib/admin/auth';

// GET: list all signups — admin only, used by the admin dashboard.
//
// NOTE: Accounts are now created automatically the moment a sign up passes
// email OTP verification (see /api/signups/send-otp and
// /api/signups/verify-otp), so there is no manual admin-approval step and
// no more "pending" queue here — every record returned already belongs to
// an active, verified member.
export async function GET(req: NextRequest) {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const status = req.nextUrl.searchParams.get('status') as
      | 'pending'
      | 'approved'
      | 'rejected'
      | null;
    const signups = getAllSignups(status || undefined);
    return NextResponse.json({ signups });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
