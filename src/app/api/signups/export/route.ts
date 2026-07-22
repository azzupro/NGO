import { NextResponse } from 'next/server';
import { getAllSignups } from '@/lib/admin/signups-db';
import { isAdminAuthenticated } from '@/lib/admin/auth';
import { buildXlsx } from '@/lib/admin/xlsx-writer';

export async function GET() {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const signups = getAllSignups();

    const header = ['First Name', 'Last Name', 'Email', 'Signed Up At'];
    const rows = signups.map((s) => [
      s.firstName,
      s.lastName,
      s.email,
      new Date(s.created_at).toLocaleString(),
    ]);

    const xlsxBuffer = buildXlsx('Signups', [header, ...rows]);

    return new NextResponse(new Uint8Array(xlsxBuffer), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="signups-${new Date()
          .toISOString()
          .slice(0, 10)}.xlsx"`,
      },
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
