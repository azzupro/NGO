import type { Metadata } from 'next';
import CreateAccountFlow from './create-account-flow';

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Create your account and, if you like, launch a free business (NGO) account.',
};

export default function CreateAccountPage() {
  return (
    <section className="py-20 sm:py-24 relative overflow-hidden min-h-[80vh] flex items-center">
      <div className="wrapper px-4 sm:px-6 lg:px-8 w-full">
        <div className="relative max-w-[420px] mx-auto">
          <CreateAccountFlow />
        </div>
      </div>

      <span className="absolute -bottom-32 left-1/2 -translate-x-1/2 z-0 pointer-events-none">
        <svg width="930" height="760" viewBox="0 0 930 760" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g opacity="0.25" filter="url(#filter0_f_create_account)">
            <circle cx="380.335" cy="380.335" r="179.665" fill="#FF58D5" />
          </g>
          <g opacity="0.5" filter="url(#filter1_f_create_account)">
            <circle cx="549.665" cy="380.335" r="179.665" fill="#4E6EFF" />
          </g>
          <defs>
            <filter id="filter0_f_create_account" x="0.669922" y="0.6698" width="759.33" height="759.33" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="100" result="effect1_foregroundBlur" />
            </filter>
            <filter id="filter1_f_create_account" x="170" y="0.6698" width="759.33" height="759.33" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="100" result="effect1_foregroundBlur" />
            </filter>
          </defs>
        </svg>
      </span>
    </section>
  );
}
