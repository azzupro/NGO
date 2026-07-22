import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getAllWorkers, insertWorker } from '@/lib/admin/workers-db';
import { isAdminAuthenticated } from '@/lib/admin/auth';

export async function GET() {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workers = getAllWorkers();
    return NextResponse.json({ workers });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, position, salary, photo, contact, joinedAt } = body;

    if (!name || !String(name).trim()) {
      return NextResponse.json({ error: 'Worker name is required' }, { status: 400 });
    }
    if (!position || !String(position).trim()) {
      return NextResponse.json({ error: 'Position is required' }, { status: 400 });
    }
    const salaryNum = Number(salary);
    if (!salary || isNaN(salaryNum) || salaryNum < 0) {
      return NextResponse.json({ error: 'A valid salary is required' }, { status: 400 });
    }

    const now = new Date().toISOString();
    const worker = insertWorker({
      id: uuidv4(),
      name: String(name).trim(),
      position: String(position).trim(),
      salary: salaryNum,
      photo: photo ? String(photo) : null,
      contact: contact ? String(contact).trim() : null,
      joined_at: joinedAt ? new Date(joinedAt).toISOString() : now,
      created_at: now,
    });

    return NextResponse.json({ worker }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
