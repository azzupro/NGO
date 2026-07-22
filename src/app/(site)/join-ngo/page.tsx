import type { Metadata } from 'next';
import JoinNgoForm from './join-ngo-form';
import { getCurrentMember } from '@/lib/member/member-auth';
import BusinessAccountGate from '@/components/business-account/business-account-gate';

export const metadata: Metadata = {
  title: 'Register Your NGO',
  description:
    'Register your NGO or organization and get your own free online dashboard - for animal shelters, old age homes, and every other cause.',
};

export const dynamic = 'force-dynamic';

export default async function JoinNgoPage() {
  // If the visitor is already signed in to the member dashboard, reuse that
  // email as the NGO registration's account owner instead of asking again -
  // this is what lets the new registration show up automatically under
  // "My NGOs" on their member dashboard.
  const member = await getCurrentMember();

  return (
    <section className="py-16 sm:py-20 lg:py-24 relative overflow-hidden">
      <div className="wrapper px-4 sm:px-6 lg:px-8">
        <div className="relative max-w-[880px] mx-auto">
          <div className="text-center mb-10 sm:mb-14">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 text-xs font-semibold px-4 py-1.5 mb-4">
              🌐 One platform for every cause
            </span>
            <h1 className="text-gray-800 select-none font-bold dark:text-white text-3xl sm:text-4xl mb-3">
              Bring your NGO online in minutes
            </h1>
            <p className="text-gray-500 select-none dark:text-gray-400 text-sm sm:text-base max-w-2xl mx-auto">
              Fill in your organization&apos;s details and upload your registration documents.
              Once verified, your NGO gets its own free dashboard - whether you run an animal
              shelter, an old age home, or any other cause.
            </p>
          </div>

          <div className="contact-wrapper border p-6 sm:p-10 lg:p-12 relative z-30 bg-white border-gray-100 dark:bg-dark-primary dark:border-gray-800 rounded-2xl sm:rounded-3xl">
            <BusinessAccountGate ownerEmail={member?.email ?? ''} />
            <JoinNgoForm ownerEmail={member?.email ?? ''} />
          </div>
        </div>
      </div>
    </section>
  );
}
