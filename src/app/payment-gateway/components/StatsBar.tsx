"use client";
import { Stats, fmtAmount } from "../lib/utils";

interface Props {
  stats: Stats | null;
  loading: boolean;
}

export function StatsBar({ stats, loading }: Props) {
  const cards = [
    {
      label: "Total Revenue",
      value: stats ? fmtAmount(stats.revenue) : "—",
      sub: `${stats?.success ?? 0} successful`,
      color: "text-emerald-700",
      bg: "bg-emerald-50 border-emerald-200 overflow-hidden",
      icon: "💰",
    },
    {
      label: "Transactions",
      value: stats ? String(stats.total) : "—",
      sub: `${stats?.pending ?? 0} pending`,
      color: "text-indigo-700",
      bg: "bg-indigo-50 border-indigo-200",
      icon: "📊",
    },
    {
      label: "Success Rate",
      value: stats && stats.total > 0
        ? `${Math.round((stats.success / stats.total) * 100)}%`
        : "—",
      sub: `${stats?.failed ?? 0} failed`,
      color: "text-blue-700",
      bg: "bg-blue-50 border-blue-200",
      icon: "✅",
    },
    {
      label: "Top Method",
      value: stats
        ? (["upi","card","bank"] as const).reduce((a, b) =>
            (stats.byMethod[a] ?? 0) >= (stats.byMethod[b] ?? 0) ? a : b
          ).toUpperCase()
        : "—",
      sub: stats
        ? `UPI ${stats.byMethod.upi} · Card ${stats.byMethod.card} · Bank ${stats.byMethod.bank}`
        : "no data",
      color: "text-violet-700",
      bg: "bg-violet-50 border-violet-200",
      icon: "📲",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5 animate-fade-up">
      {cards.map((c) => (
        <div key={c.label} className={`rounded-xl border p-3.5 ${c.bg} transition-all`}>
          <div className="flex items-center justify-between mb-1">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{c.label}</p>
            <span className="text-base">{c.icon}</span>
          </div>
          {loading ? (
            <div className="h-6 w-20 rounded bg-slate-200 animate-pulse mt-1" />
          ) : (
            <p className={`text-lg font-bold tracking-tight ${c.color}`}>{c.value}</p>
          )}
          <p className="text-[11px] text-slate-400 mt-0.5">{c.sub}</p>
        </div>
      ))}
    </div>
  );
}
