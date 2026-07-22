import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { requireNgoId } from '@/lib/ngo/ngo-auth';
import { getAllAnimalsForNgo, insertAnimal } from '@/lib/ngo/animals-db';

export async function GET() {
  const ngoId = await requireNgoId();
  if (!ngoId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const animals = getAllAnimalsForNgo(ngoId);
  return NextResponse.json({ animals });
}

export async function POST(req: NextRequest) {
  const ngoId = await requireNgoId();
  if (!ngoId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const { name, species, breed, age, gender, healthStatus, vaccinated, rescueDate, adoptionStatus, photo, notes } = body;

    if (!name || !String(name).trim()) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }
    if (!species || !String(species).trim()) {
      return NextResponse.json({ error: 'Species is required' }, { status: 400 });
    }

    let ageNum: number | null = null;
    if (age !== undefined && age !== null && String(age).trim() !== '') {
      ageNum = Number(age);
      if (isNaN(ageNum) || ageNum < 0) {
        return NextResponse.json({ error: 'Age must be a valid number' }, { status: 400 });
      }
    }

    const now = new Date().toISOString();
    const animal = insertAnimal({
      id: uuidv4(),
      ngoId,
      name: String(name).trim(),
      species: String(species).trim(),
      breed: breed ? String(breed).trim() : null,
      age: ageNum,
      gender: gender ? String(gender).trim() : null,
      healthStatus: healthStatus ? String(healthStatus).trim() : null,
      vaccinated: Boolean(vaccinated),
      rescueDate: rescueDate ? new Date(rescueDate).toISOString() : null,
      adoptionStatus: adoptionStatus ? String(adoptionStatus).trim() : 'Available',
      photo: photo ? String(photo) : null,
      notes: notes ? String(notes).trim() : null,
      created_at: now,
    });

    return NextResponse.json({ animal }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
