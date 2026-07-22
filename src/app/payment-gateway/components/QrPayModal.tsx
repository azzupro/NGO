'use client';
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import Image from "next/image";
import { fmtAmount } from "@/app/payment-gateway/lib/utils";

interface QrPayModalProps {
  open: boolean;
  amount: number;
  description: string;
  payeeVpa?: string;
  payeeName?: string;
  onClose: () => void;
  onConfirmPaid: () => void;
  loading?: boolean;
}

export function QrPayModal({
  open,
  amount,
  description,
  payeeVpa = "arbazkhantheinnocentboy24@okhdfcbank",
  payeeName = "ASN Foundation",
  onClose,
  onConfirmPaid,
  loading = false,
}: QrPayModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!open || !amount || amount <= 0) {
      setQrDataUrl(null);
      return;
    }

    let cancelled = false;
    setGenerating(true);

    const upiString =
      `upi://pay?pa=${encodeURIComponent(payeeVpa)}` +
      `&pn=${encodeURIComponent(payeeName)}` +
      `&am=${encodeURIComponent(amount.toFixed(2))}` +
      `&cu=INR` +
      `&tn=${encodeURIComponent(description || "Donation")}`;

    QRCode.toDataURL(upiString, {
      width: 320,
      margin: 1,
      color: { dark: "#1e1b4b", light: "#ffffff" },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      })
      .finally(() => {
        if (!cancelled) setGenerating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, amount, description, payeeVpa, payeeName]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Scan QR code to pay"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="
          relative z-10 w-full max-w-sm sm:max-w-md
          bg-white dark:bg-[#171f2e]
          rounded-3xl shadow-2xl
          p-5 sm:p-8
          mt-15
          max-h-[90vh] overflow-y-auto
        "
      >
        {/* Close button */}
        <button
          onClick={onClose}
          aria-label="Close"
          className="
            absolute top-4 right-4
            w-9 h-9 flex items-center justify-center
            rounded-full bg-gray-100 dark:bg-white/10
            text-gray-500 dark:text-gray-300
            hover:bg-gray-200 dark:hover:bg-white/20
            transition-colors
          "
        >
          ✕
        </button>

        <div className="text-center mb-5">
          <span className="inline-block px-3 py-1 mb-3 text-xs font-semibold text-indigo-600 bg-indigo-100 rounded-full">
            Scan &amp; Pay
          </span>
          <h3 className="text-lg sm:text-xl select-none font-bold text-gray-900 dark:text-white">
            Scan this QR with any UPI app
          </h3>
          <p className="text-sm select-none text-gray-500 dark:text-gray-400 mt-1">
            Google Pay, PhonePe, Paytm &amp; more
          </p>
        </div>

        {/* QR Box */}
        <div
          className="
            mx-auto
            w-full max-w-[260px] sm:max-w-[300px]
            aspect-square
            rounded-2xl
            border border-gray-200 dark:border-white/10
            bg-white
            flex items-center justify-center
            p-3 sm:p-4
            shadow-inner
          "
        >
          {!amount || amount <= 0 ? (
            <p className="text-sm text-gray-400 text-center px-4 select-none">
              Enter a donation amount to generate your QR code
            </p>
          ) : generating || !qrDataUrl ? (
            <span className="w-10 h-10 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
          ) : (
            <Image
              src={qrDataUrl}
              alt="UPI QR code"
              width={300}
              height={300}
              unoptimized
              className="w-full h-full object-contain"
            />
          )}
        </div>

        {amount > 0 && (
          <div className="text-center mt-5">
            <p className="text-xs uppercase tracking-widest text-gray-400 mb-1">
              Amount
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              {fmtAmount(amount)}
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={onClose}
            className="
              w-full sm:flex-1
              py-3 rounded-xl font-semibold
              text-gray-700 dark:text-gray-200
              bg-gray-100 dark:bg-white/10
              hover:bg-gray-200 dark:hover:bg-white/20
              transition-colors
            "
          >
            Cancel
          </button>
          <button
            onClick={onConfirmPaid}
            disabled={!amount || amount <= 0 || loading}
            className="
              w-full sm:flex-1
              py-3 rounded-xl font-bold text-white
              bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600
              hover:scale-[1.02]
              active:scale-100
              transition-all
              disabled:opacity-50 disabled:cursor-not-allowed
              flex items-center justify-center gap-2
            "
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Confirming...
              </>
            ) : (
              "I've Paid"
            )}
          </button>
        </div>

        <p className="text-[11px] select-none text-gray-400 text-center mt-4">
          After scanning, complete the payment in your UPI app, then tap
          &ldquo;I&apos;ve Paid&rdquo; to confirm.
        </p>
      </div>
    </div>
  );
}