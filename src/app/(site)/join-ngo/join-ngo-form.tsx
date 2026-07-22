'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Input } from '@/components/ui/inputs';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/inputs/textarea';
import { PasswordInput } from '@/components/ui/inputs';
import { AttachmentIcon, CheckMarkIcon } from '@/icons/icons';
import { NGO_CATEGORIES, REQUIRED_DOCUMENTS, OPTIONAL_DOCUMENTS } from '@/lib/ngo/categories';
import BusinessAccountGate from '@/components/business-account/business-account-gate';

type DocKey = string;

type JoinNgoFormProps = {
  ownerEmail?: string;
  onSuccess?: () => void;
};

export default function JoinNgoForm({ ownerEmail: fixedOwnerEmail, onSuccess }: JoinNgoFormProps = {}) {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [ownerEmail, setOwnerEmail] = useState(fixedOwnerEmail || '');
  // When ownerEmail is fixed by an earlier step (create-account flow), that
  // step already confirmed eligibility before rendering this form.
  const [canCreateAccount, setCanCreateAccount] = useState(!!fixedOwnerEmail);

  const [category, setCategory] = useState<string>('animal-welfare');
  const [ngoName, setNgoName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [yearEstablished, setYearEstablished] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [files, setFiles] = useState<Record<DocKey, File | null>>({});

  function handleFileChange(key: DocKey, file: File | null) {
    if (file && file.size > 5 * 1024 * 1024) {
      toast.error('Each document must be smaller than 5MB');
      return;
    }
    setFiles((prev) => ({ ...prev, [key]: file }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!ownerEmail.trim() || !ownerEmail.includes('@')) {
      toast.error('Please enter your account email');
      return;
    }

    if (!ngoName.trim() || !registrationNumber.trim() || !contactPerson.trim() || !email.trim() || !phone.trim() || !address.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!canCreateAccount) {
      toast.error('Please subscribe to add another business account.');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    for (const doc of REQUIRED_DOCUMENTS) {
      if (!files[doc.key]) {
        toast.error(`Please upload: ${doc.label}`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const form = new FormData();
      form.set('ownerEmail', ownerEmail.trim());
      form.set('ngoName', ngoName.trim());
      form.set('category', category);
      form.set('registrationNumber', registrationNumber.trim());
      form.set('yearEstablished', yearEstablished.trim());
      form.set('contactPerson', contactPerson.trim());
      form.set('email', email.trim());
      form.set('phone', phone.trim());
      form.set('address', address.trim());
      form.set('city', city.trim());
      form.set('state', state.trim());
      form.set('website', website.trim());
      form.set('description', description.trim());
      form.set('password', password);

      for (const doc of [...REQUIRED_DOCUMENTS, ...OPTIONAL_DOCUMENTS]) {
        const file = files[doc.key];
        if (file) form.set(doc.key, file);
      }

      const res = await fetch('/api/ngo/register', { method: 'POST', body: form });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Failed to submit registration');
        return;
      }

      setSubmitted(true);
      toast.success('Your NGO registration has been submitted!');
      onSuccess?.();
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="text-center py-10">
        <div className="mx-auto mb-5 w-16 h-16 rounded-full bg-primary-50 dark:bg-primary-500/10 flex items-center justify-center text-3xl">
          🎉
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white mb-2">
          Application received!
        </h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md mx-auto mb-6">
          Our team will verify your organization&apos;s documents. Once approved, sign in with
          the email and password you set to access your NGO dashboard.
        </p>
        <Link
          href="/ngo-login"
          className="inline-flex items-center justify-center bg-primary-500 hover:bg-primary-600 transition py-3 px-8 font-medium text-white text-sm rounded-full"
        >
          Go to NGO Login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      {/* Account owner (only shown when not already set by an earlier step) */}
      {!fixedOwnerEmail && (
        <div>
          <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Your account
          </p>
          <div>
            <Label htmlFor="ownerEmail">Your email (used to manage all your business accounts) *</Label>
            <Input
              id="ownerEmail"
              type="email"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              placeholder="you@example.com"
              disabled={submitting}
            />
          </div>
          <div className="mt-3">
            <BusinessAccountGate ownerEmail={ownerEmail} onChange={setCanCreateAccount} />
          </div>
        </div>
      )}

      {/* Category selection */}
      <div>
        <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          1. What does your organization do?
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {NGO_CATEGORIES.map((c) => (
            <button
              type="button"
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={`relative text-left rounded-2xl border p-4 transition-all ${
                category === c.id
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/10 ring-2 ring-primary-300/40'
                  : 'border-gray-200 dark:border-gray-800 hover:border-primary-300'
              }`}
            >
              <span className="text-2xl block mb-1.5">{c.icon}</span>
              <span className="block text-sm font-semibold text-gray-800 dark:text-white/90 leading-tight">
                {c.label}
              </span>
              <span className="block text-[11px] text-gray-500 dark:text-gray-400 mt-1 leading-tight">
                {c.tagline}
              </span>
              {category === c.id && (
                <span className="absolute top-2.5 right-2.5 text-primary-500">
                  <CheckMarkIcon className="w-4 h-4" />
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Organization details */}
      <div>
        <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          2. Organization details
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="col-span-full">
            <Label htmlFor="ngoName">NGO / Organization Name *</Label>
            <Input
              id="ngoName"
              value={ngoName}
              onChange={(e) => setNgoName(e.target.value)}
              placeholder="e.g. Happy Paws Animal Shelter"
              disabled={submitting}
            />
          </div>
          <div>
            <Label htmlFor="registrationNumber">Registration Number *</Label>
            <Input
              id="registrationNumber"
              value={registrationNumber}
              onChange={(e) => setRegistrationNumber(e.target.value)}
              placeholder="Trust / Society / Section 8 no."
              disabled={submitting}
            />
          </div>
          <div>
            <Label htmlFor="yearEstablished">Year Established</Label>
            <Input
              id="yearEstablished"
              value={yearEstablished}
              onChange={(e) => setYearEstablished(e.target.value)}
              placeholder="e.g. 2015"
              disabled={submitting}
            />
          </div>
          <div>
            <Label htmlFor="contactPerson">Contact Person *</Label>
            <Input
              id="contactPerson"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              placeholder="Founder / Authorized person's name"
              disabled={submitting}
            />
          </div>
          <div>
            <Label htmlFor="phone">Phone Number *</Label>
            <Input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              disabled={submitting}
            />
          </div>
          <div>
            <Label htmlFor="email">Email Address *</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ngo@example.org"
              disabled={submitting}
            />
          </div>
          <div>
            <Label htmlFor="website">Website (optional)</Label>
            <Input
              id="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://"
              disabled={submitting}
            />
          </div>
          <div className="col-span-full">
            <Label htmlFor="address">Address *</Label>
            <Input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street address"
              disabled={submitting}
            />
          </div>
          <div>
            <Label htmlFor="city">City</Label>
            <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} disabled={submitting} />
          </div>
          <div>
            <Label htmlFor="state">State</Label>
            <Input id="state" value={state} onChange={(e) => setState(e.target.value)} disabled={submitting} />
          </div>
          <div className="col-span-full">
            <Label htmlFor="description">Tell us about your work</Label>
            <Textarea
              id="description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does your NGO do, and who does it help?"
              disabled={submitting}
            />
          </div>
        </div>
      </div>

      {/* Documents */}
      <div>
        <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          3. Upload verification documents
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[...REQUIRED_DOCUMENTS, ...OPTIONAL_DOCUMENTS].map((doc) => (
            <div key={doc.key}>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                {doc.label}
              </label>
              <label
                htmlFor={`file-${doc.key}`}
                className={`w-full flex items-center justify-center gap-2 border border-dashed rounded-xl py-3 text-sm cursor-pointer transition ${
                  files[doc.key]
                    ? 'border-primary-400 text-primary-600 dark:text-primary-400'
                    : 'border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary-400 hover:text-primary-500'
                }`}
              >
                <AttachmentIcon className="w-4 h-4" />
                <span className="truncate max-w-[220px]">
                  {files[doc.key]?.name || 'Choose file (PDF/JPG/PNG)'}
                </span>
              </label>
              <input
                id={`file-${doc.key}`}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
                onChange={(e) => handleFileChange(doc.key, e.target.files?.[0] || null)}
                disabled={submitting}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Dashboard login */}
      <div>
        <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          4. Set up your dashboard login
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <PasswordInput
            label="Password *"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            disabled={submitting}
          />
          <PasswordInput
            label="Confirm Password *"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
            disabled={submitting}
          />
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
          You&apos;ll use your email + this password to log in to your NGO dashboard once approved.
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting || !canCreateAccount}
        className="bg-primary-500 hover:bg-primary-600 transition py-3.5 px-8 w-full font-medium text-white text-sm rounded-full disabled:opacity-60"
      >
        {submitting
          ? 'Submitting application...'
          : !canCreateAccount
            ? 'Subscribe above to continue'
            : 'Submit NGO Registration'}
      </button>

      <p className="text-center text-sm text-gray-500 dark:text-gray-400">
        Already registered?{' '}
        <Link href="/ngo-login" className="text-primary-500 font-medium hover:underline">
          Log in to your NGO dashboard
        </Link>
      </p>
    </form>
  );
}
