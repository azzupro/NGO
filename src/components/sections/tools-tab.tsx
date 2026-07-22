'use client';

import type React from 'react';
import { Fragment, useEffect, useRef, useState } from 'react';

import {
  CodeGeneratorIcon,
  EmailGeneratorIcon,
  ImageGeneratorIcon,
  TextGeneratorIcon,
  VideoGeneratorIcon,
} from '@/icons/icons';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/*  Also duplicated in src/app/(site)/initiatives/[slug]/page.tsx so   */
/*  that route stays self-contained. Keep both copies in sync.         */
/* ------------------------------------------------------------------ */

export interface InitiativeStat {
  label: string;
  value: number;
  suffix?: string;
}

interface Tab {
  id: string;
  slug: string;
  label: string;
  icon: React.ReactNode;
  lightImage: string;
  darkImage: string;
  title: string;
  description: string;
}

export const orgStats: InitiativeStat[] = [
  { label: 'Cities & Villages Reached', value: 180, suffix: '+' },
  { label: 'Trees Planted', value: 25000, suffix: '+' },
  { label: 'Volunteers Onboard', value: 640, suffix: '+' },
  { label: 'Lives Impacted', value: 52000, suffix: '+' },
];

function useCountUp(end: number, durationMs = 1600) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLDivElement | null>(null);
  const hasRun = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || hasRun.current) return;
          hasRun.current = true;

          if (prefersReducedMotion) {
            setValue(end);
            return;
          }

          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min((now - start) / durationMs, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(Math.round(eased * end));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.4 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [end, durationMs]);

  return { ref, value };
}

function StatCard({ stat }: { stat: InitiativeStat }) {
  const { ref, value } = useCountUp(stat.value);
  return (
    <div
      ref={ref}
      className="group relative overflow-hidden rounded-3xl border border-gray-100 bg-white px-6 py-8 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-white/5"
    >
      <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary-500/10 transition-transform duration-500 group-hover:scale-150" />
      <p className="relative text-3xl font-extrabold tracking-tight text-gray-800 dark:text-white/90 md:text-4xl">
        {value.toLocaleString('en-IN')}
        {stat.suffix}
      </p>
      <p className="relative mt-2 text-sm font-medium text-gray-500 dark:text-gray-400">
        {stat.label}
      </p>
    </div>
  );
}

export default function AIToolsTabs() {
  const [activeTab, setActiveTab] = useState('text');

  // Tab data
  const tabs: Tab[] = [
    {
      id: 'text',
      slug: 'project-sudhaar',
      label: 'Project Sudhaar',
      icon: <TextGeneratorIcon className="w-8 h-8" />,
      lightImage: '/images/tab-image/tab-image-1.jpg',
      darkImage: '/images/tab-image/tab-image-1-dark.jpg',
      title: 'Building Stronger Communities, Creating Lasting Change',
      description:
        'Project Sudhaar aims to improve communities through education, awareness, cleanliness, and empowerment initiatives. By working together with local communities, we strive to create meaningful and sustainable change that enhances lives and builds a brighter future.',
    },
    {
      id: 'image',
      slug: 'project-gyaan',
      label: 'Project Gyaan',
      icon: <ImageGeneratorIcon className="w-8 h-8" />,
      lightImage: '/images/tab-image/tab-image-2.jpg',
      darkImage: '/images/tab-image/tab-image-2-dark.jpg',
      title: 'Empowering Minds Through Education',
      description:
        'Project Gyaan focuses on providing educational support, study materials, mentorship, and learning opportunities to students in need. By promoting knowledge and equal access to education, we aim to empower the next generation of leaders and changemakers.',
    },
    {
      id: 'code',
      slug: 'project-muskaan',
      label: 'Project Muskaan',
      icon: <CodeGeneratorIcon className="w-8 h-8" />,
      lightImage: '/images/tab-image/tab-image-3.jpg',
      darkImage: '/images/tab-image/tab-image-3-dark.jpg',
      title: 'Bringing Smiles, Spreading Hope',
      description:
        'Project Muskaan focuses on improving the lives of children through education, care, support, and community programs. By spreading joy and creating opportunities, we aim to build brighter futures filled with hope and happiness.',
    },
    {
      id: 'video',
      slug: 'project-go-green',
      label: 'Project Go Green',
      icon: <VideoGeneratorIcon className="w-8 h-8" />,
      lightImage: '/images/tab-image/tab-image-4.jpg',
      darkImage: '/images/tab-image/tab-image-4-dark.jpg',
      title: 'Planting Today for a Greener Tomorrow',
      description:
        'Project Go Green promotes environmental conservation through tree plantation, awareness programs, and sustainable practices. Together, we can build greener communities and protect our planet for future generations.',
    },
    {
      id: 'email',
      slug: 'project-nirmaan',
      label: 'Project Nirmaan',
      icon: <EmailGeneratorIcon className="w-8 h-8" />,
      lightImage: '/images/tab-image/tab-image-5.jpg',
      darkImage: '/images/tab-image/tab-image-5-dark.jpg',
      title: 'Building Strong Foundations for a Better Tomorrow',
      description:
        'Project Nirmaan focuses on community development, skill-building, and empowerment initiatives that help individuals become self-reliant and create lasting positive change in society.',
    },
  ];

  // Find the active tab
  const currentTab = tabs.find((tab) => tab.id === activeTab) || tabs[0];

  return (
    <section className="py-14 md:py-28 dark:bg-dark-primary">
      <div className="wrapper">
        <div className="max-w-2xl mx-auto mb-12 text-center">
          <span className="mb-3 inline-block select-none rounded-full bg-primary-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">
            What we do
          </span>
          <h2 className="mb-3 font-bold select-none text-center text-gray-800 dark:text-white/90 text-3xl md:text-title-lg">
            OUR INITIATIVES
          </h2>
          <p className="max-w-2xl select-none mx-auto leading-6 text-gray-500 dark:text-gray-400">
           Through education, community support, and skill-building programs, our initiatives aim to create lasting impact and provide equal opportunities for growth and success.

          </p>
        </div>

        {/* Org-wide impact stats */}
        <div className="mx-auto mb-16 grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {orgStats.map((stat) => (
            <StatCard key={stat.label} stat={stat} />
          ))}
        </div>

        <div className="max-w-[1008px] mx-auto">
          <div>
            {/* Tab Navigation */}
            <div className="overflow-x-auto custom-scrollbar mx-auto max-w-fit relative">
              <div className="flex gap-2 min-w-max rounded-full bg-gray-100 dark:bg-white/5 p-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    aria-pressed={activeTab === tab.id}
                    className={cn(
                      'flex items-center h-12 gap-2 px-4 py-3 text-sm font-medium transition-all duration-300 ease-out rounded-full',
                      activeTab === tab.id
                        ? 'scale-[1.03] bg-white dark:text-white/90 dark:bg-white/10 text-gray-800 shadow-sm'
                        : 'text-gray-500 dark:text-gray-400 bg-transparent hover:text-gray-700 dark:hover:text-gray-200'
                    )}
                  >
                    {tab.icon}
                    <span className="truncate">{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}

            <div className="p-6 tab-img-bg overflow-hidden rounded-4xl mt-8 transition-shadow duration-500">
              <div className="p-3 tab-img-overlay">
                {tabs.map((tab) => (
                  <Fragment key={tab.id}>
                    <Image
                      src={tab.lightImage || '/placeholder.svg'}
                      alt={tab.label}
                      width={936}
                      height={535}
                      className={cn(
                        'w-full rounded-2xl block dark:hidden transition-all duration-500 ease-out',
                        currentTab.id === tab.id
                          ? 'animate-fade-up opacity-100'
                          : 'hidden!'
                      )}
                      quality={90}
                      priority
                    />

                    <Image
                      src={tab.darkImage || '/placeholder.svg'}
                      alt={tab.label}
                      width={936}
                      height={535}
                      className={cn(
                        'w-full rounded-2xl hidden dark:block transition-all duration-500 ease-out',
                        currentTab.id === tab.id
                          ? 'animate-fade-up opacity-100'
                          : 'hidden!'
                      )}
                      quality={90}
                      priority
                    />
                  </Fragment>
                ))}
              </div>
            </div>

            {/* Bottom Section */}
            <div key={currentTab.id} className="mt-6 text-center animate-fade-up">
              <h2 className="mb-2 text-xl font-bold select-none text-gray-800 dark:text-white/90">
                {currentTab.title}
              </h2>
              <p className="max-w-xl mx-auto select-none mb-6 text-sm text-gray-500 dark:text-gray-400">
                {currentTab.description}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/member-dashboard"
                  className="px-6 select-none py-3 text-sm font-medium text-white transition-all duration-300 rounded-full bg-primary-500 hover:bg-primary-600 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  Try to Join us!
                </Link>
                <Link
                  href={`/initiatives/${currentTab.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 select-none py-3 text-sm font-medium text-gray-700 dark:text-white/80 transition-all duration-300 rounded-full border border-gray-300 dark:border-white/20 hover:-translate-y-0.5 hover:border-primary-500 hover:text-primary-600 dark:hover:border-primary-400 dark:hover:text-primary-400"
                >
                  Learn More →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
