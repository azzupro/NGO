export type PayMethod = "upi" | "card" | "bank" | "qr" ;
export type TxnStatus = "success" | "failed" | "pending";

export interface Transaction {
  id: string;
  amount: number;
  description: string;
  method: PayMethod;
  status: TxnStatus;
  payee: string;
  created_at: string;
  updated_at: string;
}

export interface Stats {
  total: number;
  success: number;
  failed: number;
  pending: number;
  revenue: number;
  byMethod: { upi: number; card: number; bank: number };
}

export function fmtAmount(v: number | string): string {
  return (
    "₹" +
    Number(v).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export function fmtDate(d: string): string {
  return new Date(d).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function methodIcon(m: PayMethod): string {
  return { upi: "📲", card: "💳", bank: "🏦" , qr:""}[m] ?? "💸";
}


