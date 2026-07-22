import { NextResponse } from 'next/server';
import { getNgoHistoryByOwner } from '@/lib/ngo/ngo-db';
import { getCurrentMember } from '@/lib/member/member-auth';

// GET: a member's own NGO registrations, submitted via the "Join NGO" form.
// Registrations are linked by matching their `ownerEmail` against the
// signed-in member's email — the same email a member uses to log in to this
// dashboard is the "account email" the Join NGO form asks for, so every
// registration made with that email automatically shows up here with no
// manual linking required. Rejected registrations are included (with their
// reviewer note) so a member can see why an application was declined.
export async function GET() {
  try {
    const member = await getCurrentMember();
    if (!member) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const email = member.email.trim().toLowerCase();
    const ngos = getNgoHistoryByOwner(email);

    return NextResponse.json({
      ngos,
      count: ngos.length,
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
