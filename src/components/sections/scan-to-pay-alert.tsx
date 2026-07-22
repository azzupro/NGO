'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import Image from 'next/image';
import Link from 'next/link';
import { CloseIcon } from '@/icons/icons';

const PAYEE_VPA = 'arbazkhantheinnocentboy24@okhdfcbank';
const PAYEE_NAME = 'ASN Foundation';

export default function ScanToPayAlert() {
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  // Slide the alert in a beat after the page settles, like a real notification.
  useEffect(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('scan-to-pay-dismissed') === '1') {
      setDismissed(true);
      return;
    }
    const t = setTimeout(() => setVisible(true), 1200);
    return () => clearTimeout(t);
  }, []);

  // Generate a no-fixed-amount UPI QR so anyone can scan and enter what they want to give.
  useEffect(() => {
    if (!visible) return;
    let cancelled = false;

    const upiString =
      `upi://pay?pa=${encodeURIComponent(PAYEE_VPA)}` +
      `&pn=${encodeURIComponent(PAYEE_NAME)}` +
      `&cu=INR` +
      `&tn=${encodeURIComponent('Donation to ASN Foundation')}`;

    QRCode.toDataURL(upiString, {
      width: 320,
      margin: 1,
      color: { dark: '#1e1b4b', light: '#ffffff' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });

    return () => {
      cancelled = true;
    };
  }, [visible]);

  function handleDismiss() {
    setDismissed(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('scan-to-pay-dismissed', '1');
    }
  }

  if (dismissed || !visible) return null;

  return (
    <div
      className={`fixed z-40 bottom-4 left-3 right-3 sm:left-auto sm:right-5 sm:bottom-5 ${
        expanded ? 'sm:w-[420px]' : 'sm:w-[250px]'
      }`}
      role="status"
      aria-live="polite"
    >
      {expanded ? (
        // Expanded card: full QR code + details
        <div className="relative animate-qr-alert-pop rounded-3xl border border-primary-100 dark:border-primary-500/20 bg-white dark:bg-[#171f2e] shadow-2xl shadow-primary-500/10 p-6 sm:p-8">
          <button
            onClick={() => setExpanded(false)}
            aria-label="Collapse"
            className="absolute top-4 right-4 w-9 h-9 inline-flex items-center justify-center rounded-full bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/20 transition-colors"
          >
            <CloseIcon className="w-4 h-4" />
          </button>

          <div className="text-center mb-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-3 text-[11px] font-semibold text-primary-600 dark:text-primary-400 bg-primary-100 dark:bg-primary-500/15 rounded-full select-none">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary-500" />
              </span>
              Scan &amp; Pay
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-dark dark:text-white select-none">
              Support us with any UPI app
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 select-none">
              Google Pay, PhonePe, Paytm &amp; more
            </p>
          </div>

          <div className="mx-auto w-full max-w-[520px] aspect-square rounded-2xl border border-gray-200 dark:border-white/10 bg-white flex items-center justify-center p-4 shadow-inner">
            {qrDataUrl ? (
              <Image
                src={qrDataUrl}
                alt="Scan to donate via UPI"
                width={520}
                height={520}
                unoptimized
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="w-10 h-10 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            )}
          </div>

          <Link
            href="/pricing"
            className="mt-5 flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-gradient-to-r from-primary-500 via-primary-600 to-primary-700 text-white text-base font-semibold shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98] transition-all"
          >
            Or pay online instead →
          </Link>
        </div>
      ) : (
        // Collapsed pill: compact, animated attention-grabber
        <button
          onClick={() => setExpanded(true)}
          className="group relative w-full flex items-center gap-3 rounded-2xl border border-primary-100 dark:border-primary-500/20 bg-white dark:bg-[#171f2e] shadow-xl shadow-primary-500/10 pl-3 pr-4 py-3 text-left animate-qr-alert-in hover:-translate-y-0.5 hover:shadow-2xl transition-all"
          aria-label="Open Scan and Pay QR code"
        >
          {/* Close (dismiss) */}
          <span
            role="button"
            tabIndex={0}
            aria-label="Dismiss"
            onClick={(e) => {
              e.stopPropagation();
              handleDismiss();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.stopPropagation();
                handleDismiss();
              }
            }}
            className="absolute -top-2.5 -right-2.5 w-6 h-6 inline-flex items-center justify-center rounded-full bg-gray-800 dark:bg-white text-white dark:text-gray-800 shadow-md hover:scale-110 transition-transform cursor-pointer"
          >
            <CloseIcon className="w-3 h-3" />
          </span>

          {/* Mini QR thumbnail with glow + ring ping */}
          <span className="relative shrink-0 w-12 h-12 rounded-xl bg-white border border-primary-100 flex items-center justify-center overflow-hidden animate-qr-glow-pulse">
            <span className="absolute inset-0 rounded-xl border-2 border-primary-400 animate-qr-ring-ping" />
            {qrDataUrl ? (
              <Image
                src={qrDataUrl}
                alt="Scan and pay QR code"
                width={48}
                height={48}
                unoptimized
                className="w-full h-full object-contain p-1"
              />
            ) : (
              <span className="text-lg select-none">📲</span>
            )}
          </span>

          <span className="flex-1 min-w-0">
            <span className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 select-none">
                Scan &amp; Pay
              </span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-qr-badge-bob" />
            </span>
            <span className="block text-sm font-semibold text-dark dark:text-white truncate">
              Support us via UPI
            </span>
            <span className="block text-[11px] text-gray-400 dark:text-gray-500 truncate">
              Tap to view the QR code
            </span>
          </span>
        </button>
      )}
    </div>
  );
}