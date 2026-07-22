'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { toast } from 'sonner';
import { Input, PasswordInput } from '@/components/ui/inputs';
import { Label } from '@/components/ui/label';
import { CheckMarkIcon } from '@/icons/icons';
import JoinNgoForm from '../join-ngo/join-ngo-form';

type Step = 'identity' | 'type' | 'business' | 'business-done';

export default function CreateAccountFlow() {
  const [step, setStep] = useState<Step>('identity');

  const [fullName, setFullName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  function handleIdentitySubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!fullName.trim()) {
      toast.error('Please enter your full name');
      return;
    }
    if (!ownerEmail.trim() || !ownerEmail.includes('@')) {
      toast.error('Please enter a valid email address');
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

    setStep('type');
  }

  return (
    <div className="contact-wrapper border p-8 sm:p-10 relative z-30 bg-white border-gray-100 dark:bg-dark-primary dark:border-gray-800 rounded-2xl sm:rounded-3xl">
      {/* Step indicator */}
      <div className="flex items-center justify-center gap-1.5 mb-7">
        {(['identity', 'type', 'business'] as Step[]).map((s, i) => (
          <span
            key={s}
            className={`h-1.5 rounded-full transition-all ${
              step === s || (step === 'business-done' && s === 'business')
                ? 'w-6 bg-primary-500'
                : i < (['identity', 'type', 'business'] as Step[]).indexOf(step === 'business-done' ? 'business' : step)
                  ? 'w-1.5 bg-primary-500'
                  : 'w-1.5 bg-gray-200 dark:bg-gray-700'
            }`}
          />
        ))}
      </div>

      {step === 'identity' && (
        <>
          <div className="text-center mb-7">
            <Link href="/" className="inline-flex items-center justify-center mb-4">
              <Image
                src="/images/logo-black.svg"
                className="block dark:hidden"
                alt="Logo"
                width={140}
                height={26}
              />
              <Image
                src="/images/logo-white.svg"
                className="hidden dark:block"
                alt="Logo"
                width={140}
                height={26}
              />
            </Link>
            <h1 className="text-gray-800 select-none font-bold dark:text-white text-2xl mb-1.5">
              Create your account
            </h1>
            <p className="text-gray-500 select-none dark:text-gray-400 text-sm">
              It only takes a minute.
            </p>
          </div>

          <form onSubmit={handleIdentitySubmit} className="space-y-4">
            <div>
              <Label htmlFor="fullName">Full name</Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
              />
            </div>
            <div>
              <Label htmlFor="ownerEmail">Email</Label>
              <Input
                id="ownerEmail"
                type="email"
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <PasswordInput
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
            <PasswordInput
              label="Confirm password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
            />

            <button
              type="submit"
              className="bg-primary-500 hover:bg-primary-600 transition py-3 px-8 w-full font-medium text-white text-sm rounded-full"
            >
              Next
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
            Already have an account?{' '}
            <Link href="/member-dashboard" className="text-primary-500 font-medium hover:underline">
              Log in
            </Link>
          </p>
        </>
      )}

      {step === 'type' && (
        <>
          <div className="text-center mb-7">
            <h1 className="text-gray-800 select-none font-bold dark:text-white text-2xl mb-1.5">
              What are you creating?
            </h1>
            <p className="text-gray-500 select-none dark:text-gray-400 text-sm">
              Hi {fullName.split(' ')[0]}, choose the type of account you want.
            </p>
          </div>

          <div className="space-y-3">
            <Link
              href="/member-dashboard"
              className="flex items-start gap-3 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 hover:border-primary-300 transition"
            >
              <span className="text-2xl">🙋</span>
              <span>
                <span className="block text-sm font-semibold text-gray-800 dark:text-white/90">
                  Personal / Member account
                </span>
                <span className="block text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Support causes, track your donations and contributions
                </span>
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setStep('business')}
              className="w-full flex items-start gap-3 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 hover:border-primary-300 transition text-left"
            >
              <span className="text-2xl">🏢</span>
              <span>
                <span className="block text-sm font-semibold text-gray-800 dark:text-white/90">
                  Business account (NGO)
                </span>
                <span className="block text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Register your NGO and get your own free dashboard - your first
                  business account is free, subscribe for additional ones
                </span>
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setStep('identity')}
            className="text-center w-full text-sm text-gray-500 dark:text-gray-400 hover:text-primary-500 mt-6"
          >
            ← Back
          </button>
        </>
      )}

      {step === 'business' && (
        <>
          <div className="text-center mb-7">
            <h1 className="text-gray-800 select-none font-bold dark:text-white text-2xl mb-1.5">
              Set up your business account
            </h1>
            <p className="text-gray-500 select-none dark:text-gray-400 text-sm">
              Registering as {ownerEmail}
            </p>
          </div>

          <div className="max-h-[65vh] overflow-y-auto pr-1 -mr-1">
            <JoinNgoForm ownerEmail={ownerEmail} onSuccess={() => setStep('business-done')} />
          </div>

          <button
            type="button"
            onClick={() => setStep('type')}
            className="text-center w-full text-sm text-gray-500 dark:text-gray-400 hover:text-primary-500 mt-6"
          >
            ← Back
          </button>
        </>
      )}

      {step === 'business-done' && (
        <div className="text-center py-6">
          <div className="mx-auto mb-5 w-16 h-16 rounded-full bg-primary-50 dark:bg-primary-500/10 flex items-center justify-center text-primary-500">
            <CheckMarkIcon className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
            Application received!
          </h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm max-w-sm mx-auto mb-6">
            Our team will verify your documents. Once approved, sign in with your NGO
            email and password to access your dashboard.
          </p>
          <Link
            href="/ngo-login"
            className="inline-flex items-center justify-center bg-primary-500 hover:bg-primary-600 transition py-3 px-8 font-medium text-white text-sm rounded-full"
          >
            Go to NGO Login
          </Link>
        </div>
      )}
    </div>
  );
}
