'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { TrashIcon, DownloadIcon } from '@/icons/icons';

interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string | null;
  notes: string | null;
  spent_at: string;
  created_at: string;
}

export default function ExpensesPanel() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [notes, setNotes] = useState('');

  const fetchExpenses = useCallback(async () => {
    try {
      const res = await fetch('/api/expenses');
      const data = await res.json();
      setExpenses(data.expenses ?? []);
      setTotal(data.total ?? 0);
    } catch {
      toast.error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();

    if (!title.trim() || !amount.trim()) {
      toast.error('Title and amount are required');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          amount: Number(amount),
          category: category.trim() || null,
          notes: notes.trim() || null,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Failed to record expense');
        return;
      }

      toast.success('Expense recorded');
      setTitle('');
      setAmount('');
      setCategory('');
      setNotes('');
      fetchExpenses();
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this expense record? This cannot be undone.')) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Failed to delete expense');
        return;
      }

      toast.success('Expense deleted');
      fetchExpenses();
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setDeletingId(null);
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const res = await fetch('/api/expenses/export');
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || 'Failed to export expenses');
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `expenses-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Expenses exported');
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Record expense form */}
      <div className="lg:col-span-2">
        <form
          onSubmit={handleAdd}
          className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-5 sm:p-6 lg:sticky lg:top-[100px]"
        >
          <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
            Record an Expense
          </p>

          <div className="grid gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What was the expense for?"
                disabled={saving}
                className="h-12 w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Amount
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="How much was spent?"
                disabled={saving}
                className="h-12 w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Category (optional)
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Food, Rent, Medical, Salaries"
                disabled={saving}
                className="h-12 w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Notes (optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any additional details"
                rows={3}
                disabled={saving}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-3 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="bg-primary-500 hover:bg-primary-600 transition py-3 px-6 w-full font-medium text-white text-sm rounded-full disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>

      {/* Expenses list */}
      <div className="lg:col-span-3">
        <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-5 sm:p-6 mb-6">
          <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
            Total Expenses
          </p>
          <p className="text-3xl font-bold text-dark dark:text-white">
            {total.toLocaleString(undefined, { style: 'currency', currency: 'INR' })}
          </p>
        </div>

        <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Expense History
            </p>
            <button
              onClick={handleExport}
              disabled={exporting || expenses.length === 0}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-primary-500 hover:bg-primary-600 transition text-sm font-medium text-white disabled:opacity-50 shrink-0"
            >
              <DownloadIcon className="w-4 h-4" />
              {exporting ? 'Exporting...' : 'Export to Excel'}
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading expenses...</div>
          ) : expenses.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-4xl mb-2">🧾</div>
              <p className="text-sm">No expenses recorded yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left border-b border-gray-100 dark:border-gray-800 text-gray-500 dark:text-gray-400">
                    <th className="py-2.5 pr-4 font-medium">Title</th>
                    <th className="py-2.5 pr-4 font-medium">Amount</th>
                    <th className="py-2.5 pr-4 font-medium">Category</th>
                    <th className="py-2.5 pr-4 font-medium">Date</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((ex) => (
                    <tr
                      key={ex.id}
                      className="border-b border-gray-50 dark:border-gray-800/60 text-dark dark:text-white/90"
                    >
                      <td className="py-2.5 pr-4">{ex.title}</td>
                      <td className="py-2.5 pr-4 font-medium">
                        {ex.amount.toLocaleString(undefined, {
                          style: 'currency',
                          currency: 'INR',
                        })}
                      </td>
                      <td className="py-2.5 pr-4 text-gray-500 dark:text-gray-400">
                        {ex.category || '—'}
                      </td>
                      <td className="py-2.5 pr-4 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        {new Date(ex.spent_at).toLocaleDateString()}
                      </td>
                      <td className="py-2.5 pr-4 text-right">
                        <button
                          onClick={() => handleDelete(ex.id)}
                          disabled={deletingId === ex.id}
                          title="Delete expense"
                          aria-label="Delete expense"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition disabled:opacity-50"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
