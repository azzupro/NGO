import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/*  Duplicated from src/components/sections/tools-tab.tsx so this      */
/*  route stays self-contained. Keep both copies in sync if you edit   */
/*  copy or numbers.                                                   */
/* ------------------------------------------------------------------ */

interface InitiativeStat {
  label: string;
  value: number;
  suffix?: string;
}

interface Initiative {
  id: string;
  slug: string;
  label: string;
  lightImage: string;
  darkImage: string;
  title: string;
  tagline: string;
  description: string;
  fullDescription: string[];
  focusAreas: string[];
  stats: InitiativeStat[];
}

const orgStats: InitiativeStat[] = [
  { label: 'Cities & Villages Reached', value: 180, suffix: '+' },
  { label: 'Trees Planted', value: 25000, suffix: '+' },
  { label: 'Volunteers Onboard', value: 640, suffix: '+' },
  { label: 'Lives Impacted', value: 52000, suffix: '+' },
];

const initiatives: Initiative[] = [
  {
    id: 'text',
    slug: 'project-sudhaar',
    label: 'Project Sudhaar',
    lightImage: '/images/tab-image/tab-image-1.jpg',
    darkImage: '/images/tab-image/tab-image-1-dark.jpg',
    title: 'Building Stronger Communities, Creating Lasting Change',
    tagline: 'Education, cleanliness, and empowerment at the grassroots.',
    description:
      'Project Sudhaar aims to improve communities through education, awareness, cleanliness, and empowerment initiatives. By working together with local communities, we strive to create meaningful and sustainable change that enhances lives and builds a brighter future.',
    fullDescription: [
      'Project Sudhaar is our flagship community-development effort, built on a simple belief: lasting change happens when a community leads its own transformation. Rather than arriving with a fixed plan, our volunteers spend time listening — mapping local needs before a single program is designed.',
      'From there, the work spans four fronts: cleanliness drives that restore public spaces, awareness campaigns on health and civic rights, adult literacy circles, and livelihood workshops that help residents build a second source of income. Every program is co-run with a local committee, so the knowledge and momentum stay in the community long after our team moves to the next village.',
      'What sets Sudhaar apart is follow-through. We return to every site on a quarterly cycle to measure what stuck, fix what didn\u2019t, and hand over full ownership once a community can sustain the work on its own.',
    ],
    focusAreas: [
      'Neighborhood cleanliness and waste-management drives',
      'Public health and civic-rights awareness campaigns',
      'Adult literacy and basic-numeracy circles',
      'Livelihood and micro-skilling workshops',
    ],
    stats: [
      { label: 'Villages Adopted', value: 64, suffix: '+' },
      { label: 'Cleanliness Drives Run', value: 210, suffix: '+' },
      { label: 'Adults in Literacy Circles', value: 3200, suffix: '+' },
    ],
  },
  {
    id: 'image',
    slug: 'project-gyaan',
    label: 'Project Gyaan',
    lightImage: '/images/tab-image/tab-image-2.jpg',
    darkImage: '/images/tab-image/tab-image-2-dark.jpg',
    title: 'Empowering Minds Through Education',
    tagline: 'Study materials, mentorship, and classrooms that stay open.',
    description:
      'Project Gyaan focuses on providing educational support, study materials, mentorship, and learning opportunities to students in need. By promoting knowledge and equal access to education, we aim to empower the next generation of leaders and changemakers.',
    fullDescription: [
      'Project Gyaan exists to close the gap between a child\u2019s potential and their access to a classroom. In many of the villages we work in, the nearest well-resourced school is hours away, and dropping out by age twelve is common, especially for girls.',
      'We run after-school learning centers staffed by trained local mentors, supply free textbooks and stationery at the start of every academic year, and pair older students with volunteer tutors for one-on-one support in math and English. Scholarships cover school fees and transport for students who would otherwise be pulled out to work.',
      'Every center tracks attendance and learning outcomes, not just enrollment, so we know the program is actually raising literacy and pass rates, not just handing out supplies.',
    ],
    focusAreas: [
      'After-school learning centers with trained local mentors',
      'Free textbooks, stationery, and school-readiness kits',
      'One-on-one volunteer tutoring in math and English',
      'Scholarships covering fees and transport',
    ],
    stats: [
      { label: 'Students Supported', value: 4800, suffix: '+' },
      { label: 'Learning Centers Running', value: 38, suffix: '+' },
      { label: 'Scholarships Awarded', value: 950, suffix: '+' },
    ],
  },
  {
    id: 'code',
    slug: 'project-muskaan',
    label: 'Project Muskaan',
    lightImage: '/images/tab-image/tab-image-3.jpg',
    darkImage: '/images/tab-image/tab-image-3-dark.jpg',
    title: 'Bringing Smiles, Spreading Hope',
    tagline: 'Care, nutrition, and play for children who need it most.',
    description:
      'Project Muskaan focuses on improving the lives of children through education, care, support, and community programs. By spreading joy and creating opportunities, we aim to build brighter futures filled with hope and happiness.',
    fullDescription: [
      'Project Muskaan looks after the parts of childhood that get overlooked when a family is focused on survival: nutrition, medical care, and simply the chance to play. We work with children in shelters, slum clusters, and roadside settlements where school enrollment alone doesn\u2019t solve the deeper problem.',
      'Weekly health camps screen for malnutrition and common illnesses and connect families to free treatment. Community kitchens provide a hot, balanced meal on program days, and our recreation vans bring books, art supplies, and sports equipment to children who rarely get unstructured playtime.',
      'We also run counseling sessions for children who have faced abuse or neglect, working alongside child-welfare committees to make sure every case gets proper follow-up, not just a one-time visit.',
    ],
    focusAreas: [
      'Weekly health and nutrition screening camps',
      'Community kitchens and hot-meal programs',
      'Mobile recreation vans with books, art, and sports kits',
      'Child counseling in partnership with welfare committees',
    ],
    stats: [
      { label: 'Children Supported', value: 6100, suffix: '+' },
      { label: 'Health Camps Held', value: 145, suffix: '+' },
      { label: 'Meals Served', value: 82000, suffix: '+' },
    ],
  },
  {
    id: 'video',
    slug: 'project-go-green',
    label: 'Project Go Green',
    lightImage: '/images/tab-image/tab-image-4.jpg',
    darkImage: '/images/tab-image/tab-image-4-dark.jpg',
    title: 'Planting Today for a Greener Tomorrow',
    tagline: 'Tree plantation and environmental awareness, block by block.',
    description:
      'Project Go Green promotes environmental conservation through tree plantation, awareness programs, and sustainable practices. Together, we can build greener communities and protect our planet for future generations.',
    fullDescription: [
      'Project Go Green is our environmental arm, built around one measurable outcome: more trees standing five years from now than today. Plantation drives are chosen by soil and water surveys, not convenience, and every sapling is registered and tracked through a two-year survival period.',
      'Alongside plantation, we run awareness workshops in schools and residential communities on waste segregation, water conservation, and reducing single-use plastic. Local youth groups are trained as "green captains" who take ownership of a plantation site and report on its health every season.',
      'Where possible, we plant native, fruit-bearing, or fodder species so the trees also support the local economy, not just the canopy.',
    ],
    focusAreas: [
      'Native and fruit-bearing tree plantation drives',
      'Two-year sapling survival tracking',
      'School and community waste & water-conservation workshops',
      'Local "green captain" training program',
    ],
    stats: [
      { label: 'Trees Planted', value: 25000, suffix: '+' },
      { label: 'Plantation Sites', value: 92, suffix: '+' },
      { label: 'Green Captains Trained', value: 310, suffix: '+' },
    ],
  },
  {
    id: 'email',
    slug: 'project-nirmaan',
    label: 'Project Nirmaan',
    lightImage: '/images/tab-image/tab-image-5.jpg',
    darkImage: '/images/tab-image/tab-image-5-dark.jpg',
    title: 'Building Strong Foundations for a Better Tomorrow',
    tagline: 'Skill-building and livelihoods that make communities self-reliant.',
    description:
      'Project Nirmaan focuses on community development, skill-building, and empowerment initiatives that help individuals become self-reliant and create lasting positive change in society.',
    fullDescription: [
      'Project Nirmaan is about building capacity that outlasts our involvement. We run vocational training in tailoring, computer literacy, and basic entrepreneurship, aimed mainly at women and young adults who want an independent source of income.',
      'Every training batch ends with a placement or micro-enterprise push: partner employers for job-ready graduates, and seed kits plus mentorship for those starting their own small business. Self-help groups formed during training continue meeting long after the formal course ends, giving members a support network and access to pooled savings.',
      'We measure Nirmaan not by how many people attended a workshop, but by how many are still earning independently a year later.',
    ],
    focusAreas: [
      'Vocational training in tailoring, digital literacy, and trades',
      'Basic entrepreneurship and financial-literacy coaching',
      'Job placement partnerships and micro-enterprise seed kits',
      'Ongoing self-help groups and pooled savings circles',
    ],
    stats: [
      { label: 'People Trained', value: 2700, suffix: '+' },
      { label: 'Self-Help Groups Formed', value: 118, suffix: '+' },
      { label: 'Graduates Placed or Self-Employed', value: 1900, suffix: '+' },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Route setup                                                        */
/* ------------------------------------------------------------------ */

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return initiatives.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const initiative = initiatives.find((item) => item.slug === slug);
  if (!initiative) return {};
  return {
    title: `${initiative.label} — ${initiative.title}`,
    description: initiative.description,
  };
}

/* ------------------------------------------------------------------ */
/*  Page                                                                */
/* ------------------------------------------------------------------ */

export default async function InitiativeDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const initiative = initiatives.find((item) => item.slug === slug);
  if (!initiative) notFound();

  return (
    <main className="dark:bg-dark-primary">



      {/* Hero */}
      <style>{`
  @keyframes fadeInUp {
    0% { opacity: 0; transform: translateY(10px); }
    100% { opacity: 1; transform: translateY(0); }
  }
`}</style>
{/* Other initiatives */}
<section className="wrapper pb-5 pt-4">
  <Link
    href="/"
    className="bottom-0 inline-flex select-none items-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400"
  >
    ← Go Back to Initiatives
  </Link>
  <div className="mb-5 border-gray-200 pt-5 text-center dark:border-white/10">
    <span className="mb-2 inline-block text-xs font-semibold uppercase tracking-widest text-primary-600 dark:text-primary-400">
      Keep exploring
    </span>
    <h2 className="text-2xl font-bold text-gray-800 dark:text-white/90">
      Explore our other initiatives
    </h2>
  </div>

  <div className="flex flex-wrap justify-center gap-3">
    {initiatives
      .filter((item) => item.slug !== initiative.slug)
      .map((item, index) => (
        <Link
          key={item.slug}
          href={`/initiatives/${item.slug}`}
          style={{
            animation: "fadeInUp 0.45s ease-out forwards",
            animationDelay: `${index * 70}ms`,
            opacity: 0,
          }}
          className="group relative select-none rounded-full border border-gray-300 bg-white/60 px-5 py-2.5 text-sm font-medium text-gray-700 backdrop-blur-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-transparent hover:text-white hover:shadow-lg hover:shadow-primary-500/25 dark:border-white/15 dark:bg-white/5 dark:text-white/80"
        >
          <span className="absolute inset-0 -z-10 scale-x-0 rounded-full bg-gradient-to-r from-primary-500 to-primary-600 transition-transform duration-300 ease-out group-hover:scale-x-100" />
          {item.label}
        </Link>
      ))}
  </div>
</section>
{/* Hero */}
<section className="wrapper pb-5 pt-5 md:pt-20">
  <div className="grid gap-10 md:grid-cols-2 md:items-center md:gap-14">
    <div className="animate-fade-up">
      <span className="mb-3 inline-block select-none rounded-full bg-primary-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">
        {initiative.label}
      </span>
      <h1 className="mb-4 text-3xl font-bold leading-tight text-gray-800 dark:text-white/90 md:text-4xl">
        {initiative.title}
      </h1>
      <p className="mb-6 text-base leading-7 text-gray-500 dark:text-gray-400">
        {initiative.tagline}
      </p>
      <Link
        href="/member-dashboard"
        className="inline-block select-none rounded-full bg-primary-500 px-6 py-3 text-sm font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-600 hover:shadow-lg"
      >
        Get involved
      </Link>
    </div>

    <div className="tab-img-bg animate-fade-up overflow-hidden rounded-4xl p-4">
      <div className="tab-img-overlay overflow-hidden rounded-2xl">
        <Image
          src={initiative.lightImage}
          alt={initiative.label}
          width={640}
          height={420}
          className="w-full rounded-2xl object-cover dark:hidden"
          priority
        />
        <Image
          src={initiative.darkImage}
          alt={initiative.label}
          width={640}
          height={420}
          className="hidden w-full rounded-2xl object-cover dark:block"
          priority
        />
      </div>
    </div>
  </div>
</section>

      {/* Initiative-specific stats */}
      <section className="wrapper py-5 ">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {initiative.stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-3xl border border-gray-100 bg-white px-6 py-8 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-white/5"
            >
              <p className="text-3xl font-extrabold tracking-tight text-gray-800 dark:text-white/90 md:text-4xl">
                {stat.value.toLocaleString('en-IN')}
                {stat.suffix}
              </p>
              <p className="mt-2 text-sm font-medium text-gray-500 dark:text-gray-400">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Full description */}
      <section className="wrapper py-10">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-4 text-2xl font-bold text-gray-800 dark:text-white/90">
            About {initiative.label}
          </h2>
          <div className="space-y-4">
            {initiative.fullDescription.map((paragraph, i) => (
              <p key={i} className="text-base leading-7 text-gray-500 dark:text-gray-400">
                {paragraph}
              </p>
            ))}
          </div>

          <h3 className="mb-4 mt-10 text-xl font-bold text-gray-800 dark:text-white/90">
            Focus areas
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {initiative.focusAreas.map((area) => (
              <li
                key={area}
                className="flex items-start gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 text-sm text-gray-600 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-gray-300"
              >
                <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-primary-500" />
                {area}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Org-wide impact, for context */}
      <section className="wrapper py-5">
        <h2 className="mb-8 text-center text-2xl font-bold text-gray-800 dark:text-white/90">
          Our impact so far, across every initiative
        </h2>
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {orgStats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-3xl border border-gray-100 bg-white px-6 py-8 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-white/5"
            >
              <p className="text-2xl font-extrabold tracking-tight text-gray-800 dark:text-white/90 md:text-3xl">
                {stat.value.toLocaleString('en-IN')}
                {stat.suffix}
              </p>
              <p className="mt-2 text-sm font-medium text-gray-500 dark:text-gray-400">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

     
    </main>
  );
}
