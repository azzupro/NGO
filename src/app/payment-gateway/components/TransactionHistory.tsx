"use client";
import { useState } from "react";
import { Transaction, fmtAmount, fmtDate, methodIcon } from "../lib/utils";

interface Props {
  transactions: Transaction[];
  onRefresh: () => void;
  refreshing: boolean;
}

const statusCls: Record<string, string> = {
  success: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  failed:  "bg-red-50 text-red-700 border border-red-200",
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
};

const iconBg: Record<string, string> = {
  upi:  "bg-violet-50",
  card: "bg-blue-50",
  bank: "bg-emerald-50",
  qr:   "bg-yellow-50",
};

type Filter = "all" | "success" | "failed" | "pending";

export function TransactionHistory({ transactions, onRefresh, refreshing }: Props) {
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = filter === "all" ? transactions : transactions.filter(t => t.status === filter);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm lg:sticky lg:top-[73px]">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Transaction History</p>
        <button
          onClick={onRefresh}
          className="flex items-center gap-1.5 text-[11px] text-slate-500 border border-slate-200 rounded-lg px-2.5 py-1 hover:border-indigo-400 hover:text-indigo-600 transition-all cursor-pointer"
        >
          <span className={refreshing ? "animate-spin-slow inline-block" : "inline-block"}>↻</span>
          Refresh
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5 mb-4">
        {(["all","success","failed","pending"] as Filter[]).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-[10px] font-semibold px-2.5 py-1 rounded-full capitalize transition-all cursor-pointer ${
              filter === f
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-500 hover:bg-slate-200"
            }`}
          >
            {f === "all" ? `All (${transactions.length})` : f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-10 text-slate-400">
          <div className="text-4xl mb-2">📭</div>
          <p className="text-sm">{filter === "all" ? "No transactions yet." : `No ${filter} transactions.`}</p>
          {filter === "all" && <p className="text-xs select-none mt-1">Make your first payment!</p>}
        </div>
      ) : (
        <div className="flex flex-col gap-2 max-h-[420px] overflow-y-auto pr-1">
          {filtered.map((txn, i) => (
            <div
              key={txn.id}
              className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50 hover:bg-white hover:border-indigo-100 hover:translate-x-0.5 transition-all duration-150 animate-fade-up"
              style={{ animationDelay: `${i * 30}ms` }}
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-base flex-shrink-0 ${iconBg[txn.method] ?? "bg-slate-100"}`}>
                {methodIcon(txn.method)}
              </div>
              <div className="flex-1 overflow-hidden min-w-0">
                <p className="text-[10px] font-mono text-slate-400 truncate">#{txn.id.slice(0,8)}…</p>
                <p className="text-sm font-medium text-slate-800 truncate">{txn.description}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{fmtDate(txn.created_at)}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-semibold text-slate-800">{fmtAmount(txn.amount)}</p>
                <span className={`mt-1 inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${statusCls[txn.status]}`}>
                  {txn.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
