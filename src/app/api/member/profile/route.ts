import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getCurrentMember } from '@/lib/member/member-auth';
import { getSignupById, updateSignupProfile } from '@/lib/admin/signups-db';

export const runtime = 'nodejs';

const UPLOAD_ROOT = path.join(process.cwd(), 'public', 'uploads', 'avatars');
const MAX_FILE_SIZE = 3 * 1024 * 1024; // 3MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// PATCH: update the signed-in member's name, contact details, and/or avatar.
export async function PATCH(req: NextRequest) {
  try {
    const member = await getCurrentMember();
    if (!member) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const form = await req.formData();
    const firstName = form.get('firstName');
    const lastName = form.get('lastName');
    const phone = form.get('phone');
    const address = form.get('address');
    const photo = form.get('photo');
    const removePhoto = form.get('removePhoto');

    const updates: {
      firstName?: string;
      lastName?: string;
      phone?: string | null;
      address?: string | null;
      avatar?: string | null;
    } = {};

    if (typeof firstName === 'string') {
      const trimmed = firstName.trim();
      if (!trimmed) {
        return NextResponse.json({ error: 'First name cannot be empty.' }, { status: 400 });
      }
      updates.firstName = trimmed;
    }

    if (typeof lastName === 'string') {
      const trimmed = lastName.trim();
      if (!trimmed) {
        return NextResponse.json({ error: 'Last name cannot be empty.' }, { status: 400 });
      }
      updates.lastName = trimmed;
    }

    if (typeof phone === 'string') updates.phone = phone.trim() || null;
    if (typeof address === 'string') updates.address = address.trim() || null;

    if (photo instanceof File && photo.size > 0) {
      if (!ALLOWED_TYPES.includes(photo.type)) {
        return NextResponse.json(
          { error: 'Please upload a JPG, PNG, WEBP, or GIF image.' },
          { status: 400 }
        );
      }
      if (photo.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: 'Photo must be smaller than 3MB.' }, { status: 400 });
      }

      const memberDir = path.join(UPLOAD_ROOT, member.id);
      fs.mkdirSync(memberDir, { recursive: true });

      // Clear any previously uploaded avatars for this member first.
      for (const existing of fs.readdirSync(memberDir)) {
        fs.unlinkSync(path.join(memberDir, existing));
      }

      const ext = path.extname(photo.name) || '.jpg';
      const fileName = `avatar-${Date.now()}${ext}`;
      const buffer = Buffer.from(await photo.arrayBuffer());
      fs.writeFileSync(path.join(memberDir, fileName), buffer);

      updates.avatar = `/uploads/avatars/${member.id}/${fileName}`;
    } else if (removePhoto === 'true') {
      const memberDir = path.join(UPLOAD_ROOT, member.id);
      if (fs.existsSync(memberDir)) {
        for (const existing of fs.readdirSync(memberDir)) {
          fs.unlinkSync(path.join(memberDir, existing));
        }
      }
      updates.avatar = null;
    }

    const updated = updateSignupProfile(member.id, updates);
    if (!updated) {
      return NextResponse.json({ error: 'Member not found.' }, { status: 404 });
    }

    return NextResponse.json({ member: updated });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// GET: fetch the full, latest profile for the signed-in member.
export async function GET() {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const full = getSignupById(member.id);
  if (!full) {
    return NextResponse.json({ error: 'Member not found' }, { status: 404 });
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...publicRecord } = full;
  return NextResponse.json({ member: publicRecord });
}
