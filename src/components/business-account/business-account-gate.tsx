'use client';

import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { CheckMarkIcon } from '@/icons/icons';

type Plan = {
  id: 'monthly' | 'yearly';
  label: string;
  price: number;
  durationDays: number;
  tagline: string;
  badge?: string;
};

type Eligibility = {
  ownerEmail: string;
  accountCount: number;
  freeAccountAvailable: boolean;
  hasActiveSubscription: boolean;
  canCreateAccount: boolean;
  activeSubscriptionExpiresAt: string | null;
};

const PLANS: Plan[] = [
  { id: 'monthly', label: 'Monthly', price: 199, durationDays: 30, tagline: 'Billed every month, cancel anytime' },
  { id: 'yearly', label: 'Yearly', price: 1999, durationDays: 365, tagline: 'Billed once a year', badge: 'Save 17%' },
];

export default function BusinessAccountGate({
  ownerEmail,
  onChange,
}: {
  ownerEmail: string;
  /** Fires whenever eligibility state changes so the parent form can enable/disable submit. */
  onChange?: (canCreateAccount: boolean) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [eligibility, setEligibility] = useState<Eligibility | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<Plan>(PLANS[0]);
  const [method, setMethod] = useState<'upi' | 'card' | 'bank'>('upi');
  const [paying, setPaying] = useState(false);

  const checkEligibility = useCallback(async (email: string) => {
    if (!email || !email.includes('@')) {
      setEligibility(null);
      onChange?.(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/account/eligibility?ownerEmail=${encodeURIComponent(email)}`);
      const data = await res.json();
      if (res.ok) {
        setEligibility(data.eligibility);
        onChange?.(data.eligibility.canCreateAccount);
      } else {
        setEligibility(null);
        onChange?.(false);
      }
    } catch {
      setEligibility(null);
      onChange?.(false);
    } finally {
      setLoading(false);
    }
  }, [onChange]);

  useEffect(() => {
    const t = setTimeout(() => checkEligibility(ownerEmail), 400);
    return () => clearTimeout(t);
  }, [ownerEmail, checkEligibility]);

  async function handleSubscribe() {
    if (!ownerEmail) return;
    setPaying(true);
    try {
      const res = await fetch('/api/account/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ownerEmail, planId: selectedPlan.id, method }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Payment failed. Please try again.');
        return;
      }
      toast.success(`Subscribed to the ${selectedPlan.label} plan! You can now add this business account.`);
      await checkEligibility(ownerEmail);
    } catch {
      toast.error('Something went wrong while processing payment.');
    } finally {
      setPaying(false);
    }
  }

  if (!ownerEmail || !ownerEmail.includes('@')) {
    return null;
  }

  if (loading && !eligibility) {
    return (
      <p className="text-xs text-gray-400 dark:text-gray-500">Checking account eligibility…</p>
    );
  }

  if (!eligibility) return null;

  if (eligibility.freeAccountAvailable) {
    return (
      <div className="flex mb-4 items-center gap-2 rounded-xl border border-primary-200 dark:border-primary-500/30 bg-primary-50 dark:bg-primary-500/10 px-4 py-3 text-sm text-primary-700 dark:text-primary-400">
        <CheckMarkIcon className="w-4 h-4 shrink-0" />
        <span>This is your first business account - it&apos;s <b>free</b>. 🎉</span>
      </div>
    );
  }

  if (eligibility.hasActiveSubscription) {
    return (
      <div className="flex mb-4 items-center gap-2 rounded-xl border border-primary-200 dark:border-primary-500/30 bg-primary-50 dark:bg-primary-500/10 px-4 py-3 text-sm text-primary-700 dark:text-primary-400">
        <CheckMarkIcon className="w-4 h-4 shrink-0" />
        <span>
          Your subscription is active
          {eligibility.activeSubscriptionExpiresAt &&
            ` until ${new Date(eligibility.activeSubscriptionExpiresAt).toLocaleDateString()}`}
          . You can add this business account.
        </span>
      </div>
    );
  }

  // Owner already has 1+ account and no active subscription: show paywall.
  return (
    <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-5 -mt-6 mb-6">
      <p className="text-sm font-semibold text-amber-800 dark:text-amber-300 mb-1">
        Subscription required
      </p>
      <p className="text-xs text-amber-700/90 dark:text-amber-400/90 mb-4">
        You already have {eligibility.accountCount} business account
        {eligibility.accountCount > 2 ? 's' : ''} under {eligibility.ownerEmail}. Your free
        account has been used, so adding another business account requires an active
        subscription.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        {PLANS.map((plan) => (
          <button
            type="button"
            key={plan.id}
            onClick={() => setSelectedPlan(plan)}
            className={`relative text-left rounded-xl border p-4 transition-all bg-white dark:bg-dark-primary ${
              selectedPlan.id === plan.id
                ? 'border-primary-500 ring-2 ring-primary-300/40'
                : 'border-gray-200 dark:border-gray-800 hover:border-primary-300'
            }`}
          >
            {plan.badge && (
              <span className="absolute -top-2.5 right-3 text-[10px] font-semibold bg-primary-500 text-white px-2 py-0.5 rounded-full">
                {plan.badge}
              </span>
            )}
            <span className="block text-sm font-semibold text-gray-800 dark:text-white/90">
              {plan.label} - ₹{plan.price}
            </span>
            <span className="block text-[11px] text-gray-500 dark:text-gray-400 mt-1">
              {plan.tagline}
            </span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 mb-4">
        {(['upi', 'card', 'bank'] as const).map((m) => (
          <button
            type="button"
            key={m}
            onClick={() => setMethod(m)}
            className={`text-xs px-3 py-1.5 rounded-full border transition ${
              method === m
                ? 'border-primary-500 bg-primary-500 text-white'
                : 'border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400'
            }`}
          >
            {m.toUpperCase()}
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={paying}
        onClick={handleSubscribe}
        className="bg-primary-500 hover:bg-primary-600 transition py-2.5 px-6 w-full sm:w-auto font-medium text-white text-sm rounded-full disabled:opacity-60"
      >
        {paying ? 'Processing payment…' : `Subscribe & pay ₹${selectedPlan.price}`}
      </button>
    </div>
  );
}
