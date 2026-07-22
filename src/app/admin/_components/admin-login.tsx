'use client';

import { Input, InputGroup } from '@/components/ui/inputs';
import { Label } from '@/components/ui/label';
import { EyeCloseIcon, EyeIcon } from '@/icons/icons';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

export default function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Invalid username or password');
        setIsLoading(false);
        return;
      }

      toast.success('Welcome back, admin!');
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
            🔐
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-dark dark:text-white">
            Admin Panel
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Sign in with your admin username and password to manage posts and view transactions.
          </p>
        </div>

        <form
          onSubmit={onSubmit}
          className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6 sm:p-8"
        >
          <div className="grid gap-5">
            <InputGroup
              type="text"
              label="Username"
              placeholder="Enter admin username"
              groupClassName="col-span-full"
              disabled={isLoading}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />

            <div>
              <Label htmlFor="admin-password">Password</Label>
              <div className="relative">
                <Input
                  type={isShowPassword ? 'text' : 'password'}
                  placeholder="Enter admin password"
                  id="admin-password"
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
              {isLoading ? 'Signing in...' : 'Sign In to Admin Panel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
