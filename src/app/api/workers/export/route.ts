import { NextResponse } from 'next/server';
import { getAllWorkers } from '@/lib/admin/workers-db';
import { isAdminAuthenticated } from '@/lib/admin/auth';
import { buildXlsx } from '@/lib/admin/xlsx-writer';

export async function GET() {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workers = getAllWorkers();

    const header = ['ID', 'Name', 'Position', 'Salary', 'Contact', 'Joined At'];
    const rows = workers.map((w) => [
      w.id,
      w.name,
      w.position,
      String(w.salary),
      w.contact || '',
      new Date(w.joined_at).toLocaleString(),
    ]);

    const xlsxBuffer = buildXlsx('Workers', [header, ...rows]);

    return new NextResponse(new Uint8Array(xlsxBuffer), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="workers-${new Date()
          .toISOString()
          .slice(0, 10)}.xlsx"`,
      },
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
