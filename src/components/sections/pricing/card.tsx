// import { CheckIcon } from '@/icons/icons';
// import GlowGradient from '@/assets/pricing/glow';
import type { TBILLING_PLAN } from '@/components/sections/pricing/data';
// import { cn } from '@/lib/utils';
// import Link from 'next/link';
// import { PropsWithChildren } from 'react';

type Props = {
  plan: TBILLING_PLAN;
  billingPeriod: keyof TBILLING_PLAN['pricing'];
};

export function PricingCard({ plan,}: Props) {
  return (
    <div className="relative">
      
        <div className="p-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg select-none font-semibold text-gray-800 dark:text-gray-400">
              {plan.name}
            </h2>
          </div>
          <p className="flex items-baseline mt-4">
            

            
          </p>
          <p className="mt-3 text-sm select-none text-gray-500 dark:text-gray-400">
            {plan.description}
          </p>

          </div>
          </div>



  );
}
