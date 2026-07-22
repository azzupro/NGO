'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { TrashIcon, DownloadIcon, AttachmentIcon } from '@/icons/icons';

interface Worker {
  id: string;
  name: string;
  position: string;
  salary: number;
  photo: string | null;
  contact: string | null;
  joined_at: string;
  created_at: string;
}

export default function WorkersPanel() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [salary, setSalary] = useState('');
  const [contact, setContact] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const fetchWorkers = useCallback(async () => {
    try {
      const res = await fetch('/api/workers');
      const data = await res.json();
      setWorkers(data.workers ?? []);
    } catch {
      toast.error('Failed to load workers');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkers();
  }, [fetchWorkers]);

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error('Photo must be smaller than 4MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim() || !position.trim() || !salary.trim()) {
      toast.error('Name, position and salary are required');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/workers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          position: position.trim(),
          salary: Number(salary),
          contact: contact.trim() || null,
          photo: photoPreview,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Failed to add worker');
        return;
      }

      toast.success('Worker added');
      setName('');
      setPosition('');
      setSalary('');
      setContact('');
      setPhotoPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      fetchWorkers();
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remove this worker? This cannot be undone.')) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/workers/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Failed to remove worker');
        return;
      }

      toast.success('Worker removed');
      fetchWorkers();
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setDeletingId(null);
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const res = await fetch('/api/workers/export');
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || 'Failed to export workers');
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `workers-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Workers exported');
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Add worker form */}
      <div className="lg:col-span-2">
        <form
          onSubmit={handleAdd}
          className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-5 sm:p-6 lg:sticky lg:top-[100px]"
        >
          <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
            Add Worker
          </p>

          <div className="grid gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Worker's full name"
                disabled={saving}
                className="h-12 w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Position
              </label>
              <input
                type="text"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="e.g. Caretaker, Cook, Teacher"
                disabled={saving}
                className="h-12 w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Salary
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                placeholder="Monthly salary"
                disabled={saving}
                className="h-12 w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Contact (optional)
              </label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Phone or email"
                disabled={saving}
                className="h-12 w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Photo (optional)
              </label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl py-3 text-sm text-gray-500 dark:text-gray-400 hover:border-primary-400 hover:text-primary-500 transition"
              >
                <AttachmentIcon className="w-4 h-4" />
                {photoPreview ? 'Change photo' : 'Choose photo'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />

              {photoPreview && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="mt-3 w-24 h-24 object-cover rounded-full border border-gray-100 dark:border-gray-800 mx-auto"
                />
              )}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="bg-primary-500 hover:bg-primary-600 transition py-3 px-6 w-full font-medium text-white text-sm rounded-full disabled:opacity-60"
            >
              {saving ? 'Adding...' : 'Add Worker'}
            </button>
          </div>
        </form>
      </div>

      {/* Workers list */}
      <div className="lg:col-span-3">
        <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              NGO Workers ({workers.length})
            </p>
            <button
              onClick={handleExport}
              disabled={exporting || workers.length === 0}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-primary-500 hover:bg-primary-600 transition text-sm font-medium text-white disabled:opacity-50 shrink-0"
            >
              <DownloadIcon className="w-4 h-4" />
              {exporting ? 'Exporting...' : 'Export to Excel'}
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading workers...</div>
          ) : workers.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-4xl mb-2">🧑‍💼</div>
              <p className="text-sm select-none">No workers added yet.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {workers.map((w) => (
                <div
                  key={w.id}
                  className="border border-gray-100 dark:border-gray-800 rounded-xl p-4 flex items-start gap-3"
                >
                  {w.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={w.photo}
                      alt={w.name}
                      className="w-14 h-14 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 text-xl shrink-0">
                      🧑
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-dark dark:text-white text-sm line-clamp-1">
                      {w.name}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {w.position}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      Salary:{' '}
                      <span className="font-medium text-dark dark:text-white">
                        {w.salary.toLocaleString(undefined, {
                          style: 'currency',
                          currency: 'INR',
                        })}
                      </span>
                    </p>
                    <p className="text-[11px] text-gray-400 mt-1 truncate">ID: {w.id}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(w.id)}
                    disabled={deletingId === w.id}
                    title="Remove worker"
                    aria-label="Remove worker"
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
