import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { isAdminAuthenticated } from '@/lib/admin/auth';
import {
  getAllNgos,
  getNgoByEmail,
  hashPassword,
  insertNgo,
  type NgoDocument,
  type NgoStatus,
} from '@/lib/ngo/ngo-db';
import { NGO_CATEGORIES, REQUIRED_DOCUMENTS, OPTIONAL_DOCUMENTS } from '@/lib/ngo/categories';
import { checkBusinessAccountEligibility } from '@/lib/ngo/business-account-eligibility';
import { sanitizeText, sanitizeEmail, sanitizePhone, sanitizeUrl, sanitizeMultilineText } from '@/lib/security/sanitize';
import { getClientIp } from '@/lib/security/request-ip';
import { assertNotRateLimited, recordFailedAttempt, RateLimitedError } from '@/lib/security/rate-limit';

export const runtime = 'nodejs';

const UPLOAD_ROOT = path.join(process.cwd(), 'public', 'uploads', 'ngo-documents');
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB per document
const ALLOWED_EXTENSIONS = new Set(['.pdf', '.png', '.jpg', '.jpeg', '.webp']);

/** Keeps a safe, whitelisted extension only — prevents path traversal / arbitrary extensions from an uploaded filename. */
function safeExtension(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  return ALLOWED_EXTENSIONS.has(ext) ? ext : '.bin';
}

export async function GET(req: NextRequest) {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const status = req.nextUrl.searchParams.get('status') as NgoStatus | null;
    const ngos = getAllNgos(status || undefined);
    return NextResponse.json({ ngos });
  } catch {
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  try {
    const form = await req.formData();

    const ownerEmail = sanitizeEmail(form.get('ownerEmail'));
    const ngoName = sanitizeText(form.get('ngoName'), { maxLength: 150 });
    const category = sanitizeText(form.get('category'), { maxLength: 50 });
    const registrationNumber = sanitizeText(form.get('registrationNumber'), { maxLength: 100 });
    const yearEstablished = sanitizeText(form.get('yearEstablished'), { maxLength: 4 });
    const contactPerson = sanitizeText(form.get('contactPerson'), { maxLength: 150 });
    const email = sanitizeEmail(form.get('email'));
    const phone = sanitizePhone(form.get('phone'));
    const address = sanitizeText(form.get('address'), { maxLength: 300 });
    const city = sanitizeText(form.get('city'), { maxLength: 100 });
    const state = sanitizeText(form.get('state'), { maxLength: 100 });
    const websiteRaw = form.get('website');
    const website = websiteRaw ? sanitizeUrl(websiteRaw) : null;
    const description = sanitizeMultilineText(form.get('description'), 2000);
    const password = String(form.get('password') || '');

    if (!ownerEmail || !ownerEmail.includes('@')) {
      return NextResponse.json({ error: 'A valid account owner email is required.' }, { status: 400 });
    }

    if (!ngoName || !category || !registrationNumber || !contactPerson || !email || !phone || !address || !password) {
      return NextResponse.json({ error: 'Please fill in all required fields.' }, { status: 400 });
    }

    if (!email.includes('@')) {
      return NextResponse.json({ error: 'A valid contact email is required.' }, { status: 400 });
    }

    assertNotRateLimited({ scope: 'ngo-register', ip, identifier: email, maxPerIdentifier: 5, maxPerIp: 20 });

    // Subscription gate: first business account per owner is free, every
    // account after that requires an active subscription.
    const eligibility = checkBusinessAccountEligibility(ownerEmail);
    if (!eligibility.canCreateAccount) {
      return NextResponse.json(
        {
          error:
            'You already have a free business account. Please subscribe to add another business account.',
          eligibility,
        },
        { status: 402 }
      );
    }

    if (!NGO_CATEGORIES.some((c) => c.id === category)) {
      return NextResponse.json({ error: 'Invalid category selected.' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
    }

    if (getNgoByEmail(email)) {
      recordFailedAttempt({ scope: 'ngo-register', ip, identifier: email, maxPerIdentifier: 5, maxPerIp: 20 });
      return NextResponse.json({ error: 'An NGO is already registered with this email.' }, { status: 409 });
    }

    for (const doc of REQUIRED_DOCUMENTS) {
      const file = form.get(doc.key);
      if (!(file instanceof File) || file.size === 0) {
        return NextResponse.json({ error: `Please upload: ${doc.label}` }, { status: 400 });
      }
    }

    const id = uuidv4();
    const ngoDir = path.join(UPLOAD_ROOT, id);
    fs.mkdirSync(ngoDir, { recursive: true });

    const documents: NgoDocument[] = [];
    for (const doc of [...REQUIRED_DOCUMENTS, ...OPTIONAL_DOCUMENTS]) {
      const file = form.get(doc.key);
      if (!(file instanceof File) || file.size === 0) continue;

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: `${doc.label} must be smaller than 5MB.` }, { status: 400 });
      }

      const ext = safeExtension(file.name);
      const safeName = `${doc.key}${ext}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      fs.writeFileSync(path.join(ngoDir, safeName), buffer);

      documents.push({
        key: doc.key,
        label: doc.label,
        originalName: sanitizeText(file.name, { maxLength: 200 }),
        url: `/uploads/ngo-documents/${id}/${safeName}`,
      });
    }

    const now = new Date().toISOString();
    const ngo = insertNgo({
      id,
      ownerEmail,
      slug: null,
      ngoName,
      category: category as (typeof NGO_CATEGORIES)[number]['id'],
      registrationNumber,
      yearEstablished: yearEstablished || null,
      contactPerson,
      email,
      phone,
      address,
      city,
      state,
      website: website || null,
      description,
      documents,
      passwordHash: hashPassword(password),
      status: 'pending',
      reviewNote: null,
      created_at: now,
      reviewed_at: null,
    });

    return NextResponse.json({ ngo }, { status: 201 });
  } catch (e) {
    if (e instanceof RateLimitedError) {
      return NextResponse.json(
        { error: 'Too many attempts. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(e.retryAfterSeconds) } }
      );
    }
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
