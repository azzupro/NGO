'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

interface PageLoaderProps {
  /** Minimum time (ms) the loader stays visible before it can fade out. */
  minDuration?: number;
  /** Text shown under the logo while loading. */
  label?: string;
}

/**
 * Full-screen animated loader shown while a page (or its critical content)
 * is mounting. Designed to render first, then fade out smoothly once the
 * page underneath is ready — giving every entry into the site/admin app a
 * consistent, branded "splash" moment instead of a blank flash.
 */
export default function PageLoader({
  minDuration = 1400,
  label = 'Loading, please wait',
}: PageLoaderProps) {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const start = Date.now();

    const finish = () => {
      const elapsed = Date.now() - start;
      const remaining = Math.max(minDuration - elapsed, 0);
      window.setTimeout(() => {
        setExiting(true);
        window.setTimeout(() => setVisible(false), 500);
      }, remaining);
    };

    if (document.readyState === 'complete') {
      finish();
    } else {
      window.addEventListener('load', finish);
      // Fallback in case the load event never fires (cached/edge cases)
      const fallback = window.setTimeout(finish, minDuration + 1500);
      return () => {
        window.removeEventListener('load', finish);
        window.clearTimeout(fallback);
      };
    }
  }, [minDuration]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy={!exiting}
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[image:var(--background-image-gradient-1)] dark:bg-[image:none] dark:bg-dark-primary ${
        exiting ? 'loader-exit' : ''
      }`}
    >
      {/* Ambient drifting blobs for a dynamic, non-static feel */}
      <div className="pointer-events-none absolute -top-16 -left-10 h-60 w-60 rounded-full bg-primary-300/40 blur-3xl animate-loader-drift sm:h-56 sm:w-56 dark:bg-primary-700/30" />
      <div
        className="pointer-events-none absolute -right-10 bottom-0 h-68 w-68 rounded-full bg-[#ff58d5]/20 blur-3xl animate-loader-drift sm:h-84 sm:w-84 dark:bg-[#ff58d5]/10"
        style={{ animationDelay: '1.5s' }}
      />
      <div
        className="pointer-events-none absolute top-1/3 right-1/4 h-44 w-44 rounded-full bg-primary-400/30 blur-2xl animate-loader-drift sm:h-52 sm:w-52"
        style={{ animationDelay: '3s' }}
      />

      <div className="relative flex w-full max-w-xs flex-col items-center gap-6 px-6 text-center sm:max-w-sm">
        {/* Spinner rings around the brand mark */}
        <div className="relative flex h-44 w-44 items-center justify-center sm:h-48 sm:w-48">
          <span className="absolute inset-0 rounded-full border-[3px] border-primary-200/60 border-t-primary-600 animate-loader-spin dark:border-primary-800/50 dark:border-t-primary-400" />
          <span className="absolute inset-2 rounded-full border-[3px] border-dashed border-primary-300/50 animate-loader-spin-rev dark:border-primary-700/40" />

          <span className="relative flex h-34 w-34 items-center justify-center rounded-full bg-white shadow-theme-md animate-loader-pulse sm:h-36 sm:w-36 dark:bg-dark-secondary">
            <Image
              src="/images/logo-black.svg"
              alt="NGO logo"
              width={48}
              height={48}
              className="block h-26 w-26 object-contain dark:hidden sm:h-27 sm:w-27"
              priority
            />
            <Image
              src="/images/logo-white.svg"
              alt="NGO logo"
              width={48}
              height={48}
              className="hidden h-26 w-26 object-contain dark:block sm:h-27 sm:w-27"
              priority
            />
          </span>
        </div>

        <div className="flex flex-col items-center gap-2">
          <p className="text-lg font-medium text-gray-700 sm:text-base dark:text-gray-200">
            {label}
          </p>
          <div className="flex items-center gap-1.5">
            <span className="h-4.5 w-4.5 rounded-full bg-primary-600 animate-loader-dot dark:bg-primary-400" />
            <span
              className="h-4.5 w-4.5 rounded-full bg-primary-600 animate-loader-dot dark:bg-primary-400"
              style={{ animationDelay: '0.15s' }}
            />
            <span
              className="h-4.5 w-4.5 rounded-full bg-primary-600 animate-loader-dot dark:bg-primary-400"
              style={{ animationDelay: '0.3s' }}
            />
          </div>
        </div>

        {/* Animated progress track */}
        <div className="h-1 w-60 overflow-hidden rounded-full bg-primary-100 sm:w-68 dark:bg-primary-800/40">
          <div className="h-full rounded-full button-bg animate-loader-progress" />
        </div>
      </div>
    </div>
  );
}
