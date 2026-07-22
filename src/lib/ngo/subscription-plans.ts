export interface BusinessPlan {
  id: 'monthly' | 'yearly';
  label: string;
  price: number; // INR
  durationDays: number;
  tagline: string;
  badge?: string;
}

/**
 * The FIRST business (NGO) account a person creates is always free.
 * From the second account onward, one of these plans must be active
 * before a new business account can be submitted.
 */
export const BUSINESS_ACCOUNT_PLANS: BusinessPlan[] = [
  {
    id: 'monthly',
    label: 'Monthly',
    price: 499,
    durationDays: 30,
    tagline: 'Billed every month, cancel anytime',
  },
  {
    id: 'yearly',
    label: 'Yearly',
    price: 4999,
    durationDays: 365,
    tagline: 'Billed once a year',
    badge: 'Save 17%',
  },
];

export function getPlanById(id: string): BusinessPlan | undefined {
  return BUSINESS_ACCOUNT_PLANS.find((p) => p.id === id);
}
