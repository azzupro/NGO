import { NextResponse } from 'next/server';
import { getAllResidents } from '@/lib/admin/residents-db';
import { isAdminAuthenticated } from '@/lib/admin/auth';
import { buildXlsx } from '@/lib/admin/xlsx-writer';

export async function GET() {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const residents = getAllResidents();

    const header = ['Name', 'Age', 'Gender', 'Guardian / Contact', 'Admission Date', 'Details'];
    const rows = residents.map((r) => [
      r.name,
      r.age !== null ? String(r.age) : '',
      r.gender || '',
      r.guardianContact || '',
      r.admissionDate ? new Date(r.admissionDate).toLocaleDateString() : '',
      r.details || '',
    ]);

    const xlsxBuffer = buildXlsx('Residents', [header, ...rows]);

    return new NextResponse(new Uint8Array(xlsxBuffer), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="residents-${new Date()
          .toISOString()
          .slice(0, 10)}.xlsx"`,
      },
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
