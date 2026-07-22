import { NextResponse } from 'next/server';
import { getAllDonations } from '@/lib/admin/donations-db';
import { isAdminAuthenticated } from '@/lib/admin/auth';
import { buildXlsx } from '@/lib/admin/xlsx-writer';

export async function GET() {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const donations = getAllDonations();

    const header = ['Donor Name', 'Amount', 'Purpose', 'Contact', 'Donated At'];
    const rows = donations.map((d) => [
      d.donorName,
      String(d.amount),
      d.purpose || '',
      d.contact || '',
      new Date(d.donated_at).toLocaleString(),
    ]);

    const xlsxBuffer = buildXlsx('Donations', [header, ...rows]);

    return new NextResponse(new Uint8Array(xlsxBuffer), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="donations-${new Date()
          .toISOString()
          .slice(0, 10)}.xlsx"`,
      },
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
