import { countNgosByOwner } from './ngo-db';
import { getActiveSubscription } from './subscription-db';

export interface BusinessAccountEligibility {
  ownerEmail: string;
  accountCount: number;
  freeAccountAvailable: boolean; // true when this would be the owner's 1st account
  hasActiveSubscription: boolean;
  canCreateAccount: boolean; // freeAccountAvailable || hasActiveSubscription
  activeSubscriptionExpiresAt: string | null;
}

export function checkBusinessAccountEligibility(
  ownerEmail: string
): BusinessAccountEligibility {
  const email = ownerEmail.trim().toLowerCase();
  const accountCount = countNgosByOwner(email);
  const activeSubscription = getActiveSubscription(email);
  const freeAccountAvailable = accountCount === 0;
  const hasActiveSubscription = !!activeSubscription;

  return {
    ownerEmail: email,
    accountCount,
    freeAccountAvailable,
    hasActiveSubscription,
    canCreateAccount: freeAccountAvailable || hasActiveSubscription,
    activeSubscriptionExpiresAt: activeSubscription?.expiresAt ?? null,
  };
}
