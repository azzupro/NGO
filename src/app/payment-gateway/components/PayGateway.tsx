"use client";
import { useCallback, useEffect, useState } from "react";
import { UpiForm } from "./UpiForm";
import { CardForm } from "./CardForm";
import { BankForm } from "./BankForm";
import { QrPayModal } from "./QrPayModal";
import { TransactionHistory } from "./TransactionHistory";
import { StatsBar } from "./StatsBar";
import { Toast, ToastData } from "./Toast";
import { fmtAmount, PayMethod, Stats, Transaction } from "../lib/utils";

const METHODS: { id: PayMethod; icon: string; name: string }[] = [
  { id: "upi", icon: "📲", name: "UPI" },
  { id: "card", icon: "💳", name: "Debit/Credit" },
  { id: "bank", icon: "🏦", name: "Net Banking" },
  { id: "qr", icon: "🔳", name: "QR-Code" },
];

export default function PayGateway() {
  const [amount, setAmount] = useState("");
  const [desc, setDesc] = useState("");
  const [method, setMethod] = useState<PayMethod>("upi");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [qrOpen, setQrOpen] = useState(false);

  // UPI
  const [upiId, setUpiId] = useState("");

  // Card
  const [card, setCard] = useState({ num: "", name: "", exp: "", cvv: "" });
  const updateCard = (f: keyof typeof card, v: string) =>
    setCard((c) => ({ ...c, [f]: v }));

  // Bank
  const [bank, setBank] = useState({ bank: "", holder: "", accNum: "", ifsc: "" });
  const updateBank = (f: keyof typeof bank, v: string) =>
    setBank((b) => ({ ...b, [f]: v }));

  const showToast = (msg: string, type: ToastData["type"]) => setToast({ msg, type });

  // Fetch transactions from API
  const fetchTxns = useCallback(async () => {
    try {
      const res = await fetch("/api/transactions");
      const data = await res.json();
      setTxns(data.transactions ?? []);
    } catch {
      showToast("Failed to load transactions", "error");
    }
  }, []);

  // Fetch stats from API
  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/stats");
      const data = await res.json();
      setStats(data.stats ?? null);
    } catch {
      // stats are non-critical; fail silently
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTxns();
    fetchStats();
  }, [fetchTxns, fetchStats]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchTxns(), fetchStats()]);
    setRefreshing(false);
  };

  const validate = (): string | null => {
    const amt = Number(amount);
    if (!amt || amt <= 0) return "Enter a valid amount";
    if (method === "upi") {
      if (!upiId.trim() || !upiId.includes("@")) return "Enter a valid UPI ID (e.g. name@upi)";
    } else if (method === "card") {
      if (card.num.replace(/\s/g, "").length < 16) return "Enter a valid 16-digit card number";
      if (!card.name.trim()) return "Enter name on card";
      if (card.exp.length < 5) return "Enter card expiry (MM/YY)";
      if (card.cvv.length < 3) return "Enter CVV";
    } else if (method === "bank") {
      if (!bank.bank) return "Select a bank";
      if (!bank.holder.trim()) return "Enter account holder name";
      if (bank.accNum.length < 6) return "Enter account number";
      if (bank.ifsc.length < 11) return "Enter valid 11-character IFSC code";
    }
    return null;
  };

  const getPayee = () => {
    if (method === "upi") return upiId;
    if (method === "card") return card.name || "Card Holder";
    if (method === "bank") return bank.holder || "Account Holder";
    return "QR Payer";
  };

  const resetForm = () => {
    setAmount("");
    setDesc("");
    setUpiId("");
    setCard({ num: "", name: "", exp: "", cvv: "" });
    setBank({ bank: "", holder: "", accNum: "", ifsc: "" });
  };

  const submitPayment = async () => {
    setLoading(true);
    showToast("Processing payment…", "info");

    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(amount),
          description: desc || "Payment",
          method,
          payee: getPayee(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Payment failed");

      const txn = data.transaction;
      setTxns((prev) => [txn, ...prev]);

      if (txn.status === "success") {
        showToast(`Payment of ${fmtAmount(txn.amount)} successful! 🎉`, "success");
        resetForm();
      } else if (txn.status === "pending") {
        showToast("Payment is pending confirmation", "info");
      } else {
        showToast("Payment failed. Please try again.", "error");
      }

      // Refresh stats after payment
      fetchStats();
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Payment failed", "error");
    } finally {
      setLoading(false);
      setQrOpen(false);
    }
  };

  const handlePay = async () => {
    if (loading) return;

    if (method === "qr") {
      const amt = Number(amount);
      if (!amt || amt <= 0) {
        showToast("Enter a valid amount", "error");
        return;
      }
      setQrOpen(true);
      return;
    }

    const err = validate();
    if (err) {
      showToast(err, "error");
      return;
    }
    await submitPayment();
  };

  const parsedAmt = Number(amount);
  const hasAmount = amount !== "" && !isNaN(parsedAmt) && parsedAmt > 0;

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50 dark:from-[#0F172A] dark:via-[#171F2E] dark:to-[#1E293B]">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-indigo-500/10 blur-[120px] animate-pulse" />
        <div
          className="absolute top-1/3 -right-40 h-[300px] w-[300px] sm:h-[450px] sm:w-[450px] rounded-full bg-cyan-500/10 blur-[140px] animate-pulse"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute bottom-0 left-1/3 h-[280px] w-[280px] sm:h-[400px] sm:w-[400px] rounded-full bg-violet-500/10 blur-[130px] animate-pulse"
          style={{ animationDelay: "4s" }}
        />
      </div>

      {/* Progress Bar */}
      <div className="fixed top-0 left-0 z-[100] h-1 w-full">
        <div className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 animate-pulse" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-white/70 dark:bg-slate-900/70 border-b border-white/20 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Logo */}
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-500 to-cyan-500 text-xl sm:text-2xl shadow-xl shadow-indigo-500/30 hover:scale-110 transition duration-500">
                💳
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  PayGateway
                </h1>
                <p className="text-xs select-none sm:text-sm text-slate-500 dark:text-slate-400">
                  Secure Payment Processing
                </p>
              </div>
            </div>

            {/* Status */}
            <div className="flex flex-wrap justify-center items-center gap-3">
              <div className="rounded-full select-none border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 shadow-sm">
                🔒 256-bit SSL Protected
              </div>
              <div className="rounded-full select-none bg-slate-100 dark:bg-slate-800 px-4 py-2 text-xs font-mono text-slate-600 dark:text-slate-300">
                {txns.length} Transactions
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Stats */}
        <div className="mb-6 sm:mb-8 animate-[fadeIn_0.7s_ease]">
          <StatsBar stats={stats} loading={statsLoading} />
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left column: payment form + transaction history */}
          <div className="xl:col-span-2 space-y-6">
            {/* Payment Form */}
            <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl shadow-xl hover:shadow-2xl transition-all duration-500">
              <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500" />

              <div className="p-5 sm:p-6">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                  Make a Payment
                </h2>

                {/* Amount + description */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Amount (INR)
                    </label>
                    <input
                      type="number"
                      inputMode="decimal"
                      min={1}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      value={desc}
                      onChange={(e) => setDesc(e.target.value)}
                      placeholder="e.g. Monthly donation"
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                    />
                  </div>
                </div>

                {/* Method tabs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
                  {METHODS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMethod(m.id)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-3 px-2 text-xs font-semibold transition-all ${
                        method === m.id
                          ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 shadow-sm"
                          : "border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:border-indigo-300"
                      }`}
                    >
                      <span className="text-lg">{m.icon}</span>
                      {m.name}
                    </button>
                  ))}
                </div>

                {/* Method-specific form */}
                {method === "upi" && <UpiForm upiId={upiId} onChange={setUpiId} />}
                {method === "card" && <CardForm card={card} onChange={updateCard} />}
                {method === "bank" && <BankForm state={bank} onChange={updateBank} />}
                {method === "qr" && (
                  <p className="text-sm select-none text-slate-500 dark:text-slate-400 py-2">
                    Enter an amount above, then tap &ldquo;Pay Now&rdquo; to generate a scannable UPI QR code.
                  </p>
                )}

                <button
                  onClick={handlePay}
                  disabled={!hasAmount || loading}
                  className="mt-5 w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:scale-[1.01] active:scale-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : method === "qr" ? (
                    "Generate QR Code"
                  ) : hasAmount ? (
                    `Pay ${fmtAmount(parsedAmt)}`
                  ) : (
                    "Pay Now"
                  )}
                </button>
              </div>
            </div>

            {/* Transaction History */}
            <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl shadow-xl hover:shadow-2xl transition-all duration-500">
              <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500" />
              <div className="p-5 sm:p-6">
                <TransactionHistory
                  transactions={txns}
                  onRefresh={handleRefresh}
                  refreshing={refreshing}
                />
              </div>
            </div>
          </div>

          {/* Analytics Card */}
          <div>
            <div className="h-full rounded-3xl border border-white/20 bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl shadow-xl hover:shadow-2xl transition-all duration-500 p-6">
              <div className="text-center">
                <div className="text-5xl sm:text-6xl mb-5 animate-bounce">📈</div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                  Payment Analytics
                </h3>
                <p className="mt-3 text-sm select-none text-slate-500 dark:text-slate-400">
                  Monitor payment performance, revenue growth, transaction trends and
                  customer activity in real time.
                </p>
              </div>

              <div className="mt-8 space-y-4">
                <div className="rounded-2xl bg-indigo-50 dark:bg-slate-700 p-4">
                  <p className="text-xs text-slate-500">Success Rate</p>
                  <h4 className="text-2xl font-bold text-indigo-600">
                    {stats && stats.total > 0
                      ? `${((stats.success / stats.total) * 100).toFixed(1)}%`
                      : "—"}
                  </h4>
                </div>

                <div className="rounded-2xl bg-emerald-50 dark:bg-slate-700 p-4">
                  <p className="text-xs text-slate-500">Total Revenue</p>
                  <h4 className="text-2xl font-bold text-emerald-600">
                    {stats ? fmtAmount(stats.revenue) : "—"}
                  </h4>
                </div>

                <div className="rounded-2xl bg-cyan-50 dark:bg-slate-700 p-4">
                  <p className="text-xs text-slate-500">Total Transactions</p>
                  <h4 className="text-2xl font-bold text-cyan-600">
                    {stats ? stats.total.toLocaleString("en-IN") : "—"}
                  </h4>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* QR Modal */}
      <QrPayModal
        open={qrOpen}
        amount={parsedAmt}
        description={desc}
        loading={loading}
        onClose={() => setQrOpen(false)}
        onConfirmPaid={submitPayment}
      />

      {/* Toast */}
      <Toast toast={toast} onDone={() => setToast(null)} />
    </div>
  );
}
