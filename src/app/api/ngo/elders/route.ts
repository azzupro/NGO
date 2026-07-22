import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { requireNgoId } from '@/lib/ngo/ngo-auth';
import { getAllEldersForNgo, insertElder } from '@/lib/ngo/elders-db';

export async function GET() {
  const ngoId = await requireNgoId();
  if (!ngoId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const elders = getAllEldersForNgo(ngoId);
  return NextResponse.json({ elders });
}

export async function POST(req: NextRequest) {
  const ngoId = await requireNgoId();
  if (!ngoId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const { name, age, gender, guardianContact, roomNo, healthCondition, admissionDate, photo, notes } = body;

    if (!name || !String(name).trim()) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    let ageNum: number | null = null;
    if (age !== undefined && age !== null && String(age).trim() !== '') {
      ageNum = Number(age);
      if (isNaN(ageNum) || ageNum < 0) {
        return NextResponse.json({ error: 'Age must be a valid number' }, { status: 400 });
      }
    }

    const now = new Date().toISOString();
    const elder = insertElder({
      id: uuidv4(),
      ngoId,
      name: String(name).trim(),
      age: ageNum,
      gender: gender ? String(gender).trim() : null,
      guardianContact: guardianContact ? String(guardianContact).trim() : null,
      roomNo: roomNo ? String(roomNo).trim() : null,
      healthCondition: healthCondition ? String(healthCondition).trim() : null,
      admissionDate: admissionDate ? new Date(admissionDate).toISOString() : now,
      photo: photo ? String(photo) : null,
      notes: notes ? String(notes).trim() : null,
      created_at: now,
    });

    return NextResponse.json({ elder }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
