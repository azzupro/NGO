'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { LogOutIcon, MenuIcon, XIcon } from '@/icons/icons';
import type { PublicNgoRecord } from '@/lib/ngo/ngo-db';
import { getCategoryMeta } from '@/lib/ngo/categories';
import AnimalsPanel from './animals-panel';
import EldersPanel from './elders-panel';
import BeneficiariesPanel from './beneficiaries-panel';

type Tab = 'overview' | 'records' | 'profile';

export default function NgoDashboard({ ngo }: { ngo: PublicNgoRecord }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const category = getCategoryMeta(ngo.category);
  const theme = category.theme;

  // Close the mobile drawer whenever the tab changes.
  useEffect(() => {
    setSidebarOpen(false);
  }, [tab]);

  async function handleLogout() {
    await fetch('/api/ngo/logout', { method: 'POST' });
    toast.success('Logged out');
    router.refresh();
  }

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'records', label: category.beneficiaryLabel, icon: category.icon },
    { id: 'profile', label: 'Profile & Documents', icon: '📁' },
  ];

  const activeTab = TABS.find((t) => t.id === tab)!;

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
          <span className="text-base leading-none">{activeTab.icon}</span>
          <p className="text-base font-semibold text-dark dark:text-white truncate">{activeTab.label}</p>
        </div>
        <button
          onClick={handleLogout}
          aria-label="Logout"
          className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300"
        >
          <LogOutIcon className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
        {/* Sidebar backdrop (mobile) */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Side navbar — themed to this NGO's category */}
        <aside
          className={`fixed z-50 inset-y-0 left-0 w-72 lg:w-64 lg:static lg:z-auto shrink-0 bg-white dark:bg-dark-secondary lg:bg-transparent dark:lg:bg-transparent transform transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="h-full lg:h-auto lg:sticky lg:top-[100px] flex flex-col p-5 lg:p-0">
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
                <span
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${theme.gradientFrom} ${theme.gradientTo} text-2xl shadow-lg ${theme.glow}`}
                >
                  {category.icon}
                </span>
                <h2 className="mt-3 text-base font-semibold text-dark dark:text-white truncate max-w-full">
                  {ngo.ngoName}
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-full">
                  {category.label}
                </p>
                <span className={`mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full ${theme.softBg} ${theme.accentText}`}>
                  ✅ Verified NGO
                </span>
              </div>
            </div>

            <nav className="flex-1 bg-white dark:bg-dark-secondary lg:border border-gray-100 dark:border-gray-800 rounded-2xl lg:shadow-sm p-2 space-y-1">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`w-full flex items-center gap-3 text-sm font-medium px-4 py-3 rounded-xl transition-all duration-200 ${
                    tab === t.id
                      ? `bg-gradient-to-r ${theme.gradientFrom} ${theme.gradientTo} text-white shadow-md ${theme.glow}`
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <span className="text-base leading-none">{t.icon}</span>
                  {t.label}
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
                {activeTab.label}
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                {ngo.ngoName} · {category.label}
              </p>
            </div>
          </div>

          <div key={tab} className="animate-[fadeIn_0.35s_ease]">
            {tab === 'overview' ? (
              <OverviewTab ngo={ngo} />
            ) : tab === 'records' ? (
              category.panel === 'animals' ? (
                <AnimalsPanel />
              ) : category.panel === 'elders' ? (
                <EldersPanel />
              ) : (
                <BeneficiariesPanel label={category.beneficiaryLabel} />
              )
            ) : (
              <ProfileTab ngo={ngo} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function OverviewTab({ ngo }: { ngo: PublicNgoRecord }) {
  const category = getCategoryMeta(ngo.category);
  const theme = category.theme;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
      <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6 sm:col-span-2">
        <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          Welcome back 👋
        </p>
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">{ngo.ngoName}</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
          {ngo.description || `Manage your ${category.beneficiaryLabel.toLowerCase()} and keep your records up to date.`}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400">
            ✅ Verified &amp; Approved
          </span>
          <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full ${theme.softBg} ${theme.accentText}`}>
            {category.icon} {category.label}
          </span>
        </div>
      </div>

      <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6">
        <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          Public page
        </p>
        {ngo.slug ? (
          <>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
              Your live, themed homepage — share it with donors and volunteers:
            </p>
            <Link
              href={`/ngo/${ngo.slug}`}
              target="_blank"
              className={`text-sm font-mono bg-gray-50 dark:bg-gray-800 rounded-lg px-3 py-2 block ${theme.accentText} break-all hover:underline`}
            >
              /ngo/{ngo.slug}
            </Link>
          </>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Your public page link will appear here once your NGO is approved.
          </p>
        )}
      </div>
    </div>
  );
}

function ProfileTab({ ngo }: { ngo: PublicNgoRecord }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6">
        <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
          Organization Details
        </p>
        <dl className="space-y-3 text-sm">
          <Row label="Registration No." value={ngo.registrationNumber} />
          <Row label="Contact Person" value={ngo.contactPerson} />
          <Row label="Email" value={ngo.email} />
          <Row label="Phone" value={ngo.phone} />
          <Row label="Address" value={`${ngo.address}${ngo.city ? `, ${ngo.city}` : ''}${ngo.state ? `, ${ngo.state}` : ''}`} />
          {ngo.website && (
            <Row
              label="Website"
              value={
                <Link href={ngo.website} target="_blank" className="text-primary-500 hover:underline">
                  {ngo.website}
                </Link>
              }
            />
          )}
          <Row label="Established" value={ngo.yearEstablished || '—'} />
        </dl>
      </div>

      <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6">
        <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
          Submitted Documents
        </p>
        <div className="space-y-2.5">
          {ngo.documents.length === 0 && <p className="text-sm text-gray-400">No documents on file.</p>}
          {ngo.documents.map((doc) => (
            <Link
              key={doc.key}
              href={doc.url}
              target="_blank"
              className="flex items-center justify-between gap-3 border border-gray-100 dark:border-gray-800 rounded-xl px-4 py-3 text-sm hover:border-primary-300 transition"
            >
              <span className="text-gray-700 dark:text-gray-300">{doc.label}</span>
              <span className="text-primary-500 text-xs font-medium shrink-0">View</span>
            </Link>
          ))}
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
