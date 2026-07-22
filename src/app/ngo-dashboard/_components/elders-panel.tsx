'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { TrashIcon, AttachmentIcon } from '@/icons/icons';

interface Elder {
  id: string;
  name: string;
  age: number | null;
  gender: string | null;
  guardianContact: string | null;
  roomNo: string | null;
  healthCondition: string | null;
  admissionDate: string | null;
  photo: string | null;
  notes: string | null;
}

const inputClass =
  'h-12 w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20';

export default function EldersPanel() {
  const [elders, setElders] = useState<Elder[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [guardianContact, setGuardianContact] = useState('');
  const [roomNo, setRoomNo] = useState('');
  const [healthCondition, setHealthCondition] = useState('');
  const [notes, setNotes] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const fetchElders = useCallback(async () => {
    try {
      const res = await fetch('/api/ngo/elders');
      const data = await res.json();
      setElders(data.elders ?? []);
    } catch {
      toast.error('Failed to load residents');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchElders();
  }, [fetchElders]);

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

  function resetForm() {
    setName('');
    setAge('');
    setGender('');
    setGuardianContact('');
    setRoomNo('');
    setHealthCondition('');
    setNotes('');
    setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return toast.error('Name is required');

    setSaving(true);
    try {
      const res = await fetch('/api/ngo/elders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          age: age.trim() || null,
          gender: gender.trim() || null,
          guardianContact: guardianContact.trim() || null,
          roomNo: roomNo.trim() || null,
          healthCondition: healthCondition.trim() || null,
          photo: photoPreview,
          notes: notes.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to add resident');
        return;
      }
      toast.success('Resident added');
      resetForm();
      fetchElders();
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remove this resident? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/ngo/elders/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to remove resident');
        return;
      }
      toast.success('Resident removed');
      fetchElders();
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
            Add Resident
          </p>

          <div className="grid gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Resident's full name" disabled={saving} className={inputClass} />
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

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Room No.</label>
                <input value={roomNo} onChange={(e) => setRoomNo(e.target.value)} disabled={saving} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Guardian Contact</label>
                <input value={guardianContact} onChange={(e) => setGuardianContact(e.target.value)} disabled={saving} className={inputClass} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Health Condition</label>
              <input
                value={healthCondition}
                onChange={(e) => setHealthCondition(e.target.value)}
                placeholder="e.g. Diabetic, needs walking support"
                disabled={saving}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Other Details (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Medical notes, background, etc."
                disabled={saving}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-3 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Photo (optional)</label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl py-3 text-sm text-gray-500 dark:text-gray-400 hover:border-primary-400 hover:text-primary-500 transition"
              >
                <AttachmentIcon className="w-4 h-4" />
                {photoPreview ? 'Change photo' : 'Choose photo'}
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
              {photoPreview && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photoPreview} alt="Preview" className="mt-3 w-24 h-24 object-cover rounded-full border border-gray-100 dark:border-gray-800 mx-auto" />
              )}
            </div>

            <button type="submit" disabled={saving} className="bg-primary-500 hover:bg-primary-600 transition py-3 px-6 w-full font-medium text-white text-sm rounded-full disabled:opacity-60">
              {saving ? 'Adding...' : 'Add Resident'}
            </button>
          </div>
        </form>
      </div>

      <div className="lg:col-span-3">
        <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-5 sm:p-6">
          <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
            Residents ({elders.length})
          </p>

          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading residents...</div>
          ) : elders.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-4xl mb-2">🏡</div>
              <p className="text-sm">No residents added yet.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {elders.map((r) => (
                <div key={r.id} className="border border-gray-100 dark:border-gray-800 rounded-xl p-4 flex items-start gap-3">
                  {r.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.photo} alt={r.name} className="w-14 h-14 rounded-full object-cover shrink-0" />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 text-xl shrink-0">🧑</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-dark dark:text-white text-sm line-clamp-1">{r.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {r.age !== null ? `Age ${r.age}` : 'Age unknown'}
                      {r.gender ? ` · ${r.gender}` : ''}
                      {r.roomNo ? ` · Room ${r.roomNo}` : ''}
                    </p>
                    {r.healthCondition && (
                      <span className="inline-block mt-1.5 text-[10px] px-2 py-0.5 rounded-full bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 font-medium">
                        {r.healthCondition}
                      </span>
                    )}
                    {r.guardianContact && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">Guardian: {r.guardianContact}</p>}
                    {r.notes && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{r.notes}</p>}
                  </div>
                  <button
                    onClick={() => handleDelete(r.id)}
                    disabled={deletingId === r.id}
                    title="Remove resident"
                    aria-label="Remove resident"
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
