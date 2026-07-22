'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { getCategoryMeta } from '@/lib/ngo/categories';
import type { PublicNgoRecord, NgoStatus } from '@/lib/ngo/ngo-db';

const STATUS_FILTERS: { id: NgoStatus | 'all'; label: string }[] = [
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'all', label: 'All' },
];

export default function NgoRegistrationsPanel() {
  const [ngos, setNgos] = useState<PublicNgoRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<NgoStatus | 'all'>('pending');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<PublicNgoRecord | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const fetchNgos = useCallback(async (status: NgoStatus | 'all') => {
    setLoading(true);
    try {
      const qs = status === 'all' ? '' : `?status=${status}`;
      const res = await fetch(`/api/ngo/register${qs}`);
      const data = await res.json();
      setNgos(data.ngos ?? []);
    } catch {
      toast.error('Failed to load NGO registrations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNgos(filter);
  }, [filter, fetchNgos]);

  async function handleDecision(id: string, status: 'approved' | 'rejected', reviewNote?: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/ngo/register/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, reviewNote }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to update registration');
        return;
      }
      toast.success(status === 'approved' ? 'NGO approved! Their dashboard is now live.' : 'NGO registration rejected');
      fetchNgos(filter);
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setBusyId(null);
    }
  }

  function openRejectModal(ngo: PublicNgoRecord) {
    setRejectReason('');
    setRejectTarget(ngo);
  }

  async function confirmReject() {
    if (!rejectTarget) return;
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }
    await handleDecision(rejectTarget.id, 'rejected', rejectReason.trim());
    setRejectTarget(null);
    setRejectReason('');
  }

  async function handleDelete(ngo: PublicNgoRecord) {
    if (!confirm(`Permanently delete "${ngo.ngoName}"'s registration? This cannot be undone.`)) return;

    setDeletingId(ngo.id);
    try {
      const res = await fetch(`/api/ngo/register/${ngo.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to delete registration');
        return;
      }
      toast.success('Registration deleted');
      fetchNgos(filter);
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setDeletingId(null);
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const qs = filter === 'all' ? '' : `?status=${filter}`;
      const res = await fetch(`/api/ngo/register/export${qs}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || 'Failed to export registrations');
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const suffix = filter === 'all' ? '' : `-${filter}`;
      a.download = `ngo-registrations${suffix}-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Registrations exported');
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          NGO Registrations ({ngos.length})
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`text-xs font-medium px-3 py-1.5 rounded-full transition ${
                filter === f.id
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {f.label}
            </button>
          ))}
          <button
            onClick={handleExport}
            disabled={exporting}
            className="text-xs font-medium px-3 py-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition disabled:opacity-50"
          >
            {exporting ? 'Exporting…' : '⬇ Download (.xlsx)'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading registrations...</div>
      ) : ngos.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <div className="text-4xl mb-2">📭</div>
          <p className="text-sm">No {filter !== 'all' ? filter : ''} NGO registrations.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {ngos.map((ngo) => {
            const category = getCategoryMeta(ngo.category);
            return (
              <div key={ngo.id} className="border border-gray-100 dark:border-gray-800 rounded-xl p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-500/10 flex items-center justify-center text-lg shrink-0">
                      {category.icon}
                    </span>
                    <div>
                      <h3 className="font-semibold text-dark dark:text-white text-sm">{ngo.ngoName}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {category.label} · Reg. No. {ngo.registrationNumber}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {ngo.contactPerson} · {ngo.email} · {ngo.phone}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 self-start ${
                      ngo.status === 'approved'
                        ? 'bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400'
                        : ngo.status === 'rejected'
                        ? 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400'
                        : 'bg-yellow-50 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400'
                    }`}
                  >
                    {ngo.status.toUpperCase()}
                  </span>
                </div>

                {ngo.description && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 line-clamp-2">{ngo.description}</p>
                )}

                <div className="flex flex-wrap gap-2 mt-3">
                  {ngo.documents.map((doc) => (
                    <Link
                      key={doc.key}
                      href={doc.url}
                      target="_blank"
                      className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                    >
                      📎 {doc.label}
                    </Link>
                  ))}
                </div>

                {ngo.status === 'rejected' && ngo.reviewNote && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-3">
                    <span className="font-semibold">Reason given to applicant:</span> {ngo.reviewNote}
                  </p>
                )}

                <div className="flex flex-wrap gap-2 mt-4">
                  {ngo.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleDecision(ngo.id, 'approved')}
                        disabled={busyId === ngo.id}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center px-4 py-2 rounded-full bg-primary-500 hover:bg-primary-600 transition text-xs font-semibold text-white disabled:opacity-50"
                      >
                        ✅ Approve &amp; Create Dashboard
                      </button>
                      <button
                        onClick={() => openRejectModal(ngo)}
                        disabled={busyId === ngo.id}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center px-4 py-2 rounded-full border border-gray-200 dark:border-gray-700 hover:border-red-300 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 transition text-xs font-semibold text-gray-600 dark:text-gray-300 disabled:opacity-50"
                      >
                        ✕ Reject
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => handleDelete(ngo)}
                    disabled={deletingId === ngo.id}
                    className="inline-flex items-center justify-center px-4 py-2 rounded-full border border-gray-200 dark:border-gray-700 hover:border-red-400 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-500/10 transition text-xs font-semibold text-gray-500 dark:text-gray-400 disabled:opacity-50"
                  >
                    {deletingId === ngo.id ? 'Deleting…' : '🗑 Delete'}
                  </button>
                </div>

                {ngo.status === 'approved' && ngo.slug && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                    Public page:{' '}
                    <Link href={`/ngo/${ngo.slug}`} target="_blank" className="font-mono text-primary-600 dark:text-primary-400 hover:underline">
                      /ngo/{ngo.slug}
                    </Link>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setRejectTarget(null)}
        >
          <div
            className="bg-white dark:bg-dark-secondary rounded-2xl shadow-lg w-full max-w-md p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-semibold text-dark dark:text-white text-sm mb-1">
              Reject &quot;{rejectTarget.ngoName}&quot;
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
              This reason will be shown to the applicant on their account so they know why the
              registration was rejected.
            </p>
            <textarea
              autoFocus
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Registration certificate is illegible, please re-upload a clearer copy."
              rows={4}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent px-3 py-2 text-sm text-dark dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-400"
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setRejectTarget(null)}
                className="px-4 py-2 rounded-full text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmReject}
                disabled={busyId === rejectTarget.id}
                className="px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 transition text-xs font-semibold text-white disabled:opacity-50"
              >
                {busyId === rejectTarget.id ? 'Rejecting…' : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
