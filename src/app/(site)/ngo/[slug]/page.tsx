import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getNgoBySlug, getAllNgos } from '@/lib/ngo/ngo-db';
import { getCategoryMeta } from '@/lib/ngo/categories';
import { getAllAnimalsForNgo } from '@/lib/ngo/animals-db';
import { getAllEldersForNgo } from '@/lib/ngo/elders-db';
import { getAllBeneficiariesForNgo } from '@/lib/ngo/beneficiaries-db';

interface PageProps {
  params: Promise<{ slug: string }>;
}

interface GalleryItem {
  id: string;
  name: string;
  photo: string | null;
  subtitle: string;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const ngo = getNgoBySlug(slug);
  if (!ngo || ngo.status !== 'approved') return {};
  const category = getCategoryMeta(ngo.category);
  return {
    title: `${ngo.ngoName} — ${category.label}`,
    description: ngo.description || category.heroCopy,
  };
}

function galleryFor(ngoId: string, panel: 'animals' | 'elders' | 'beneficiaries'): GalleryItem[] {
  if (panel === 'animals') {
    return getAllAnimalsForNgo(ngoId)
      .slice(0, 6)
      .map((a) => ({ id: a.id, name: a.name, photo: a.photo, subtitle: [a.species, a.adoptionStatus].filter(Boolean).join(' · ') }));
  }
  if (panel === 'elders') {
    return getAllEldersForNgo(ngoId)
      .slice(0, 6)
      .map((e) => ({ id: e.id, name: e.name, photo: e.photo, subtitle: [e.roomNo ? `Room ${e.roomNo}` : null, e.healthCondition].filter(Boolean).join(' · ') }));
  }
  return getAllBeneficiariesForNgo(ngoId)
    .slice(0, 6)
    .map((b) => ({ id: b.id, name: b.name, photo: b.photo, subtitle: [b.status, b.gender].filter(Boolean).join(' · ') }));
}

function recordCountFor(ngoId: string, panel: 'animals' | 'elders' | 'beneficiaries'): number {
  if (panel === 'animals') return getAllAnimalsForNgo(ngoId).length;
  if (panel === 'elders') return getAllEldersForNgo(ngoId).length;
  return getAllBeneficiariesForNgo(ngoId).length;
}

export default async function NgoPublicPage({ params }: PageProps) {
  const { slug } = await params;
  const ngo = getNgoBySlug(slug);
  if (!ngo || ngo.status !== 'approved') notFound();

  const category = getCategoryMeta(ngo.category);
  const theme = category.theme;
  const recordCount = recordCountFor(ngo.id, category.panel);
  const gallery = galleryFor(ngo.id, category.panel);

  const otherNgos = getAllNgos('approved')
    .filter((n) => n.slug && n.slug !== ngo.slug)
    .slice(0, 6);

  return (
    <main className="dark:bg-dark-primary">
      {/* Hero — themed & worded to this NGO's category */}
      <section className={`relative overflow-hidden bg-gradient-to-br ${theme.gradientFrom} ${theme.gradientTo}`}>
        <div className="wrapper py-16 md:py-24 relative">
          <span className="mb-4 inline-block select-none rounded-full bg-white/15 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
            {category.icon} {category.label}
          </span>
          <h1 className="mb-4 max-w-3xl text-3xl font-bold leading-tight text-white md:text-5xl">
            {ngo.ngoName}
          </h1>
          <p className="mb-8 max-w-2xl text-base leading-7 text-white/90 md:text-lg">
            {ngo.description || category.heroCopy}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/create-account"
              className="inline-block select-none rounded-full bg-white px-6 py-3 text-sm font-semibold text-gray-900 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
            >
              {category.ctaPrimaryLabel}
            </Link>
            <Link
              href="/contact"
              className="inline-block select-none rounded-full border border-white/60 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10"
            >
              {category.ctaSecondaryLabel}
            </Link>
            <Link
              href={`/pricing?ngo=${encodeURIComponent(ngo.slug ?? '')}&ngoName=${encodeURIComponent(ngo.ngoName)}`}
              className="inline-block select-none rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-emerald-600 hover:shadow-lg"
            >
              Donate Now
            </Link>
          </div>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-10 text-[220px] opacity-10 select-none">
          {theme.heroImage}
        </div>
      </section>

      {/* Category story */}
      <section className="wrapper py-14 md:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-4 text-2xl font-bold text-gray-800 dark:text-white/90 md:text-3xl">
            {category.heroHeadline}
          </h2>
          <p className="text-base leading-7 text-gray-500 dark:text-gray-400">{category.heroCopy}</p>
        </div>
      </section>

      {/* Category-specific focus areas — this is what makes each category's page distinct */}
      <section className="wrapper pb-14 md:pb-16">
        <div className="mx-auto max-w-5xl">
          <div className="mb-8 text-center">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 md:text-2xl">{category.sectionTitle}</h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{category.sectionIntro}</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {category.focusPoints.map((f) => (
              <div
                key={f.title}
                className={`rounded-2xl border ${theme.accentBorder} bg-white dark:bg-white/5 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md`}
              >
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${theme.softBg} text-xl mb-3`}>
                  {f.icon}
                </span>
                <h4 className="text-sm font-semibold text-gray-800 dark:text-white/90 mb-1.5">{f.title}</h4>
                <p className="text-xs leading-5 text-gray-500 dark:text-gray-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Snapshot stats */}
      <section className="wrapper pb-14 md:pb-16">
        <div className="mx-auto grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
          <div className={`rounded-3xl border ${theme.accentBorder} ${theme.softBg} px-6 py-8 text-center shadow-sm`}>
            <p className={`text-3xl font-extrabold tracking-tight ${theme.accentText} md:text-4xl`}>{recordCount}</p>
            <p className="mt-2 text-sm font-medium text-gray-600 dark:text-gray-300">
              {category.beneficiaryLabel} currently supported
            </p>
          </div>
          <div className={`rounded-3xl border ${theme.accentBorder} ${theme.softBg} px-6 py-8 text-center shadow-sm`}>
            <p className={`text-3xl font-extrabold tracking-tight ${theme.accentText} md:text-4xl`}>
              {ngo.yearEstablished || '—'}
            </p>
            <p className="mt-2 text-sm font-medium text-gray-600 dark:text-gray-300">Established</p>
          </div>
          <div className={`rounded-3xl border ${theme.accentBorder} ${theme.softBg} px-6 py-8 text-center shadow-sm`}>
            <p className={`text-3xl font-extrabold tracking-tight ${theme.accentText} md:text-4xl`}>
              {ngo.city || ngo.state || '—'}
            </p>
            <p className="mt-2 text-sm font-medium text-gray-600 dark:text-gray-300">Based in</p>
          </div>
        </div>
      </section>

      {/* Live gallery strip — pulled from this NGO's real records */}
      <section className="wrapper pb-14 md:pb-16">
        <div className="mx-auto max-w-5xl">
          <h3 className="mb-6 text-xl font-bold text-gray-800 dark:text-white/90 md:text-2xl">{category.galleryLabel}</h3>
          {gallery.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 dark:border-gray-800 px-6 py-12 text-center text-sm text-gray-400">
              {category.galleryEmptyCopy}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {gallery.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl border border-gray-100 dark:border-white/10 bg-white dark:bg-white/5 overflow-hidden shadow-sm"
                >
                  {g.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={g.photo} alt={g.name} className="h-24 w-full object-cover" />
                  ) : (
                    <div className={`h-24 w-full flex items-center justify-center text-3xl ${theme.softBg}`}>
                      {category.icon}
                    </div>
                  )}
                  <div className="p-3">
                    <p className="text-xs font-semibold text-gray-800 dark:text-white/90 truncate">{g.name}</p>
                    {g.subtitle && (
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">{g.subtitle}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Contact / details */}
      <section className="wrapper pb-16">
        <div className="mx-auto max-w-3xl rounded-3xl border border-gray-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5 md:p-8">
          <h3 className="mb-4 text-xl font-bold text-gray-800 dark:text-white/90">Get in touch</h3>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="flex items-start justify-between gap-4 border-b border-gray-50 pb-2.5 dark:border-gray-800/60">
              <dt className="shrink-0 text-gray-500 dark:text-gray-400">Contact person</dt>
              <dd className="text-right text-gray-800 dark:text-white/90">{ngo.contactPerson}</dd>
            </div>
            <div className="flex items-start justify-between gap-4 border-b border-gray-50 pb-2.5 dark:border-gray-800/60">
              <dt className="shrink-0 text-gray-500 dark:text-gray-400">Phone</dt>
              <dd className="text-right text-gray-800 dark:text-white/90">{ngo.phone}</dd>
            </div>
            {ngo.website && (
              <div className="flex items-start justify-between gap-4 border-b border-gray-50 pb-2.5 dark:border-gray-800/60 sm:col-span-2">
                <dt className="shrink-0 text-gray-500 dark:text-gray-400">Website</dt>
                <dd className="text-right">
                  <Link href={ngo.website} target="_blank" className={`${theme.accentText} hover:underline`}>
                    {ngo.website}
                  </Link>
                </dd>
              </div>
            )}
            <div className="flex items-start justify-between gap-4 pb-2.5 sm:col-span-2">
              <dt className="shrink-0 text-gray-500 dark:text-gray-400">Address</dt>
              <dd className="text-right text-gray-800 dark:text-white/90">
                {ngo.address}
                {ngo.city ? `, ${ngo.city}` : ''}
                {ngo.state ? `, ${ngo.state}` : ''}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Other NGOs on the platform */}
      {otherNgos.length > 0 && (
        <section className="wrapper pb-16">
          <div className="mb-8 text-center">
            <span className="mb-2 inline-block text-xs font-semibold uppercase tracking-widest text-primary-600 dark:text-primary-400">
              Keep exploring
            </span>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white/90">Other causes on this platform</h2>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {otherNgos.map((n) => {
              const cat = getCategoryMeta(n.category);
              return (
                <Link
                  key={n.id}
                  href={`/ngo/${n.slug}`}
                  className="group relative select-none rounded-full border border-gray-300 bg-white/60 px-5 py-2.5 text-sm font-medium text-gray-700 backdrop-blur-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-transparent hover:text-white hover:shadow-lg dark:border-white/15 dark:bg-white/5 dark:text-white/80"
                >
                  <span
                    className={`absolute inset-0 -z-10 scale-x-0 rounded-full bg-gradient-to-r ${cat.theme.gradientFrom} ${cat.theme.gradientTo} transition-transform duration-300 ease-out group-hover:scale-x-100`}
                  />
                  {cat.icon} {n.ngoName}
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
