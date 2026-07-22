'use client';

import { useEffect } from 'react';
import AdminDesh from './donations-panel';
import { CloseIcon } from '@/icons/icons';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddTransactionModal({ isOpen, onClose }: AddTransactionModalProps) {
  // Lock scroll + allow Escape to close, matching the existing Modal component's behavior.
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto animate-[fadeIn_0.25s_ease]"
      role="dialog"
      aria-modal="true"
      aria-label="Add a transaction"
    >
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-gray-900/70 backdrop-blur-sm"
        aria-hidden="true"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative z-10 min-h-screen w-full animate-add-txn-in sm:p-4 sm:pt-8">
        <div className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-none bg-slate-50 shadow-2xl dark:bg-[#0F172A] sm:rounded-3xl">
          {/* Close button */}
          <button
            onClick={onClose}
            type="button"
            aria-label="Close"
            className="fixed sm:absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-gray-600 shadow-md backdrop-blur transition-transform hover:scale-105 hover:bg-white dark:bg-slate-800/90 dark:text-gray-300 dark:hover:bg-slate-800"
          >
            <CloseIcon className="h-5 w-5" />
          </button>

          {/* The actual donation / payment page, embedded */}
          <AdminDesh />
        </div>
      </div>

      <style jsx global>{`
        @keyframes addTxnIn {
          from {
            opacity: 0;
            transform: translateY(24px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-add-txn-in {
          animation: addTxnIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-add-txn-in {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
