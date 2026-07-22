'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { TrashIcon, DownloadIcon } from '@/icons/icons';
import type { Transaction } from '@/app/payment-gateway/lib/utils';

interface Donation {
  id: string;
  donorName: string;
  amount: number;
  purpose: string | null;
  contact: string | null;
  donated_at: string;
  created_at: string;
}

interface CombinedRow {
  key: string;
  kind: 'payment' | 'donation';
  id: string;
  date: string;
  name: string;
  detail: string;
  method: string;
  amount: number;
  status: 'success' | 'failed' | 'pending';
}

interface Props {
  transactions: Transaction[];
  onRefresh: () => void;
  refreshing: boolean;
  /** Bumping this forces the donations half of the table to re-fetch. */
  refreshKey?: number;
}

type KindFilter = 'all' | 'payment' | 'donation';
type StatusFilter = 'all' | 'success' | 'failed' | 'pending';

const statusCls: Record<string, string> = {
  success: 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30',
  failed: 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/30',
  pending: 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/30',
};

const kindCls: Record<string, string> = {
  payment: 'bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/30',
  donation: 'bg-primary-50 text-primary-700 border border-primary-200 dark:bg-primary-500/10 dark:text-primary-400 dark:border-primary-500/30',
};

function fmtINR(v: number): string {
  return v.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
}

function fmtDate(d: string): string {
  return new Date(d).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function CombinedHistoryTable({
  transactions,
  onRefresh,
  refreshing,
  refreshKey = 0,
}: Props) {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [donationsLoading, setDonationsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [exportingAll, setExportingAll] = useState(false);
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const fetchDonations = useCallback(async () => {
    try {
      const res = await fetch('/api/donations');
      const data = await res.json();
      setDonations(data.donations ?? []);
    } catch {
      toast.error('Failed to load donations');
    } finally {
      setDonationsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDonations();
  }, [fetchDonations, refreshKey]);

  const rows: CombinedRow[] = useMemo(() => {
    const fromTxns: CombinedRow[] = transactions.map((t) => ({
      key: `payment-${t.id}`,
      kind: 'payment',
      id: t.id,
      date: t.created_at,
      name: t.payee || 'Unknown',
      detail: t.description || 'Payment',
      method: t.method?.toUpperCase() || '—',
      amount: t.amount,
      status: t.status,
    }));

    const fromDonations: CombinedRow[] = donations.map((d) => ({
      key: `donation-${d.id}`,
      kind: 'donation',
      id: d.id,
      date: d.donated_at,
      name: d.donorName,
      detail: d.purpose || 'General donation',
      method: 'CASH',
      amount: d.amount,
      status: 'success',
    }));

    return [...fromTxns, ...fromDonations].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [transactions, donations]);

  const filtered = rows.filter((r) => {
    if (kindFilter !== 'all' && r.kind !== kindFilter) return false;
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    return true;
  });

  const totalAmount = filtered.reduce((sum, r) => sum + r.amount, 0);
  const loading = donationsLoading;

  async function handleDeleteDonation(id: string) {
    if (!confirm('Delete this donation record? This cannot be undone.')) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/donations/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Failed to delete donation');
        return;
      }

      toast.success('Donation deleted');
      fetchDonations();
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setDeletingId(null);
    }
  }

  async function handleExportAll() {
    setExportingAll(true);
    try {
      const res = await fetch('/api/transactions/export-all');
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || 'Failed to export');
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `all-transactions-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Exported to Excel');
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setExportingAll(false);
    }
  }

  async function handleRefreshAll() {
    await Promise.all([onRefresh(), fetchDonations()]);
  }

  return (
    <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
        <div>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">
            Payment &amp; Donation History
          </p>
          <p className="text-lg font-bold text-dark dark:text-white mt-0.5">
            Total: <span className="text-primary-600 dark:text-primary-400">{fmtINR(totalAmount)}</span>
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleRefreshAll}
            className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-gray-400 border border-slate-200 dark:border-gray-700 rounded-lg px-2.5 py-1.5 hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-400 transition-all cursor-pointer"
          >
            <span className={refreshing || donationsLoading ? 'animate-spin-slow inline-block' : 'inline-block'}>↻</span>
            Refresh
          </button>
          <button
            onClick={handleExportAll}
            disabled={exportingAll || rows.length === 0}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary-500 hover:bg-primary-600 active:scale-[0.98] transition-all text-[11px] font-semibold text-white disabled:opacity-50 shrink-0"
          >
            <DownloadIcon className="w-3.5 h-3.5" />
            {exportingAll ? 'Exporting...' : 'Download All (Excel)'}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-1.5 mb-4">
        {(['all', 'payment', 'donation'] as KindFilter[]).map((f) => (
          <button
            key={f}
            onClick={() => setKindFilter(f)}
            className={`text-[10px] font-semibold px-2.5 py-1 rounded-full capitalize transition-all cursor-pointer ${
              kindFilter === f
                ? 'bg-primary-500 text-white'
                : 'bg-slate-100 dark:bg-gray-800 text-slate-500 dark:text-gray-400 hover:bg-slate-200 dark:hover:bg-gray-700'
            }`}
          >
            {f === 'all'
              ? `All (${rows.length})`
              : f === 'payment'
              ? `Payments (${rows.filter((r) => r.kind === 'payment').length})`
              : `Donations (${rows.filter((r) => r.kind === 'donation').length})`}
          </button>
        ))}
        <span className="w-px h-4 bg-slate-200 dark:bg-gray-700 mx-1 hidden sm:inline-block" />
        {(['all', 'success', 'failed', 'pending'] as StatusFilter[]).map((f) => (
          <button
            key={f}
            onClick={() => setStatusFilter(f)}
            className={`text-[10px] font-semibold px-2.5 py-1 rounded-full capitalize transition-all cursor-pointer ${
              statusFilter === f
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-gray-800 text-slate-500 dark:text-gray-400 hover:bg-slate-200 dark:hover:bg-gray-700'
            }`}
          >
            {f === 'all' ? 'Any status' : f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 rounded-lg bg-gray-100 dark:bg-gray-800 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            No records match this filter
          </p>
        </div>
      ) : (
        <>
          {/* Table view — scrolls horizontally on small screens instead of breaking layout */}
          <div className="overflow-x-auto -mx-1 px-1">
            <table className="w-full text-sm border-separate border-spacing-0 min-w-[720px]">
              <thead>
                <tr className="text-left text-gray-500 dark:text-gray-400">
                  <th className="py-2.5 pr-4 font-medium sticky top-0 bg-white dark:bg-dark-secondary border-b border-gray-100 dark:border-gray-800 whitespace-nowrap">
                    Type
                  </th>
                  <th className="py-2.5 pr-4 font-medium sticky top-0 bg-white dark:bg-dark-secondary border-b border-gray-100 dark:border-gray-800 whitespace-nowrap">
                    Date
                  </th>
                  <th className="py-2.5 pr-4 font-medium sticky top-0 bg-white dark:bg-dark-secondary border-b border-gray-100 dark:border-gray-800">
                    Name / Description
                  </th>
                  <th className="py-2.5 pr-4 font-medium sticky top-0 bg-white dark:bg-dark-secondary border-b border-gray-100 dark:border-gray-800 whitespace-nowrap">
                    Method
                  </th>
                  <th className="py-2.5 pr-4 font-medium text-right sticky top-0 bg-white dark:bg-dark-secondary border-b border-gray-100 dark:border-gray-800 whitespace-nowrap">
                    Amount
                  </th>
                  <th className="py-2.5 pr-4 font-medium sticky top-0 bg-white dark:bg-dark-secondary border-b border-gray-100 dark:border-gray-800 whitespace-nowrap">
                    Status
                  </th>
                  <th className="py-2.5 pr-4 font-medium text-right sticky top-0 bg-white dark:bg-dark-secondary border-b border-gray-100 dark:border-gray-800 whitespace-nowrap">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, i) => (
                  <tr
                    key={r.key}
                    className={`text-dark dark:text-white/90 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors ${
                      i % 2 === 1 ? 'bg-gray-50/50 dark:bg-white/[0.02]' : ''
                    }`}
                  >
                    <td className="py-3 pr-4 border-b border-gray-50 dark:border-gray-800/60 whitespace-nowrap">
                      <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${kindCls[r.kind]}`}>
                        {r.kind === 'payment' ? '💳 Payment' : '💝 Donation'}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-gray-500 dark:text-gray-400 whitespace-nowrap border-b border-gray-50 dark:border-gray-800/60">
                      {fmtDate(r.date)}
                    </td>
                    <td className="py-3 pr-4 border-b border-gray-50 dark:border-gray-800/60 max-w-[220px]">
                      <p className="font-medium truncate">{r.name}</p>
                      <p className="text-[11px] text-gray-400 dark:text-gray-500 truncate">{r.detail}</p>
                    </td>
                    <td className="py-3 pr-4 text-gray-500 dark:text-gray-400 whitespace-nowrap border-b border-gray-50 dark:border-gray-800/60">
                      {r.method}
                    </td>
                    <td className="py-3 pr-4 text-right font-semibold whitespace-nowrap border-b border-gray-50 dark:border-gray-800/60">
                      {fmtINR(r.amount)}
                    </td>
                    <td className="py-3 pr-4 border-b border-gray-50 dark:border-gray-800/60 whitespace-nowrap">
                      <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${statusCls[r.status]}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-right border-b border-gray-50 dark:border-gray-800/60 whitespace-nowrap">
                      {r.kind === 'donation' ? (
                        <button
                          onClick={() => handleDeleteDonation(r.id)}
                          disabled={deletingId === r.id}
                          title="Delete donation"
                          aria-label="Delete donation"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition disabled:opacity-50"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      ) : (
                        <span className="text-gray-300 dark:text-gray-700 text-xs">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-3 sm:hidden">
            Tip: swipe left/right to see more columns.
          </p>
        </>
      )}
    </div>
  );
}
