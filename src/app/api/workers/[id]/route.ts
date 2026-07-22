import { NextRequest, NextResponse } from 'next/server';
import { deleteWorker, getWorkerById } from '@/lib/admin/workers-db';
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
    const existing = getWorkerById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Worker not found' }, { status: 404 });
    }

    deleteWorker(id);
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
