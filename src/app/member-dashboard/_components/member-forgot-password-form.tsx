'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { InputGroup, Input } from '@/components/ui/inputs';
import { Label } from '@/components/ui/label';
import { EyeCloseIcon, EyeIcon } from '@/icons/icons';

type Step = 'request' | 'confirm';

export default function MemberForgotPasswordForm({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState<Step>('request');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRequestCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/member/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please try again.');
        return;
      }
      toast.success(data.message || 'If an account exists, a reset code has been sent.');
      setStep('confirm');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!otp.trim() || !newPassword || !confirmNewPassword) {
      setError('Please fill in all fields');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/member/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim(), newPassword, confirmNewPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please try again.');
        return;
      }
      toast.success(data.message || 'Password reset. Please sign in.');
      onDone();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-6 text-center">
        <h2 className="text-lg font-semibold text-dark dark:text-white">Reset your password</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {step === 'request'
            ? "Enter your email and we'll send you a reset code."
            : `Enter the code we sent to ${email} and choose a new password.`}
        </p>
      </div>

      {step === 'request' ? (
        <form onSubmit={handleRequestCode} className="grid gap-5">
          <InputGroup
            type="email"
            label="Email address"
            placeholder="you@example.com"
            groupClassName="col-span-full"
            disabled={isLoading}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
          />

          {error && (
            <p className="text-sm text-red-500 bg-red-50 dark:bg-red-500/10 rounded-lg px-3 py-2">{error}</p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="bg-primary-500 hover:bg-primary-600 transition py-3 px-6 w-full font-medium text-white text-sm rounded-full disabled:opacity-60"
          >
            {isLoading ? 'Sending code...' : 'Send reset code'}
          </button>

          <button
            type="button"
            onClick={onDone}
            className="text-center text-sm text-gray-500 dark:text-gray-400 hover:underline"
          >
            Back to sign in
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="grid gap-5">
          <div>
            <Label htmlFor="reset-otp">Reset code</Label>
            <Input
              id="reset-otp"
              inputMode="numeric"
              placeholder="6-digit code"
              disabled={isLoading}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="reset-new-password">New password</Label>
            <div className="relative">
              <Input
                id="reset-new-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="At least 6 characters"
                disabled={isLoading}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
              />
              <button
                type="button"
                title={showPassword ? 'Hide password' : 'Show password'}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-600"
              >
                {showPassword ? <EyeIcon /> : <EyeCloseIcon />}
              </button>
            </div>
          </div>

          <div>
            <Label htmlFor="reset-confirm-password">Confirm new password</Label>
            <Input
              id="reset-confirm-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Re-enter new password"
              disabled={isLoading}
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>

          {error && (
            <p className="text-sm text-red-500 bg-red-50 dark:bg-red-500/10 rounded-lg px-3 py-2">{error}</p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="bg-primary-500 hover:bg-primary-600 transition py-3 px-6 w-full font-medium text-white text-sm rounded-full disabled:opacity-60"
          >
            {isLoading ? 'Resetting...' : 'Reset password'}
          </button>

          <button
            type="button"
            onClick={() => setStep('request')}
            className="text-center text-sm text-gray-500 dark:text-gray-400 hover:underline"
          >
            Didn&rsquo;t get a code? Try again
          </button>
        </form>
      )}
    </div>
  );
}
