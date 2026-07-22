'use client';

/* eslint-disable @typescript-eslint/no-unused-vars */
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
interface Donation {
  id: string;
  donorName: string;
  amount: number;
  purpose: string | null;
  contact: string | null;
  donated_at: string;
  created_at: string;
}

export default function DonationsPanel() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const [donorName, setDonorName] = useState('');
  const [amount, setAmount] = useState('');
  const [purpose, setPurpose] = useState('');
  const [contact, setContact] = useState('');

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
  }, [fetchDonations]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();

    if (!donorName.trim() || !amount.trim()) {
      toast.error('Donor name and amount are required');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          donorName: donorName.trim(),
          amount: Number(amount),
          purpose: purpose.trim() || null,
          contact: contact.trim() || null,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Failed to record donation');
        return;
      }

      toast.success('Donation recorded');
      setDonorName('');
      setAmount('');
      setPurpose('');
      setContact('');
      fetchDonations();
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  }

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
  
 <div className="flex items-center mb-5 mt-10 justify-center gap-3">
  <form
    onSubmit={handleAdd}
    className=" bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6 sm:p-8 w-full max-w-lg mx-auto lg:mx-0 lg:sticky lg:top-[100px]"
  >
    {/* Header */}
    <div className="flex items-center gap-3 mb-6">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12 21s-7.5-4.7-10-9.1C.4 8.4 2 4.5 5.6 4a5 5 0 0 1 6.4 2.5A5 5 0 0 1 18.4 4c3.6.5 5.2 4.4 3.6 7.9C19.5 16.3 12 21 12 21Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <div>
        <p className="text-sm font-semibold text-gray-800 dark:text-white/90 leading-none mb-1">
          Record a Donation
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 leading-none">
          Log a contribution to the fund
        </p>
      </div>
    </div>

    <div className="grid gap-5">
      {/* Donor name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Donor name <span className="text-primary-500">*</span>
        </label>
        <input
          type="text"
          required
          value={donorName}
          onChange={(e) => setDonorName(e.target.value)}
          placeholder="Who donated?"
          disabled={saving}
          className="h-12 w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20 disabled:bg-gray-50 dark:disabled:bg-white/5 disabled:cursor-not-allowed transition"
        />
      </div>

      {/* Amount */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Amount <span className="text-primary-500">*</span>
          </label>
          {amount && (
            <span className="text-xs text-gray-400 dark:text-gray-500 tabular-nums">
              ₹{Number(amount).toLocaleString('en-IN')}
            </span>
          )}
        </div>
        <div className="relative mb-2.5">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400 pointer-events-none">
            ₹
          </span>
          <input
            type="number"
            min="0"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            disabled={saving}
            className="h-12 w-full rounded-xl border border-gray-300 dark:border-gray-700 pl-8 pr-4 text-sm font-medium tabular-nums text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 placeholder:font-normal focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20 disabled:bg-gray-50 dark:disabled:bg-white/5 disabled:cursor-not-allowed transition"
          />
        </div>
        {/* Quick-pick chips — donations cluster around round numbers */}
        <div className="flex flex-wrap gap-2">
          {['100', '500', '1000', '2000'].map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={saving}
              onClick={() => setAmount(preset)}
              className={`h-8 px-3.5 rounded-full text-xs font-medium border transition disabled:cursor-not-allowed disabled:opacity-60 ${
                amount === preset
                  ? 'bg-primary-500 border-primary-500 text-white'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary-300 hover:text-primary-600'
              }`}
            >
              ₹{preset}
            </button>
          ))}
        </div>
      </div>

      {/* Purpose */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Purpose <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input
          type="text"
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          placeholder="e.g. Food drive, education fund"
          disabled={saving}
          className="h-12 w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20 disabled:bg-gray-50 dark:disabled:bg-white/5 disabled:cursor-not-allowed transition mb-2.5"
        />
        <div className="flex flex-wrap gap-2">
          {['Food drive', 'Education fund', 'Medical aid', 'General fund'].map((tag) => (
            <button
              key={tag}
              type="button"
              disabled={saving}
              onClick={() => setPurpose(tag)}
              className={`h-8 px-3.5 rounded-full text-xs font-medium border transition disabled:cursor-not-allowed disabled:opacity-60 ${
                purpose === tag
                  ? 'bg-primary-500 border-primary-500 text-white'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary-300 hover:text-primary-600'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Contact */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Contact <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input
          type="text"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="Phone or email"
          disabled={saving}
          className="h-12 w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20 disabled:bg-gray-50 dark:disabled:bg-white/5 disabled:cursor-not-allowed transition"
        />
      </div>

      {/* Divider + submit */}
      <div className="pt-1 border-t border-gray-100 dark:border-gray-800" />

      <button
        type="submit"
        disabled={saving}
        className="bg-primary-500 hover:bg-primary-600 active:bg-primary-700 transition py-3.5 px-6 w-full font-medium text-white text-sm rounded-full disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm shadow-primary-500/20"
      >
        {saving ? (
          <>
            <span className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            Saving...
          </>
        ) : (
          'Add Donation'
        )}
      </button>
    </div>
  </form>
</div>
  );
}
