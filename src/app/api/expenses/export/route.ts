import { NextResponse } from 'next/server';
import { getAllExpenses } from '@/lib/admin/expenses-db';
import { isAdminAuthenticated } from '@/lib/admin/auth';
import { buildXlsx } from '@/lib/admin/xlsx-writer';

export async function GET() {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const expenses = getAllExpenses();

    const header = ['Title', 'Amount', 'Category', 'Notes', 'Spent At'];
    const rows = expenses.map((e) => [
      e.title,
      String(e.amount),
      e.category || '',
      e.notes || '',
      new Date(e.spent_at).toLocaleString(),
    ]);

    const xlsxBuffer = buildXlsx('Expenses', [header, ...rows]);

    return new NextResponse(new Uint8Array(xlsxBuffer), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="expenses-${new Date()
          .toISOString()
          .slice(0, 10)}.xlsx"`,
      },
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
