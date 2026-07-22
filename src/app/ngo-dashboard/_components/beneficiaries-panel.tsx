'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { TrashIcon } from '@/icons/icons';

interface Beneficiary {
  id: string;
  name: string;
  age: number | null;
  gender: string | null;
  contact: string | null;
  status: string | null;
  notes: string | null;
}

const inputClass =
  'h-12 w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20';

export default function BeneficiariesPanel({ label }: { label: string }) {
  const [items, setItems] = useState<Beneficiary[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [contact, setContact] = useState('');
  const [status, setStatus] = useState('Active');
  const [notes, setNotes] = useState('');

  const fetchItems = useCallback(async () => {
    try {
      const res = await fetch('/api/ngo/beneficiaries');
      const data = await res.json();
      setItems(data.beneficiaries ?? []);
    } catch {
      toast.error(`Failed to load ${label.toLowerCase()}`);
    } finally {
      setLoading(false);
    }
  }, [label]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  function resetForm() {
    setName('');
    setAge('');
    setGender('');
    setContact('');
    setStatus('Active');
    setNotes('');
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return toast.error('Name is required');

    setSaving(true);
    try {
      const res = await fetch('/api/ngo/beneficiaries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          age: age.trim() || null,
          gender: gender.trim() || null,
          contact: contact.trim() || null,
          status,
          notes: notes.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to add record');
        return;
      }
      toast.success(`${label.slice(0, -1) || label} added`);
      resetForm();
      fetchItems();
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remove this record? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/ngo/beneficiaries/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to remove record');
        return;
      }
      toast.success('Removed');
      fetchItems();
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-2">
        <form
          onSubmit={handleAdd}
          className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-5 sm:p-6 lg:sticky lg:top-[100px]"
        >
          <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
            Add {label.replace(/s$/, '')}
          </p>

          <div className="grid gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} disabled={saving} className={inputClass} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Age</label>
                <input type="number" min="0" value={age} onChange={(e) => setAge(e.target.value)} disabled={saving} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Gender</label>
                <input value={gender} onChange={(e) => setGender(e.target.value)} disabled={saving} className={inputClass} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Contact</label>
              <input value={contact} onChange={(e) => setContact(e.target.value)} disabled={saving} className={inputClass} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} disabled={saving} className={inputClass}>
                <option>Active</option>
                <option>Graduated</option>
                <option>Discharged</option>
                <option>On hold</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Notes (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                disabled={saving}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-3 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20 resize-none"
              />
            </div>

            <button type="submit" disabled={saving} className="bg-primary-500 hover:bg-primary-600 transition py-3 px-6 w-full font-medium text-white text-sm rounded-full disabled:opacity-60">
              {saving ? 'Adding...' : `Add ${label.replace(/s$/, '')}`}
            </button>
          </div>
        </form>
      </div>

      <div className="lg:col-span-3">
        <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-5 sm:p-6">
          <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
            {label} ({items.length})
          </p>

          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading...</div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-4xl mb-2">🤝</div>
              <p className="text-sm">No records added yet.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {items.map((b) => (
                <div key={b.id} className="border border-gray-100 dark:border-gray-800 rounded-xl p-4 flex items-start gap-3">
                  <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 text-lg shrink-0">🙋</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-dark dark:text-white text-sm line-clamp-1">{b.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {b.age !== null ? `Age ${b.age}` : ''}
                      {b.gender ? ` · ${b.gender}` : ''}
                    </p>
                    {b.status && (
                      <span className="inline-block mt-1.5 text-[10px] px-2 py-0.5 rounded-full bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 font-medium">
                        {b.status}
                      </span>
                    )}
                    {b.contact && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">Contact: {b.contact}</p>}
                    {b.notes && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{b.notes}</p>}
                  </div>
                  <button
                    onClick={() => handleDelete(b.id)}
                    disabled={deletingId === b.id}
                    title="Remove"
                    aria-label="Remove"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition disabled:opacity-50 shrink-0"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
