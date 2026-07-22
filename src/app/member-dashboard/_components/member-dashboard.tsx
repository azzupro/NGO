'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  LogOutIcon,
  MenuIcon,
  XIcon,
  UserIcon,
  PencilIcon,
  CheckMarkIcon,
  TrashIcon,
} from '@/icons/icons';
import type { PublicSignupRecord } from '@/lib/admin/signups-db';
import type { PublicNgoRecord, NgoStatus } from '@/lib/ngo/ngo-db';
import { getCategoryMeta } from '@/lib/ngo/categories';

interface Donation {
  id: string;
  donorName: string;
  amount: number;
  purpose: string | null;
  contact: string | null;
  donated_at: string;
  created_at: string;
}

interface DonationsResponse {
  donations: Donation[];
  total: number;
  count: number;
  lastDonatedAt: string | null;
}

interface NgosResponse {
  ngos: PublicNgoRecord[];
  count: number;
}

type Tab = 'overview' | 'contributions' | 'ngos' | 'profile';

const NGO_STATUS_STYLES: Record<NgoStatus, string> = {
  approved: 'bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400',
  pending: 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400',
  rejected: 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400',
};

const NGO_STATUS_LABEL: Record<NgoStatus, string> = {
  approved: '✅ Approved',
  pending: '⏳ Pending review',
  rejected: '❌ Rejected',
};

function fmtINR(v: number): string {
  return v.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
}

function fmtDate(d: string): string {
  return new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

const NAV: { id: Tab; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'contributions', label: 'My Contributions', icon: '💝' },
  { id: 'ngos', label: 'My NGOs', icon: '🏢' },
  { id: 'profile', label: 'My Profile', icon: '👤' },
];

export default function MemberDashboard({ member: initialMember }: { member: PublicSignupRecord }) {
  const router = useRouter();
  const [member, setMember] = useState<PublicSignupRecord>(initialMember);
  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DonationsResponse | null>(null);
  const [ngoLoading, setNgoLoading] = useState(true);
  const [ngoData, setNgoData] = useState<NgosResponse | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fetchDonations = useCallback(async () => {
    try {
      const res = await fetch('/api/member/donations');
      if (res.status === 401) {
        router.refresh();
        return;
      }
      const json = await res.json();
      setData(json);
    } catch {
      toast.error('Failed to load your contribution history');
    } finally {
      setLoading(false);
    }
  }, [router]);

  const fetchNgos = useCallback(async () => {
    try {
      const res = await fetch('/api/member/ngos');
      if (res.status === 401) {
        router.refresh();
        return;
      }
      const json = await res.json();
      setNgoData(json);
    } catch {
      toast.error('Failed to load your NGO registrations');
    } finally {
      setNgoLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchDonations();
    fetchNgos();
  }, [fetchDonations, fetchNgos]);

  // Close the mobile drawer whenever the tab changes.
  useEffect(() => {
    setSidebarOpen(false);
  }, [tab]);

  async function handleLogout() {
    await fetch('/api/member/logout', { method: 'POST' });
    toast.success('Logged out');
    router.refresh();
  }

  const donations = data?.donations ?? [];
  const ngos = ngoData?.ngos ?? [];
  const initials = useMemo(
    () => `${member.firstName?.[0] ?? ''}${member.lastName?.[0] ?? ''}`.toUpperCase(),
    [member.firstName, member.lastName]
  );

  const activeNav = NAV.find((n) => n.id === tab)!;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-7 py-6 sm:py-10">
      {/* Mobile top bar */}
      <div className="flex lg:hidden items-center justify-between gap-3 mb-5 pb-4 border-b border-gray-100 dark:border-gray-800">
        <button
          onClick={() => setSidebarOpen(true)}
          aria-label="Open menu"
          className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300"
        >
          <MenuIcon className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-base leading-none">{activeNav.icon}</span>
          <p className="text-base font-semibold text-dark dark:text-white truncate">
            {activeNav.label}
          </p>
        </div>
        <MemberAvatar member={member} initials={initials} size="sm" />
      </div>

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
        {/* Sidebar backdrop (mobile) */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Side navbar */}
        <aside
          className={`fixed z-50 inset-y-0 left-0 w-72 lg:w-64 lg:static lg:z-auto shrink-0 bg-white dark:bg-dark-secondary lg:bg-transparent dark:lg:bg-transparent transform transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="h-full lg:h-auto flex flex-col p-5 lg:p-0">
            <div className="flex items-center justify-between mb-6 lg:hidden">
              <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">Menu</p>
              <button
                onClick={() => setSidebarOpen(false)}
                aria-label="Close menu"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-gray-500 dark:text-gray-400"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white dark:bg-dark-secondary lg:border border-gray-100 dark:border-gray-800 rounded-2xl lg:shadow-sm p-5 lg:p-6 mb-5">
              <div className="flex flex-col items-center text-center">
                <MemberAvatar member={member} initials={initials} size="lg" />
                <h2 className="mt-3 text-base font-semibold text-dark dark:text-white truncate max-w-full">
                  {member.firstName} {member.lastName}
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-full">
                  {member.email}
                </p>
                <span className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400">
                  ✅ Active Member
                </span>
              </div>
            </div>

            <nav className="flex-1 bg-white dark:bg-dark-secondary lg:border border-gray-100 dark:border-gray-800 rounded-2xl lg:shadow-sm p-2 space-y-1">
              {NAV.map((n) => (
                <button
                  key={n.id}
                  onClick={() => setTab(n.id)}
                  className={`w-full flex items-center gap-3 text-sm font-medium px-4 py-3 rounded-xl transition-all duration-200 ${
                    tab === n.id
                      ? 'bg-primary-500 text-white shadow-md shadow-primary-500/25'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <span className="text-base leading-none">{n.icon}</span>
                  {n.label}
                </button>
              ))}
            </nav>

            <button
              onClick={handleLogout}
              className="mt-5 lg:mt-4 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400 dark:hover:border-red-500/30 transition-colors"
            >
              <LogOutIcon className="w-4 h-4" />
              Logout
            </button>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Desktop header */}
          <div className="hidden lg:flex items-center justify-between gap-4 mb-8 pb-6 border-b border-gray-100 dark:border-gray-800">
            <div>
              <h1 className="text-2xl xl:text-3xl font-semibold text-dark dark:text-white tracking-tight">
                {activeNav.label}
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                Welcome back, {member.firstName} 👋
              </p>
            </div>
          </div>

          <div key={tab} className="animate-[fadeIn_0.35s_ease]">
            {tab === 'overview' ? (
              <OverviewTab
                member={member}
                data={data}
                loading={loading}
                onViewAll={() => setTab('contributions')}
                ngos={ngos}
                ngoLoading={ngoLoading}
                onViewAllNgos={() => setTab('ngos')}
              />
            ) : tab === 'contributions' ? (
              <ContributionsTab donations={donations} loading={loading} memberEmail={member.email} />
            ) : tab === 'ngos' ? (
              <NgosTab ngos={ngos} loading={ngoLoading} memberEmail={member.email} />
            ) : (
              <ProfileTab member={member} onUpdated={setMember} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MemberAvatar({
  member,
  initials,
  size = 'md',
}: {
  member: PublicSignupRecord;
  initials: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dims = size === 'lg' ? 'h-20 w-20 text-2xl' : size === 'sm' ? 'h-9 w-9 text-xs' : 'h-12 w-12 text-sm';
  if (member.avatar) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={member.avatar}
        alt={`${member.firstName} ${member.lastName}`}
        className={`${dims} shrink-0 rounded-2xl object-cover shadow-lg shadow-primary-500/10 ring-2 ring-white dark:ring-dark-secondary`}
      />
    );
  }
  return (
    <span
      className={`flex ${dims} shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 text-white font-semibold shadow-lg shadow-primary-500/25`}
    >
      {initials || <UserIcon className="w-5 h-5" />}
    </span>
  );
}

function StatCard({
  label,
  value,
  icon,
  loading,
}: {
  label: string;
  value: string;
  icon: string;
  loading: boolean;
}) {
  return (
    <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-5 sm:p-6">
      <div className="flex items-center gap-3 mb-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 dark:bg-primary-500/10 text-base">
          {icon}
        </span>
        <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          {label}
        </p>
      </div>
      {loading ? (
        <div className="h-7 w-24 rounded-md bg-gray-100 dark:bg-gray-800 animate-pulse" />
      ) : (
        <p className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">{value}</p>
      )}
    </div>
  );
}

function OverviewTab({
  member,
  data,
  loading,
  onViewAll,
  ngos,
  ngoLoading,
  onViewAllNgos,
}: {
  member: PublicSignupRecord;
  data: DonationsResponse | null;
  loading: boolean;
  onViewAll: () => void;
  ngos: PublicNgoRecord[];
  ngoLoading: boolean;
  onViewAllNgos: () => void;
}) {
  const donations = data?.donations ?? [];
  const recent = donations.slice(0, 5);
  const recentNgos = ngos.slice(0, 3);

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6">
        <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          Welcome back 👋
        </p>
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
          {member.firstName}, thanks for being part of our community
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
          Here&apos;s a live snapshot of your contributions to date. This updates automatically
          whenever a new donation is recorded against your account email.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard
          label="Total Contributed"
          value={loading ? '' : fmtINR(data?.total ?? 0)}
          icon="💰"
          loading={loading}
        />
        <StatCard
          label="Total Donations"
          value={loading ? '' : String(data?.count ?? 0)}
          icon="🧾"
          loading={loading}
        />
        <StatCard
          label="Last Contribution"
          value={loading ? '' : data?.lastDonatedAt ? fmtDate(data.lastDonatedAt) : '—'}
          icon="🗓️"
          loading={loading}
        />
      </div>

      <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Recent Contributions
          </p>
          {donations.length > 0 && (
            <button
              onClick={onViewAll}
              className="text-xs font-medium text-primary-500 hover:underline shrink-0"
            >
              View all
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-14 rounded-xl bg-gray-50 dark:bg-gray-800/60 animate-pulse" />
            ))}
          </div>
        ) : recent.length === 0 ? (
          <EmptyDonations memberEmail={member.email} />
        ) : (
          <div className="space-y-2.5">
            {recent.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-3 border border-gray-100 dark:border-gray-800 rounded-xl px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90 truncate">
                    {d.purpose || 'General Contribution'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {fmtDate(d.donated_at)}
                  </p>
                </div>
                <p className="text-sm font-semibold text-primary-600 dark:text-primary-400 shrink-0">
                  {fmtINR(d.amount)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Your NGO Registrations
          </p>
          {ngos.length > 0 && (
            <button
              onClick={onViewAllNgos}
              className="text-xs font-medium text-primary-500 hover:underline shrink-0"
            >
              View all
            </button>
          )}
        </div>

        {ngoLoading ? (
          <div className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-16 rounded-xl bg-gray-50 dark:bg-gray-800/60 animate-pulse" />
            ))}
          </div>
        ) : recentNgos.length === 0 ? (
          <EmptyNgos />
        ) : (
          <div className="space-y-2.5">
            {recentNgos.map((n) => {
              const cat = getCategoryMeta(n.category);
              return (
                <div
                  key={n.id}
                  className="flex items-center justify-between gap-3 border border-gray-100 dark:border-gray-800 rounded-xl px-4 py-3"
                >
                  <div className="min-w-0 flex items-center gap-3">
                    <span className="text-xl shrink-0">{cat.icon}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 dark:text-white/90 truncate">
                        {n.ngoName}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {cat.label} · Submitted {fmtDate(n.created_at)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${NGO_STATUS_STYLES[n.status]}`}
                  >
                    {NGO_STATUS_LABEL[n.status]}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function ContributionsTab({
  donations,
  loading,
  memberEmail,
}: {
  donations: Donation[];
  loading: boolean;
  memberEmail: string;
}) {
  const total = donations.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);

  return (
    <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-6 py-5 border-b border-gray-100 dark:border-gray-800">
        <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          My Contribution History
        </p>
        <p className="text-sm font-semibold text-gray-800 dark:text-white">
          Total: <span className="text-primary-600 dark:text-primary-400">{fmtINR(total)}</span>
        </p>
      </div>

      {loading ? (
        <div className="p-6 space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-12 rounded-xl bg-gray-50 dark:bg-gray-800/60 animate-pulse" />
          ))}
        </div>
      ) : donations.length === 0 ? (
        <div className="p-6">
          <EmptyDonations memberEmail={memberEmail} />
        </div>
      ) : (
        <>
          {/* Table on larger screens */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-gray-800/40">
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Purpose</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {donations.map((d) => (
                  <tr
                    key={d.id}
                    className="border-t border-gray-50 dark:border-gray-800/60 hover:bg-gray-50/60 dark:hover:bg-gray-800/30 transition-colors"
                  >
                    <td className="px-6 py-3.5 text-gray-600 dark:text-gray-400 whitespace-nowrap">
                      {fmtDate(d.donated_at)}
                    </td>
                    <td className="px-6 py-3.5 text-gray-800 dark:text-white/90">
                      {d.purpose || 'General Contribution'}
                    </td>
                    <td className="px-6 py-3.5 text-right font-semibold text-primary-600 dark:text-primary-400 whitespace-nowrap">
                      {fmtINR(d.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cards on mobile */}
          <div className="sm:hidden divide-y divide-gray-50 dark:divide-gray-800/60">
            {donations.map((d) => (
              <div key={d.id} className="px-5 py-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90 truncate">
                    {d.purpose || 'General Contribution'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {fmtDate(d.donated_at)}
                  </p>
                </div>
                <p className="text-sm font-semibold text-primary-600 dark:text-primary-400 shrink-0">
                  {fmtINR(d.amount)}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function EmptyDonations({ memberEmail }: { memberEmail: string }) {
  return (
    <div className="text-center py-8 px-4">
      <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 text-xl mb-3">
        📭
      </span>
      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
        No contributions on record yet
      </p>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 max-w-sm mx-auto">
        We match donations to your account using <span className="font-medium">{memberEmail}</span>.
        If you&apos;ve donated but don&apos;t see it here, please{' '}
        <a href="/contact" className="text-primary-500 hover:underline">
          contact us
        </a>{' '}
        so we can link it to your profile.
      </p>
    </div>
  );
}

function NgosTab({
  ngos,
  loading,
  memberEmail,
}: {
  ngos: PublicNgoRecord[];
  loading: boolean;
  memberEmail: string;
}) {
  return (
    <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-6 py-5 border-b border-gray-100 dark:border-gray-800">
        <div>
          <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            My NGO Registrations
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            Every NGO you&apos;ve registered under <span className="font-medium">{memberEmail}</span>
          </p>
        </div>
        <a
          href="/join-ngo"
          className="inline-flex items-center justify-center gap-1.5 shrink-0 bg-primary-500 hover:bg-primary-600 transition py-2.5 px-5 font-medium text-white text-xs rounded-full"
        >
          + Register another NGO
        </a>
      </div>

      {loading ? (
        <div className="p-6 space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 rounded-xl bg-gray-50 dark:bg-gray-800/60 animate-pulse" />
          ))}
        </div>
      ) : ngos.length === 0 ? (
        <div className="p-6">
          <EmptyNgos />
        </div>
      ) : (
        <div className="p-4 sm:p-6 grid grid-cols-1 gap-4">
          {ngos.map((n) => {
            const cat = getCategoryMeta(n.category);
            return (
              <div
                key={n.id}
                className="border border-gray-100 dark:border-gray-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-start gap-4"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-50 dark:bg-primary-500/10 text-2xl">
                  {cat.icon}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="text-sm font-semibold text-gray-800 dark:text-white/90 truncate">
                      {n.ngoName}
                    </h3>
                    <span
                      className={`text-[11px] font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${NGO_STATUS_STYLES[n.status]}`}
                    >
                      {NGO_STATUS_LABEL[n.status]}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                    {cat.label} · Reg. No. {n.registrationNumber} · Submitted {fmtDate(n.created_at)}
                  </p>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
                    <div className="flex justify-between sm:justify-start sm:gap-2">
                      <dt className="text-gray-400 dark:text-gray-500">Contact person</dt>
                      <dd className="text-gray-700 dark:text-gray-300">{n.contactPerson}</dd>
                    </div>
                    <div className="flex justify-between sm:justify-start sm:gap-2">
                      <dt className="text-gray-400 dark:text-gray-500">Location</dt>
                      <dd className="text-gray-700 dark:text-gray-300">
                        {[n.city, n.state].filter(Boolean).join(', ') || '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between sm:justify-start sm:gap-2">
                      <dt className="text-gray-400 dark:text-gray-500">Documents</dt>
                      <dd className="text-gray-700 dark:text-gray-300">{n.documents.length} uploaded</dd>
                    </div>
                    {n.status === 'rejected' && n.reviewNote && (
                      <div className="flex justify-between sm:justify-start sm:gap-2 sm:col-span-2">
                        <dt className="text-gray-400 dark:text-gray-500 shrink-0">Reviewer note</dt>
                        <dd className="text-red-500">{n.reviewNote}</dd>
                      </div>
                    )}
                  </dl>

                   {n.status === 'approved' && n.slug && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                    Public page:{' '}
                    <Link href={`/ngo/${n.slug}`} target="_blank" className="font-mono text-primary-600 dark:text-primary-400 hover:underline">
                     Live 🌐 
                    </Link>
                  </p>
                )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function EmptyNgos() {
  return (
    <div className="text-center py-8 px-4">
      <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 text-xl mb-3">
        🏢
      </span>
      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
        You haven&apos;t registered an NGO yet
      </p>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 max-w-sm mx-auto mb-4">
        Register your organization to get its own free dashboard - for animal shelters, old
        age homes, and every other cause.
      </p>
      <a
        href="/join-ngo"
        className="inline-flex items-center justify-center gap-1.5 bg-primary-500 hover:bg-primary-600 transition py-2.5 px-6 font-medium text-white text-xs rounded-full"
      >
        + Register your NGO
      </a>
    </div>
  );
}

function ProfileTab({
  member,
  onUpdated,
}: {
  member: PublicSignupRecord;
  onUpdated: (m: PublicSignupRecord) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [firstName, setFirstName] = useState(member.firstName);
  const [lastName, setLastName] = useState(member.lastName);
  const [phone, setPhone] = useState(member.phone ?? '');
  const [address, setAddress] = useState(member.address ?? '');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);

  const initials = `${member.firstName?.[0] ?? ''}${member.lastName?.[0] ?? ''}`.toUpperCase();
  const displayedPhoto = removePhoto ? null : photoPreview || member.avatar;

  function startEditing() {
    setFirstName(member.firstName);
    setLastName(member.lastName);
    setPhone(member.phone ?? '');
    setAddress(member.address ?? '');
    setPhotoFile(null);
    setPhotoPreview(null);
    setRemovePhoto(false);
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
    setPhotoFile(null);
    setPhotoPreview(null);
    setRemovePhoto(false);
  }

  function onPickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      toast.error('Photo must be smaller than 3MB.');
      return;
    }
    setPhotoFile(file);
    setRemovePhoto(false);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleSave() {
    if (!firstName.trim() || !lastName.trim()) {
      toast.error('First and last name are required.');
      return;
    }

    setSaving(true);
    try {
      const form = new FormData();
      form.append('firstName', firstName.trim());
      form.append('lastName', lastName.trim());
      form.append('phone', phone.trim());
      form.append('address', address.trim());
      if (photoFile) form.append('photo', photoFile);
      if (removePhoto) form.append('removePhoto', 'true');

      const res = await fetch('/api/member/profile', { method: 'PATCH', body: form });
      const result = await res.json();

      if (!res.ok) {
        toast.error(result.error || 'Failed to update your profile.');
        return;
      }

      toast.success('Profile updated');
      onUpdated(result.member);
      setEditing(false);
      setPhotoFile(null);
      setPhotoPreview(null);
      setRemovePhoto(false);
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Photo & name card */}
      <div className="lg:col-span-1 bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6 flex flex-col items-center text-center">
        <div className="relative">
          {displayedPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={displayedPhoto}
              alt={`${member.firstName} ${member.lastName}`}
              className="h-28 w-28 rounded-3xl object-cover shadow-lg shadow-primary-500/10"
            />
          ) : (
            <span className="flex h-28 w-28 items-center justify-center rounded-3xl bg-gradient-to-br from-primary-500 to-primary-600 text-white text-3xl font-semibold shadow-lg shadow-primary-500/25">
              {initials || <UserIcon className="w-8 h-8" />}
            </span>
          )}

          {editing && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Change photo"
              aria-label="Change photo"
              className="absolute -bottom-1 -right-1 inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary-500 text-white shadow-lg shadow-primary-500/30 hover:bg-primary-600 transition"
            >
              <PencilIcon className="w-4 h-4" />
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={onPickPhoto}
          />
        </div>

        {editing && (displayedPhoto || member.avatar) && (
          <button
            type="button"
            onClick={() => {
              setRemovePhoto(true);
              setPhotoFile(null);
              setPhotoPreview(null);
            }}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-red-500 hover:underline"
          >
            <TrashIcon className="w-3.5 h-3.5" />
            Remove photo
          </button>
        )}

        {editing ? (
          <div className="w-full mt-5 grid grid-cols-1 gap-3 text-left">
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                First name
              </label>
              <input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent px-3.5 py-2.5 text-sm text-gray-800 dark:text-white/90 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20 dark:focus:border-primary-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                Last name
              </label>
              <input
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent px-3.5 py-2.5 text-sm text-gray-800 dark:text-white/90 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20 dark:focus:border-primary-500"
              />
            </div>
          </div>
        ) : (
          <>
            <h2 className="mt-5 text-lg font-semibold text-dark dark:text-white">
              {member.firstName} {member.lastName}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{member.email}</p>
          </>
        )}

        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400">
          ✅ Active Member
        </span>

        <div className="w-full mt-6 flex gap-2.5">
          {editing ? (
            <>
              <button
                onClick={cancelEditing}
                disabled={saving}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-300 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-primary-500 hover:bg-primary-600 transition text-sm font-medium text-white disabled:opacity-60"
              >
                <CheckMarkIcon className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save'}
              </button>
            </>
          ) : (
            <button
              onClick={startEditing}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-primary-500 hover:bg-primary-600 transition text-sm font-medium text-white"
            >
              <PencilIcon className="w-4 h-4" />
              Edit name &amp; photo
            </button>
          )}
        </div>
      </div>

      {/* Details card */}
      <div className="lg:col-span-2 grid grid-cols-1 gap-6">
        <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6">
          <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
            Contact Details
          </p>

          {editing ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                  Phone number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent px-3.5 py-2.5 text-sm text-gray-800 dark:text-white/90 focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20 dark:focus:border-primary-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                  Address
                </label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={3}
                  placeholder="Your address"
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent px-3.5 py-2.5 text-sm text-gray-800 dark:text-white/90 resize-none focus:border-primary-300 focus:outline-0 focus:ring-3 focus:ring-primary-300/20 dark:focus:border-primary-500"
                />
              </div>
            </div>
          ) : (
            <dl className="space-y-3 text-sm">
              <Row label="Email" value={member.email} />
              <Row label="Phone" value={member.phone || '—'} />
              <Row label="Address" value={member.address || '—'} />
            </dl>
          )}
        </div>

        <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6">
          <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
            Account Details
          </p>
          <dl className="space-y-3 text-sm">
            <Row label="Member ID" value={<span className="font-mono text-xs">{member.id}</span>} />
            <Row label="Member since" value={fmtDate(member.created_at)} />
            <Row
              label="Status"
              value={
                <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400">
                  ✅ Approved
                </span>
              }
            />
          </dl>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-gray-50 dark:border-gray-800/60 pb-2.5">
      <dt className="text-gray-500 dark:text-gray-400 shrink-0">{label}</dt>
      <dd className="text-gray-800 dark:text-white/90 text-right">{value}</dd>
    </div>
  );
}
