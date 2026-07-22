import { NextRequest, NextResponse } from 'next/server';
import { deleteSignup, getSignupById, updateSignupStatus } from '@/lib/admin/signups-db';
import { isAdminAuthenticated } from '@/lib/admin/auth';

// PATCH: approve or reject a member application — admin only.
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status, reviewNote } = body as {
      status: 'approved' | 'rejected' | 'pending';
      reviewNote?: string;
    };

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const existing = getSignupById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    const signup = updateSignupStatus(id, status, reviewNote?.trim() || null);
    return NextResponse.json({ signup });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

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
    const existing = getSignupById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Signup not found' }, { status: 404 });
    }

    deleteSignup(id);
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
