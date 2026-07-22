import type { Metadata } from 'next';
import { getCurrentMember } from '@/lib/member/member-auth';
import MemberLogin from './_components/member-login';
import MemberDashboard from './_components/member-dashboard';
import PageLoader from '@/components/ui/page-loader';

export const metadata: Metadata = {
  title: 'My Dashboard',
  description: 'View your profile and contribution history.',
};

export const dynamic = 'force-dynamic';

export default async function MemberDashboardPage() {
  const member = await getCurrentMember();

  return (
    <div className="min-h-[calc(100vh-80px)] bg-gray-50 dark:bg-dark-primary">
      <PageLoader label="Loading your dashboard" />
      {member ? <MemberDashboard member={member} /> : <MemberLogin />}
    </div>
  );
}
