"use client";
import { useEffect, useState } from "react";

export interface ToastData {
  msg: string;
  type: "success" | "error" | "info";
}

export function Toast({ toast, onDone }: { toast: ToastData | null; onDone: () => void }) {
  const [hiding, setHiding] = useState(false);

  useEffect(() => {
    if (!toast) return;
    setHiding(false);
    const hide = setTimeout(() => setHiding(true), 3500);
    const done = setTimeout(() => onDone(), 3750);
    return () => { clearTimeout(hide); clearTimeout(done); };
  }, [toast, onDone]);

  if (!toast) return null;

  const bg = toast.type === "success" ? "bg-emerald-700"
    : toast.type === "error" ? "bg-red-700"
    : "bg-indigo-700";
  const icon = toast.type === "success" ? "✅" : toast.type === "error" ? "❌" : "ℹ️";

  return (
    <div className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium shadow-xl text-white max-w-[90vw] ${bg} ${hiding ? "animate-toast-out" : "animate-toast-in"}`}>
      <span>{icon}</span>
      <span>{toast.msg}</span>
    </div>
  );
}
