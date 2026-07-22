import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllNgos } from '@/lib/ngo/ngo-db';
import { NGO_CATEGORIES } from '@/lib/ngo/categories';

export const metadata: Metadata = {
  title: 'Browse Causes — NGOs on this platform',
  description: 'Explore NGOs by cause: street animals, wildlife, old age homes, education, health, environment and more.',
};

export default function NgoDirectoryPage() {
  const approved = getAllNgos('approved');

  return (
    <main className="dark:bg-dark-primary">
      <section className="wrapper py-16 md:py-20 text-center">
        <span className="mb-3 inline-block select-none rounded-full bg-primary-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">
          Browse by cause
        </span>
        <h1 className="mb-4 text-3xl font-bold text-gray-800 dark:text-white/90 md:text-4xl">
          Every cause gets its own home
        </h1>
        <p className="mx-auto max-w-2xl text-base leading-7 text-gray-500 dark:text-gray-400">
          Each NGO on this platform gets a themed homepage built around what they actually do — from
          street animal rescue to old age homes to tree plantation drives.
        </p>
      </section>

      <section className="wrapper pb-20">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {NGO_CATEGORIES.filter((c) => c.id !== 'other').map((category) => {
            const theme = category.theme;
            const ngosInCategory = approved.filter((n) => n.category === category.id && n.slug);
            return (
              <div
                key={category.id}
                className="group relative overflow-hidden rounded-3xl border border-gray-100 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className={`h-24 bg-gradient-to-br ${theme.gradientFrom} ${theme.gradientTo} flex items-center justify-center text-4xl`}>
                  {category.icon}
                </div>
                <div className="p-5">
                  <h2 className="text-base font-bold text-gray-800 dark:text-white/90">{category.label}</h2>
                  <p className="mt-1.5 text-xs leading-5 text-gray-500 dark:text-gray-400 line-clamp-2">
                    {category.tagline}
                  </p>

                  {ngosInCategory.length === 0 ? (
                    <p className="mt-4 text-xs text-gray-400">No NGOs registered in this category yet.</p>
                  ) : (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {ngosInCategory.slice(0, 3).map((n) => (
                        <Link
                          key={n.id}
                          href={`/ngo/${n.slug}`}
                          className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${theme.softBg} ${theme.accentText} hover:underline`}
                        >
                          {n.ngoName}
                        </Link>
                      ))}
                      {ngosInCategory.length > 3 && (
                        <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                          +{ngosInCategory.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="wrapper pb-20 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Run an NGO and want your own themed homepage?
        </p>
        <Link
          href="/join-ngo"
          className="inline-block select-none rounded-full bg-primary-500 hover:bg-primary-600 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
        >
          Register your NGO
        </Link>
      </section>
    </main>
  );
}
