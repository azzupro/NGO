import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { insertTransaction } from '@/app/payment-gateway/lib/db';
import { getPlanById } from '@/lib/ngo/subscription-plans';
import { createSubscription, getActiveSubscription } from '@/lib/ngo/subscription-db';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const ownerEmail = String(body.ownerEmail || '').trim().toLowerCase();
    const planId = String(body.planId || '');
    const method = String(body.method || 'upi');

    if (!ownerEmail || !ownerEmail.includes('@')) {
      return NextResponse.json({ error: 'A valid ownerEmail is required.' }, { status: 400 });
    }

    const plan = getPlanById(planId);
    if (!plan) {
      return NextResponse.json({ error: 'Invalid subscription plan selected.' }, { status: 400 });
    }

    if (!['upi', 'card', 'bank'].includes(method)) {
      return NextResponse.json({ error: 'Invalid payment method.' }, { status: 400 });
    }

    // Already covered? Don't charge twice.
    const existing = getActiveSubscription(ownerEmail);
    if (existing) {
      return NextResponse.json({ subscription: existing, alreadyActive: true });
    }

    // Reuse the payment-gateway's simulated processor so this shows up
    // alongside every other transaction in the admin panel.
    const now = new Date().toISOString();
    const txn = insertTransaction({
      id: uuidv4(),
      amount: plan.price,
      description: `Business account subscription - ${plan.label} plan`,
      method: method as 'upi' | 'card' | 'bank',
      payee: ownerEmail,
      status: Math.random() < 0.9 ? 'success' : 'failed',
      created_at: now,
      updated_at: now,
    });

    if (txn.status !== 'success') {
      return NextResponse.json(
        { error: 'Payment could not be completed. Please try again.', transaction: txn },
        { status: 402 }
      );
    }

    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);

    const subscription = createSubscription({
      id: uuidv4(),
      ownerEmail,
      planId: plan.id,
      amount: plan.price,
      status: 'active',
      txnId: txn.id,
      startedAt: startedAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      created_at: startedAt.toISOString(),
    });

    return NextResponse.json({ subscription, transaction: txn }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
