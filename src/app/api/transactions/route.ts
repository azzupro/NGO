import { NextRequest, NextResponse } from 'next/server';
import { getAllTransactions, insertTransaction } from '@/app/payment-gateway/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const method = searchParams.get('method');
    const status = searchParams.get('status');

    let txns = getAllTransactions();
    if (method) txns = txns.filter((t) => t.method === method);
    if (status) txns = txns.filter((t) => t.status === status);

    return NextResponse.json({ transactions: txns });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { amount, description, method, payee } = body;

    // Validate
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }
    if (!['upi', 'card', 'bank'].includes(method)) {
      return NextResponse.json({ error: 'Invalid method' }, { status: 400 });
    }

    // Simulate processing: 85% success, 10% failed, 5% pending
    const rand = Math.random();
    const status =
      rand < 0.85 ? 'success' : rand < 0.95 ? 'failed' : 'pending';

    // Simulate network delay
    await new Promise((r) => setTimeout(r, 1500 + Math.random() * 500));

    const now = new Date().toISOString();
    const txn = insertTransaction({
      id: uuidv4(),
      amount: Number(amount),
      description: description || 'Payment',
      method,
      payee: payee || 'Unknown',
      status,
      created_at: now,
      updated_at: now,
    });

    return NextResponse.json({ transaction: txn }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
