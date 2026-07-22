import { NextRequest, NextResponse } from 'next/server';
import { requireNgoId } from '@/lib/ngo/ngo-auth';
import { removeAnimal } from '@/lib/ngo/animals-db';

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const ngoId = await requireNgoId();
  if (!ngoId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const ok = removeAnimal(ngoId, id);
  if (!ok) return NextResponse.json({ error: 'Animal not found' }, { status: 404 });
  return NextResponse.json({ success: true });
}
