import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin/auth';
import { getAllNgos, type NgoStatus } from '@/lib/ngo/ngo-db';
import { buildXlsx } from '@/lib/admin/xlsx-writer';

export async function GET(req: NextRequest) {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const status = req.nextUrl.searchParams.get('status') as NgoStatus | null;
    const ngos = getAllNgos(status || undefined);

    const header = [
      'NGO Name',
      'Category',
      'Registration Number',
      'Year Established',
      'Contact Person',
      'Email',
      'Phone',
      'Address',
      'City',
      'State',
      'Website',
      'Status',
      'Reviewer Note',
      'Owner Email',
      'Public Slug',
      'Submitted At',
      'Reviewed At',
    ];

    const rows = ngos.map((n) => [
      n.ngoName,
      n.category,
      n.registrationNumber,
      n.yearEstablished || '',
      n.contactPerson,
      n.email,
      n.phone,
      n.address,
      n.city,
      n.state,
      n.website || '',
      n.status,
      n.reviewNote || '',
      n.ownerEmail,
      n.slug || '',
      new Date(n.created_at).toLocaleString(),
      n.reviewed_at ? new Date(n.reviewed_at).toLocaleString() : '',
    ]);

    const xlsxBuffer = buildXlsx('NGO Registrations', [header, ...rows]);
    const suffix = status ? `-${status}` : '';

    return new NextResponse(new Uint8Array(xlsxBuffer), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="ngo-registrations${suffix}-${new Date()
          .toISOString()
          .slice(0, 10)}.xlsx"`,
      },
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
