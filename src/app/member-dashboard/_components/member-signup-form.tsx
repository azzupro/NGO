'use client';

import { InputGroup, PasswordInput, Input } from '@/components/ui/inputs';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/inputs/textarea';
import { authValidation } from '@/lib/zod/auth.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

type Inputs = z.infer<typeof authValidation.register>;

const RESEND_COOLDOWN_SECONDS = 60;
const OTP_LENGTH = 6;

export default function MemberSignupForm({ onSuccess }: { onSuccess: () => void }) {
  const [isLoading, setIsLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  // Wizard step: details -> otp -> done
  const [step, setStep] = useState<'details' | 'otp' | 'done'>('details');
  const [pendingEmail, setPendingEmail] = useState('');
  const [pendingName, setPendingName] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  const form = useForm<Inputs>({
    resolver: zodResolver(authValidation.register),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  useEffect(() => {
    if (step === 'otp') {
      otpRefs.current[0]?.focus();
    }
  }, [step]);

  // Step 1: validate + submit the sign up form -> server emails an OTP.
  async function onSubmit(data: Inputs) {
    setIsLoading(true);
    try {
      const res = await fetch('/api/signups/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, phone, address }),
      });
      const result = await res.json();

      if (!res.ok) {
        toast.error(result.error || 'Failed to submit your details. Please try again.');
        return;
      }

      toast.success(result.message || `We've emailed a verification code to ${data.email}.`);
      setPendingEmail(data.email);
      setPendingName(data.firstName);
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setStep('otp');
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  function handleOtpChange(index: number, value: string) {
    const digit = value.replace(/\D/g, '').slice(-1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  }

  function handleOtpPaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    e.preventDefault();
    setOtpDigits((prev) => {
      const next = [...prev];
      for (let i = 0; i < OTP_LENGTH; i++) next[i] = pasted[i] || next[i];
      return next;
    });
    otpRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  }

  // Step 2: verify the OTP -> server creates the account automatically, no admin approval needed.
  async function handleVerifyOtp() {
    const otp = otpDigits.join('');
    if (otp.length !== OTP_LENGTH) {
      toast.error('Please enter the full 6-digit code');
      return;
    }

    setVerifying(true);
    try {
      const res = await fetch('/api/signups/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: pendingEmail, otp }),
      });
      const result = await res.json();

      if (!res.ok) {
        toast.error(result.error || 'Invalid or expired code. Please try again.');
        return;
      }

      toast.success('Email verified! Your account is now active.');
      setStep('done');
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setVerifying(false);
    }
  }

  async function handleResendOtp() {
    if (cooldown > 0) return;
    setResending(true);
    try {
      const res = await fetch('/api/signups/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: pendingEmail }),
      });
      const result = await res.json();

      if (!res.ok) {
        toast.error(result.error || 'Failed to resend code. Please try again.');
        return;
      }

      toast.success(result.message || 'A new code is on its way to your email.');
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      otpRefs.current[0]?.focus();
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setResending(false);
    }
  }

  if (step === 'done') {
    return (
      <div className="text-center py-6">
        <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-green-50 dark:bg-green-500/10 text-2xl mb-4">
          🎉
        </span>
        <h3 className="text-lg font-semibold text-dark dark:text-white mb-2">
          Account created!
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed mb-6">
          Your email is verified and your account is active right away &mdash; no waiting on
          approval. You can sign in now and head straight to your dashboard.
        </p>
        <button
          type="button"
          onClick={onSuccess}
          className="bg-primary-500 hover:bg-primary-600 transition py-2.5 px-6 font-medium text-white text-sm rounded-full"
        >
          Continue to Sign In
        </button>
      </div>
    );
  }

  if (step === 'otp') {
    return (
      <div className="grid gap-5">
        <div className="text-center">
          <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-500/10 text-2xl mb-4">
            ✉️
          </span>
          <h3 className="text-lg font-semibold text-dark dark:text-white mb-2">
            Check your email
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
            {pendingName ? `Hi ${pendingName}, we\u2019ve` : "We\u2019ve"} sent a 6-digit
            verification code to <span className="font-medium text-dark dark:text-white">{pendingEmail}</span>.
            Enter it below to activate your account.
          </p>
        </div>

        <div className="flex items-center justify-center gap-2">
          {otpDigits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => {
                otpRefs.current[i] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              disabled={verifying}
              onChange={(e) => handleOtpChange(i, e.target.value)}
              onKeyDown={(e) => handleOtpKeyDown(i, e)}
              onPaste={handleOtpPaste}
              className="w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-semibold rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-dark-secondary text-dark dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleVerifyOtp}
          disabled={verifying}
          className="bg-primary-500 hover:bg-primary-600 transition py-3 px-6 w-full font-medium text-white text-sm rounded-full disabled:opacity-60"
        >
          {verifying ? 'Verifying...' : 'Verify & Create Account'}
        </button>

        <div className="flex items-center justify-between text-sm">
          <button
            type="button"
            onClick={() => setStep('details')}
            className="text-gray-500 dark:text-gray-400 hover:text-dark dark:hover:text-white transition"
          >
            &larr; Edit details
          </button>
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={cooldown > 0 || resending}
            className="text-primary-500 hover:text-primary-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {resending ? 'Sending...' : cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Controller
          control={form.control}
          name="firstName"
          render={({ field, fieldState }) => (
            <InputGroup
              label="First name"
              placeholder="Your first name"
              disabled={isLoading}
              {...field}
              error={fieldState.error?.message}
            />
          )}
        />

        <Controller
          control={form.control}
          name="lastName"
          render={({ field, fieldState }) => (
            <InputGroup
              label="Last name"
              placeholder="Your last name"
              disabled={isLoading}
              {...field}
              error={fieldState.error?.message}
            />
          )}
        />
      </div>

      <Controller
        control={form.control}
        name="email"
        render={({ field, fieldState }) => (
          <InputGroup
            type="email"
            label="Email address"
            placeholder="you@example.com"
            disabled={isLoading}
            {...field}
            error={fieldState.error?.message}
            autoComplete="username"
          />
        )}
      />

      <div>
        <Label htmlFor="member-signup-phone">Phone number (optional)</Label>
        <Input
          id="member-signup-phone"
          type="tel"
          placeholder="e.g. +91 98765 43210"
          disabled={isLoading}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>

      <div>
        <Label htmlFor="member-signup-address">Address (optional)</Label>
        <Textarea
          id="member-signup-address"
          placeholder="Your address"
          rows={2}
          disabled={isLoading}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
      </div>

      <Controller
        control={form.control}
        name="password"
        render={({ field, fieldState }) => (
          <PasswordInput
            label="Password"
            placeholder="At least 8 characters"
            disabled={isLoading}
            {...field}
            error={fieldState.error?.message}
            autoComplete="new-password"
          />
        )}
      />

      <p className="text-xs text-gray-500 dark:text-gray-400 -mt-1">
        We&apos;ll email a 6-digit code to verify your address. Once verified, your account is
        created and activated automatically &mdash; no approval wait.
      </p>

      <button
        type="submit"
        disabled={isLoading}
        className="bg-primary-500 hover:bg-primary-600 transition py-3 px-6 w-full font-medium text-white text-sm rounded-full disabled:opacity-60"
      >
        {isLoading ? 'Sending code...' : 'Continue'}
      </button>
    </form>
  );
}
