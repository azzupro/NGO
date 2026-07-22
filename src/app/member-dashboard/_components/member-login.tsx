'use client';

import { InputGroup, Input } from '@/components/ui/inputs';
import { Label } from '@/components/ui/label';
import { EyeCloseIcon, EyeIcon } from '@/icons/icons';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import MemberSignupForm from './member-signup-form';
import MemberForgotPasswordForm from './member-forgot-password-form';

export default function MemberLogin() {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/member/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Invalid email or password');
        setIsLoading(false);
        return;
      }

      toast.success('Welcome back!');
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
      setIsLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-500/10 text-primary-500 text-2xl mb-4">
            👤
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-dark dark:text-white">
            My Dashboard
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            {mode === 'login'
              ? 'Sign in with the email and password you used to join us.'
              : 'Create your account to track your donations and contributions.'}
          </p>
        </div>

        <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6 sm:p-8">
          {/* Sign in / Sign up tabs */}
          {mode !== 'forgot' && (
            <div className="flex items-center gap-1 mb-6 rounded-full bg-gray-100 dark:bg-gray-800 p-1">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 text-sm font-medium py-2 rounded-full transition ${
                  mode === 'login'
                    ? 'bg-white dark:bg-dark-primary text-gray-800 dark:text-white shadow-sm'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`flex-1 text-sm font-medium py-2 rounded-full transition ${
                  mode === 'signup'
                    ? 'bg-white dark:bg-dark-primary text-gray-800 dark:text-white shadow-sm'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                Sign Up
              </button>
            </div>
          )}

          {mode === 'signup' ? (
            <MemberSignupForm onSuccess={() => setMode('login')} />
          ) : mode === 'forgot' ? (
            <MemberForgotPasswordForm onDone={() => setMode('login')} />
          ) : (
            <form onSubmit={onSubmit}>
              <div className="grid gap-5">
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

                <div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="member-password">Password</Label>
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-xs font-medium text-primary-500 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Input
                      type={isShowPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      id="member-password"
                      disabled={isLoading}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                    />

                    <button
                      type="button"
                      title={isShowPassword ? 'Hide password' : 'Show password'}
                      aria-label={isShowPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setIsShowPassword(!isShowPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-600"
                    >
                      {isShowPassword ? <EyeIcon /> : <EyeCloseIcon />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p className="text-sm text-red-500 bg-red-50 dark:bg-red-500/10 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="bg-primary-500 hover:bg-primary-600 transition py-3 px-6 w-full font-medium text-white text-sm rounded-full disabled:opacity-60"
                >
                  {isLoading ? 'Signing in...' : 'Sign In'}
                </button>

                <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                  Not a member yet?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('signup')}
                    className="text-primary-500 font-medium hover:underline"
                  >
                    Join our community
                  </button>
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
