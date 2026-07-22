import { NextResponse } from 'next/server';
import { getAllTransactions } from '@/app/payment-gateway/lib/db';
import { getAllDonations } from '@/lib/admin/donations-db';
import { isAdminAuthenticated } from '@/lib/admin/auth';
import { buildXlsx } from '@/lib/admin/xlsx-writer';

export async function GET() {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const txns = getAllTransactions();
    const donations = getAllDonations();

    type Row = {
      type: string;
      date: string;
      name: string;
      detail: string;
      method: string;
      amount: number;
      status: string;
      reference: string;
    };

    const combined: Row[] = [
      ...txns.map((t) => ({
        type: 'Payment',
        date: t.created_at,
        name: t.payee || 'Unknown',
        detail: t.description || '',
        method: t.method?.toUpperCase() || '',
        amount: t.amount,
        status: t.status,
        reference: t.id,
      })),
      ...donations.map((d) => ({
        type: 'Donation',
        date: d.donated_at,
        name: d.donorName,
        detail: d.purpose || 'General donation',
        method: 'CASH',
        amount: d.amount,
        status: 'success',
        reference: d.id,
      })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const header = [
      'Type',
      'Date',
      'Name',
      'Description / Purpose',
      'Method',
      'Amount (INR)',
      'Status',
      'Reference ID',
    ];

    const rows = combined.map((r) => [
      r.type,
      new Date(r.date).toLocaleString('en-IN'),
      r.name,
      r.detail,
      r.method,
      r.amount.toFixed(2),
      r.status,
      r.reference,
    ]);

    const totalAmount = combined.reduce((sum, r) => sum + r.amount, 0);
    const summaryRow = ['', '', '', '', 'TOTAL', totalAmount.toFixed(2), '', ''];

    const xlsxBuffer = buildXlsx('All Transactions', [
      header,
      ...rows,
      [],
      summaryRow,
    ]);

    return new NextResponse(new Uint8Array(xlsxBuffer), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="all-transactions-${new Date()
          .toISOString()
          .slice(0, 10)}.xlsx"`,
      },
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
