import type { Metadata } from 'next';
import { isAdminAuthenticated } from '@/lib/admin/auth';
import AdminLogin from './_components/admin-login';
import AdminDashboard from './_components/admin-dashboard';
import PageLoader from '@/components/ui/page-loader';

export const metadata: Metadata = {
  title: 'Admin Panel',
  description: 'Manage posts and view transaction history.',
};

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();

  return (
    <div className="min-h-[calc(100vh-80px)] bg-gray-50 dark:bg-dark-primary">
      <PageLoader label="Loading admin panel" />
      {authed ? <AdminDashboard /> : <AdminLogin />}
    </div>
  );
}
