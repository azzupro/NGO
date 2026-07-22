"use client";
import Image from "next/image";
import { useState } from "react";

const UPI_APPS = [
  { id: "gpay", label: "Google Pay", icon: "/images/logo/generators/google.svg" },
  { id: "phonepe", label: "Phone Pe", icon: "/images/logo/generators/pay.svg" },
  { id: "paytm", label: "Paytm", icon: "/images/logo/generators/paytm.svg" },
  { id: "bhim", label: "BHIM", icon: "/images/logo/generators/bhim.svg" },
  { id: "other", label: "Other", icon: "/images/logo/generators/other.svg" },
];

interface Props {
  upiId: string;
  onChange: (v: string) => void;
}

export function UpiForm({ upiId, onChange }: Props) {
  const [activeApp, setActiveApp] = useState<string | null>(null);

  return (
    <div className="animate-slide-in">
      <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
        Select UPI App
      </p>
    <div className="flex flex-wrap gap-3 mb-4">
  {UPI_APPS.map((a) => (
    <button
      key={a.id}
      type="button"
      onClick={() => setActiveApp(a.id)}
      className={`
        relative
        overflow-hidden
        w-12 h-12
        rounded-2xl
        border
        transition-all
        duration-300
        hover:scale-105
        ${
          activeApp === a.id
            ? "border-violet-600 shadow-lg"
            : "border-slate-200 hover:border-violet-400"
        }
      `}
    >
      {/* Background Image */}
      <div
        className={`
          absolute inset-0 transition-all duration-500
          ${
            activeApp === a.id
              ? "opacity-20 scale-110"
              : "opacity-100 scale-100"
          }
        `}
      >
        <Image
          src={a.icon}
          alt={a.label}
          fill
          className="object-contain p-3"
        />
      </div>

      {/* Dark Overlay when selected */}
      {activeApp === a.id && (
        <div className="absolute inset-0 bg-violet-600/80" />
      )}

      {/* Text */}
      <div
        className={`
          absolute inset-0 flex items-center justify-center
          transition-all duration-500 z-10
          ${
            activeApp === a.id
              ? "opacity-100 scale-100"
              : "opacity-0 scale-125"
          }
        `}
      >
        <span className="text-white font-bold text-xs text-center px-2">
          {a.label}
        </span>
      </div>
    </button>
  ))}
</div>
      <label className="block text-xs font-medium text-slate-500 mb-1">UPI ID / VPA</label>
      <input
        type="text"
        value={upiId}
        onChange={(e) => onChange(e.target.value)}
        placeholder="yourname@upi"
        className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
      />
      <p className="text-[11px] select-none text-slate-400 mt-1">e.g. mobile@okaxis, name@ybl, number@paytm</p>
    </div>
  );
}
