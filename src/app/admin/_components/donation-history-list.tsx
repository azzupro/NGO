'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { TrashIcon, DownloadIcon } from '@/icons/icons';

interface Donation {
  id: string;
  donorName: string;
  amount: number;
  purpose: string | null;
  contact: string | null;
  donated_at: string;
  created_at: string;
}

interface DonationHistoryListProps {
  /** Bumping this number forces a re-fetch (e.g. after a new donation is recorded elsewhere). */
  refreshKey?: number;
}

export default function DonationHistoryList({ refreshKey = 0 }: DonationHistoryListProps) {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const fetchDonations = useCallback(async () => {
    try {
      const res = await fetch('/api/donations');
      const data = await res.json();
      setDonations(data.donations ?? []);
      setTotal(data.total ?? 0);
    } catch {
      toast.error('Failed to load donations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDonations();
  }, [fetchDonations, refreshKey]);

  async function handleDelete(id: string) {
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

  async function handleExport() {
    setExporting(true);
    try {
      const res = await fetch('/api/donations/export');
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || 'Failed to export donations');
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `donations-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Donations exported');
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-5 sm:p-6 lg:sticky lg:top-[73px]">
      <div className="flex items-center justify-between mb-1">
        <p className="text-[11px] font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">
          Cash Donation History
        </p>
        <button
          onClick={handleExport}
          disabled={exporting || donations.length === 0}
          className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-gray-400 border border-slate-200 dark:border-gray-700 rounded-lg px-2.5 py-1 hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-400 transition-all cursor-pointer disabled:opacity-50"
        >
          <DownloadIcon className="w-3.5 h-3.5" />
          {exporting ? 'Exporting...' : 'Export'}
        </button>
      </div>

      <p className="text-lg font-bold text-dark dark:text-white mb-4">
        Total donated:{' '}
        <span className="text-primary-600 dark:text-primary-400">
          {total.toLocaleString(undefined, { style: 'currency', currency: 'INR' })}
        </span>
      </p>

      {loading ? (
        <div className="flex flex-col gap-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
          ))}
        </div>
      ) : donations.length === 0 ? (
        <div className="text-center py-10 text-slate-400">
          <div className="text-4xl mb-2">💝</div>
          <p className="text-sm">No donations recorded yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2 max-h-[420px] overflow-y-auto pr-1">
          {donations.map((d, i) => (
            <div
              key={d.id}
              className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 dark:border-gray-800/60 bg-slate-50 dark:bg-white/[0.02] hover:bg-white dark:hover:bg-white/5 hover:border-primary-100 dark:hover:border-primary-500/30 hover:translate-x-0.5 transition-all duration-150 animate-fade-up"
              style={{ animationDelay: `${i * 30}ms` }}
            >
              <div className="w-9 h-9 rounded-lg flex items-center justify-center text-base flex-shrink-0 bg-primary-50 dark:bg-primary-500/15">
                💝
              </div>
              <div className="flex-1 overflow-hidden min-w-0">
                <p className="text-sm font-medium text-slate-800 dark:text-white/90 truncate">
                  {d.donorName}
                </p>
                <p className="text-[11px] text-slate-400 dark:text-gray-500 truncate">
                  {d.purpose || 'General donation'}
                </p>
                <p className="text-[11px] text-slate-400 dark:text-gray-500 mt-0.5">
                  {new Date(d.donated_at).toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              <div className="text-right flex-shrink-0 flex flex-col items-end gap-1.5">
                <p className="text-sm font-semibold text-slate-800 dark:text-white/90">
                  {d.amount.toLocaleString(undefined, { style: 'currency', currency: 'INR' })}
                </p>
                <button
                  onClick={() => handleDelete(d.id)}
                  disabled={deletingId === d.id}
                  title="Delete donation"
                  aria-label="Delete donation"
                  className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition disabled:opacity-50"
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
