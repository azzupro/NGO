import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getAllExpenses, getTotalExpenses, insertExpense } from '@/lib/admin/expenses-db';
import { isAdminAuthenticated } from '@/lib/admin/auth';

export async function GET() {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const expenses = getAllExpenses();
    const total = getTotalExpenses();
    return NextResponse.json({ expenses, total });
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
    const { title, amount, category, notes, spentAt } = body;

    if (!title || !String(title).trim()) {
      return NextResponse.json({ error: 'Expense title is required' }, { status: 400 });
    }
    const amountNum = Number(amount);
    if (!amount || isNaN(amountNum) || amountNum <= 0) {
      return NextResponse.json({ error: 'A valid expense amount is required' }, { status: 400 });
    }

    const now = new Date().toISOString();
    const expense = insertExpense({
      id: uuidv4(),
      title: String(title).trim(),
      amount: amountNum,
      category: category ? String(category).trim() : null,
      notes: notes ? String(notes).trim() : null,
      spent_at: spentAt ? new Date(spentAt).toISOString() : now,
      created_at: now,
    });

    return NextResponse.json({ expense }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
