import { NextResponse } from 'next/server';
import { getAllDonations } from '@/lib/admin/donations-db';
import { getCurrentMember } from '@/lib/member/member-auth';

// GET: a member's own donation/contribution history.
// Donations are recorded by the NGO admin with a "contact" field. We match
// that field against the signed-in member's email so every member only ever
// sees entries tied to them — the dataset updates live as new donations are
// recorded against that email, with no manual linking required.
export async function GET() {
  try {
    const member = await getCurrentMember();
    if (!member) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const email = member.email.trim().toLowerCase();
    const donations = getAllDonations().filter(
      (d) => (d.contact || '').trim().toLowerCase() === email
    );

    const total = donations.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
    const lastDonation = donations[0] ?? null; // getAllDonations is already sorted desc by donated_at

    return NextResponse.json({
      donations,
      total,
      count: donations.length,
      lastDonatedAt: lastDonation?.donated_at ?? null,
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
