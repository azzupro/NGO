import type { Metadata } from 'next';
import { getCurrentNgo } from '@/lib/ngo/ngo-auth';
import NgoDashboard from './_components/ngo-dashboard';
import PageLoader from '@/components/ui/page-loader';

export const metadata: Metadata = {
  title: 'NGO Dashboard',
  description: 'Manage your NGO profile, records and daily operations.',
};

export const dynamic = 'force-dynamic';

export default async function NgoDashboardPage() {
  const ngo = await getCurrentNgo();
  const publicNgo = ngo
    ? (() => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { passwordHash, ...rest } = ngo;
        return rest;
      })()
    : null;

  return (
    <div className="min-h-[calc(100vh-80px)] bg-gray-50 dark:bg-dark-primary">
      <PageLoader label="Loading NGO dashboard" />
      {publicNgo ? <NgoDashboard ngo={publicNgo} /> : <p className="text-center text-gray-500 dark:text-gray-400">No NGO found.</p>}
    </div>
  );
}
