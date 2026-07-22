import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getAllDonations, getTotalDonated, insertDonation } from '@/lib/admin/donations-db';
import { isAdminAuthenticated } from '@/lib/admin/auth';

export async function GET() {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const donations = getAllDonations();
    const total = getTotalDonated();
    return NextResponse.json({ donations, total });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { donorName, amount, purpose, contact, donatedAt } = body;

    if (!donorName || !String(donorName).trim()) {
      return NextResponse.json({ error: 'Donor name is required' }, { status: 400 });
    }
    const amountNum = Number(amount);
    if (!amount || isNaN(amountNum) || amountNum <= 0) {
      return NextResponse.json({ error: 'A valid donation amount is required' }, { status: 400 });
    }

    const now = new Date().toISOString();
    const donation = insertDonation({
      id: uuidv4(),
      donorName: String(donorName).trim(),
      amount: amountNum,
      purpose: purpose ? String(purpose).trim() : null,
      contact: contact ? String(contact).trim() : null,
      donated_at: donatedAt ? new Date(donatedAt).toISOString() : now,
      created_at: now,
    });

    return NextResponse.json({ donation }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
