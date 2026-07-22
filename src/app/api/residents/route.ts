import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getAllResidents, insertResident } from '@/lib/admin/residents-db';
import { isAdminAuthenticated } from '@/lib/admin/auth';

export async function GET() {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const residents = getAllResidents();
    return NextResponse.json({ residents });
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
    const { name, age, gender, guardianContact, admissionDate, details, photo } = body;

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
    const resident = insertResident({
      id: uuidv4(),
      name: String(name).trim(),
      age: ageNum,
      gender: gender ? String(gender).trim() : null,
      guardianContact: guardianContact ? String(guardianContact).trim() : null,
      admissionDate: admissionDate ? new Date(admissionDate).toISOString() : now,
      details: details ? String(details).trim() : null,
      photo: photo ? String(photo) : null,
      created_at: now,
    });

    return NextResponse.json({ resident }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
