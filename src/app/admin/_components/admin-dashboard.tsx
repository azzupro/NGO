'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { TrashIcon, LogOutIcon, AttachmentIcon, DownloadIcon, MenuIcon, XIcon } from '@/icons/icons';
import { StatsBar } from '@/app/payment-gateway/components/StatsBar';
import type { Stats, Transaction } from '@/app/payment-gateway/lib/utils';
import WorkersPanel from './workers-panel';
import ResidentsPanel from './residents-panel';
import ExpensesPanel from './expenses-panel';
import AddTransactionModal from './add-transaction-modal';
import CombinedHistoryTable from './combined-history-table';
import NgoRegistrationsPanel from './ngo-registrations-panel';
import Link from 'next/dist/client/link';

export interface Post {
  id: string;
  title: string;
  content: string;
  image: string | null;
  author: string;
  created_at: string;
  updated_at: string;
}

export interface Signup {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  avatar: string | null;
  emailVerified?: boolean;
  created_at: string;
}

type Tab = 'posts' | 'transactions' | 'signups' | 'donations' | 'expenses' | 'workers' | 'residents' | 'ngo-registrations';

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('posts');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Close the mobile drawer whenever the tab changes.
  useEffect(() => {
    setSidebarOpen(false);
  }, [tab]);

  // Posts state
  const [posts, setPosts] = useState<Post[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Transactions state
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [statsLoading, setStatsLoading] = useState(true);
  const [showAddTxn, setShowAddTxn] = useState(false);
  const [donationsRefreshKey, setDonationsRefreshKey] = useState(0);

  // Signups state
  const [signups, setSignups] = useState<Signup[]>([]);
  const [signupsLoading, setSignupsLoading] = useState(true);
  const [deletingSignupId, setDeletingSignupId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch('/api/posts');
      const data = await res.json();
      setPosts(data.posts ?? []);
    } catch {
      toast.error('Failed to load posts');
    } finally {
      setPostsLoading(false);
    }
  }, []);

  const fetchTxns = useCallback(async () => {
    try {
      const res = await fetch('/api/transactions');
      const data = await res.json();
      setTxns(data.transactions ?? []);
    } catch {
      toast.error('Failed to load transactions');
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      setStats(data.stats ?? null);
    } catch {
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const fetchSignups = useCallback(async () => {
    try {
      const res = await fetch('/api/signups');
      const data = await res.json();
      setSignups(data.signups ?? []);
    } catch {
      toast.error('Failed to load signups');
    } finally {
      setSignupsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
    fetchTxns();
    fetchStats();
    fetchSignups();
  }, [fetchPosts, fetchTxns, fetchStats, fetchSignups]);

  const handleRefreshTxns = async () => {
    setRefreshing(true);
    await Promise.all([fetchTxns(), fetchStats()]);
    setRefreshing(false);
  };

  const handleCloseAddTxn = () => {
    setShowAddTxn(false);
    // Pick up any transaction / donation that was just added from inside the modal.
    fetchTxns();
    fetchStats();
    setDonationsRefreshKey((k) => k + 1);
  };

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error('Image must be smaller than 4MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      toast.error('Title and content are required');
      return;
    }

    setUploading(true);
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          author: author.trim() || 'Admin',
          image: imagePreview,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Failed to publish post');
        return;
      }

      toast.success('Post published! It is now live on the home page.');
      setTitle('');
      setContent('');
      setAuthor('');
      setImagePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      fetchPosts();
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this post? This cannot be undone.')) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Failed to delete post');
        return;
      }

      toast.success('Post deleted');
      setPosts((prev) => prev.filter((p) => p.id !== id));
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setDeletingId(null);
    }
  }

  async function handleDeleteSignup(id: string) {
    if (!confirm('Delete this sign up record? This cannot be undone.')) return;

    setDeletingSignupId(id);
    try {
      const res = await fetch(`/api/signups/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Failed to delete sign up record');
        return;
      }

      toast.success('Sign up record deleted');
      setSignups((prev) => prev.filter((s) => s.id !== id));
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setDeletingSignupId(null);
    }
  }

  async function handleExportSignups() {
    setExporting(true);
    try {
      const res = await fetch('/api/signups/export');
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || 'Failed to export sign ups');
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `signups-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Sign ups exported');
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setExporting(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    toast.success('Logged out');
    router.refresh();
  }

  const TABS: { id: Tab; label: string; icon: string; count?: number }[] = [
    { id: 'posts', label: 'Posts', icon: '📝', count: posts.length },
    { id: 'transactions', label: 'Transactions', icon: '💸' },
    { id: 'signups', label: 'Members', icon: '👤', count: signups.length },
    // { id: 'donations', label: 'Donations', icon: '🤝🏻' },
    { id: 'expenses', label: 'Expenses', icon: '🧾' },
    { id: 'workers', label: 'Workers', icon: '🧑‍💼' },
    { id: 'residents', label: 'Residents', icon: '🏠' },
    { id: 'ngo-registrations', label: 'NGO Registrations', icon: '🌐' },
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

        {/* Side navbar */}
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

            <Link
              href="/"
              className="hidden lg:flex items-center gap-3 bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-4 mb-5"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 text-lg shadow-lg shadow-primary-500/25">
                🛠️
              </span>
              <div className="min-w-0">
                <h1 className="text-sm font-semibold text-dark dark:text-white tracking-tight truncate">
                  ASN Admin Panel
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">Control center</p>
              </div>
            </Link>

            <nav className="flex-1 bg-white dark:bg-dark-secondary lg:border border-gray-100 dark:border-gray-800 rounded-2xl lg:shadow-sm p-2 space-y-1 overflow-y-auto">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`w-full flex items-center gap-3 text-sm font-medium px-4 py-3 rounded-xl transition-all duration-200 ${
                    tab === t.id
                      ? 'bg-primary-500 text-white shadow-md shadow-primary-500/25'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <span className="text-base leading-none">{t.icon}</span>
                  <span className="flex-1 text-left">{t.label}</span>
                  {typeof t.count === 'number' && t.count > 0 && (
                    <span
                      className={`inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full text-[11px] font-semibold ${
                        tab === t.id
                          ? 'bg-white/20 text-white'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                      }`}
                    >
                      {t.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>

            <button
              onClick={handleLogout}
              className="hidden lg:inline-flex mt-4 items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400 dark:hover:border-red-500/30 transition-colors"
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
                Manage posts and review transaction history.
              </p>
            </div>
          </div>

          {/* Content */}
          <div key={tab} className="animate-[fadeIn_0.35s_ease]">
        {tab === 'posts' ? (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Upload form */}
            <div className="lg:col-span-2">
              <form
                onSubmit={handleUpload}
                className="relative overflow-hidden bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow p-5 sm:p-6 lg:sticky lg:top-[100px]"
              >
                <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600" />

                <div className="flex items-center justify-between mb-4">
                  <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Upload New Post
                  </p>
                  <span className="text-lg">✍️</span>
                </div>

                <div className="grid gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Title
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Post title"
                      disabled={uploading}
                      className="h-12 w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-400 focus:outline-0 focus:ring-3 focus:ring-primary-300/20 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Author (optional)
                    </label>
                    <input
                      type="text"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="Admin"
                      disabled={uploading}
                      className="h-12 w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-400 focus:outline-0 focus:ring-3 focus:ring-primary-300/20 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Content
                    </label>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Write the post content..."
                      rows={6}
                      disabled={uploading}
                      className="w-full rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-3 text-sm text-gray-800 dark:text-white/90 dark:bg-transparent placeholder:text-gray-400 focus:border-primary-400 focus:outline-0 focus:ring-3 focus:ring-primary-300/20 resize-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Image (optional)
                    </label>

                    {imagePreview ? (
                      <div className="relative group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full h-40 object-cover rounded-xl border border-gray-100 dark:border-gray-800"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploading}
                          className="absolute inset-0 flex items-center justify-center gap-2 rounded-xl bg-black/0 group-hover:bg-black/50 text-white text-sm font-medium opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <AttachmentIcon className="w-4 h-4" />
                          Change image
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="w-full flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl py-6 text-sm text-gray-500 dark:text-gray-400 hover:border-primary-400 hover:text-primary-500 hover:bg-primary-50/50 dark:hover:bg-primary-500/5 transition-colors"
                      >
                        <AttachmentIcon className="w-5 h-5" />
                        Choose image
                      </button>
                    )}

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={uploading}
                    className="bg-primary-500 hover:bg-primary-600 active:scale-[0.99] transition-all py-3 px-6 w-full font-medium text-white text-sm rounded-full disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {uploading && (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    )}
                    {uploading ? 'Publishing...' : 'Publish Post'}
                  </button>
                </div>
              </form>
            </div>

            {/* Posts list */}
            <div className="lg:col-span-3">
              <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Published Posts
                  </p>
                  <span className="text-[11px] font-medium text-gray-400">
                    {posts.length} total
                  </span>
                </div>

                {postsLoading ? (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {[...Array(4)].map((_, i) => (
                      <div
                        key={i}
                        className="h-52 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse"
                      />
                    ))}
                  </div>
                ) : posts.length === 0 ? (
                  <div className="text-center py-16 text-gray-400">
                    <div className="text-4xl mb-3">🗒️</div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      No posts yet
                    </p>
                    <p className="text-xs select-none mt-1">Publish your first one using the form.</p>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {posts.map((post) => (
                      <div
                        key={post.id}
                        className="group border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden flex flex-col hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
                      >
                        {post.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={post.image}
                            alt={post.title}
                            className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-36 flex items-center justify-center bg-gray-50 dark:bg-gray-800/60 text-3xl text-gray-300">
                            📝
                          </div>
                        )}
                        <div className="p-4 flex flex-col flex-1">
                          <h3 className="font-semibold text-dark dark:text-white text-sm line-clamp-1">
                            {post.title}
                          </h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2 flex-1">
                            {post.content}
                          </p>
                          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50 dark:border-gray-800/60">
                            <span className="text-[11px] text-gray-400">
                              {post.author} · {new Date(post.created_at).toLocaleDateString()}
                            </span>
                            <button
                              onClick={() => handleDelete(post.id)}
                              disabled={deletingId === post.id}
                              title="Delete post"
                              aria-label="Delete post"
                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition disabled:opacity-50"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : tab === 'transactions' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-3 flex items-center justify-between gap-3 flex-wrap">
              <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Transactions &amp; Donations Overview
              </p>
              <button
                onClick={() => setShowAddTxn(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-primary-500 hover:bg-primary-600 active:scale-[0.98] transition-all duration-300 text-sm font-medium text-white shadow-sm hover:shadow-lg hover:-translate-y-0.5 shrink-0"
              >
                <span className="text-base leading-none">＋</span>
                Record Donation
              </button>
            </div>
            <div className="lg:col-span-3">
              <StatsBar stats={stats} loading={statsLoading} />
            </div>
            {/* Payment transaction history and donation history merged into one
                responsive table, with a single "download all" Excel export. */}
            <div className="lg:col-span-3">
              <CombinedHistoryTable
                transactions={txns}
                onRefresh={handleRefreshTxns}
                refreshing={refreshing}
                refreshKey={donationsRefreshKey}
              />
            </div>
          </div>
        ) : tab === 'signups' ? (
          <div className="bg-white dark:bg-dark-secondary border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Verified Members
              </p>
              <button
                onClick={handleExportSignups}
                disabled={exporting || signups.length === 0}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-primary-500 hover:bg-primary-600 active:scale-[0.98] transition-all text-sm font-medium text-white disabled:opacity-50 shrink-0"
              >
                <DownloadIcon className="w-4 h-4" />
                {exporting ? 'Exporting...' : 'Export to Excel'}
              </button>
            </div>

            {signupsLoading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="h-11 rounded-lg bg-gray-100 dark:bg-gray-800 animate-pulse"
                  />
                ))}
              </div>
            ) : signups.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <div className="text-4xl mb-3">🗒️</div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  No sign ups yet
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto -mx-1 px-1">
                <table className="w-full text-sm border-separate border-spacing-0">
                  <thead>
                    <tr className="text-left text-gray-500 dark:text-gray-400">
                      <th className="py-2.5 pr-4 font-medium sticky top-0 bg-white dark:bg-dark-secondary border-b border-gray-100 dark:border-gray-800">
                        Name
                      </th>
                      <th className="py-2.5 pr-4 font-medium sticky top-0 bg-white dark:bg-dark-secondary border-b border-gray-100 dark:border-gray-800">
                        Email
                      </th>
                      <th className="py-2.5 pr-4 font-medium sticky top-0 bg-white dark:bg-dark-secondary border-b border-gray-100 dark:border-gray-800">
                        Signed Up
                      </th>
                      <th className="py-2.5 pr-4 font-medium text-right sticky top-0 bg-white dark:bg-dark-secondary border-b border-gray-100 dark:border-gray-800">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {signups.map((s, i) => (
                      <tr
                        key={s.id}
                        className={`text-dark dark:text-white/90 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors ${
                          i % 2 === 1 ? 'bg-gray-50/50 dark:bg-white/[0.02]' : ''
                        }`}
                      >
                        <td className="py-3 pr-4 border-b border-gray-50 dark:border-gray-800/60">
                          <div className="flex items-center gap-2.5">
                            {s.avatar ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={s.avatar}
                                alt=""
                                className="h-7 w-7 shrink-0 rounded-full object-cover"
                              />
                            ) : (
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-500/15 text-[11px] font-semibold text-primary-600 dark:text-primary-400">
                                {s.firstName?.[0]?.toUpperCase()}
                                {s.lastName?.[0]?.toUpperCase()}
                              </span>
                            )}
                            <span className="whitespace-nowrap">
                              {s.firstName} {s.lastName}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-gray-500 dark:text-gray-400 border-b border-gray-50 dark:border-gray-800/60">
                          {s.email}
                        </td>
                        <td className="py-3 pr-4 text-gray-500 dark:text-gray-400 whitespace-nowrap border-b border-gray-50 dark:border-gray-800/60">
                          {new Date(s.created_at).toLocaleString()}
                        </td>
                        <td className="py-3 pr-4 text-right border-b border-gray-50 dark:border-gray-800/60">
                          <div className="flex items-center justify-end gap-1.5">
                            <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400 whitespace-nowrap">
                              ✅ Verified
                            </span>
                            <button
                              onClick={() => handleDeleteSignup(s.id)}
                              disabled={deletingSignupId === s.id}
                              title="Delete sign up"
                              aria-label="Delete sign up"
                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition disabled:opacity-50"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        // ) : tab === 'donations' ? (
        //   <DonationsPanel />
        ) : tab === 'expenses' ? (
          <ExpensesPanel />
        ) : tab === 'workers' ? (
          <WorkersPanel />
        ) : tab === 'residents' ? (
          <ResidentsPanel />
        ) : (
          <NgoRegistrationsPanel />
        )}
          </div>
        </div>
      </div>

      <AddTransactionModal isOpen={showAddTxn} onClose={handleCloseAddTxn} />
    </div>
  );
}