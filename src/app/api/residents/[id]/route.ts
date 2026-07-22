import { NextRequest, NextResponse } from 'next/server';
import { deleteResident, getResidentById } from '@/lib/admin/residents-db';
import { isAdminAuthenticated } from '@/lib/admin/auth';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const existing = getResidentById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Resident not found' }, { status: 404 });
    }

    deleteResident(id);
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
