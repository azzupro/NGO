"use client";

const BANKS = [
  "State Bank of India","HDFC Bank","ICICI Bank","Axis Bank",
  "Kotak Mahindra Bank","Punjab National Bank","Bank of Baroda",
  "Canara Bank","Union Bank of India","Yes Bank","IndusInd Bank",
];

interface BankState {
  bank: string;
  holder: string;
  accNum: string;
  ifsc: string;
}

interface Props {
  state: BankState;
  onChange: (field: keyof BankState, val: string) => void;
}

const inputCls = " w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all mb-3 ";

export function BankForm({ state, onChange }: Props) {
  return (
    <div className="animate-slide-in">
      <label className="block text-xs font-medium text-slate-500 mb-1">Select Bank</label>
      <select
        value={state.bank}
        onChange={(e) => onChange("bank", e.target.value)}
        className={inputCls}
      >
        <option value="">— Choose your bank —</option>
        {BANKS.map((b) => <option key={b} value={b}>{b}</option>)}
      </select>

      <label className="block text-xs font-medium text-slate-500 mb-1">Account Holder Name</label>
      <input
        type="text"
        value={state.holder}
        placeholder="Full name as per bank records"
        onChange={(e) => onChange("holder", e.target.value)}
        className={inputCls}
      />

      <label className="block text-xs font-medium text-slate-500 mb-1">Account Number</label>
      <input
        type="text"
        value={state.accNum}
        placeholder="Enter account number"
        onChange={(e) => onChange("accNum", e.target.value.replace(/\D/g,"").slice(0,18))}
        className={inputCls}
      />

      <label className="block text-xs font-medium text-slate-500 mb-1">IFSC Code</label>
      <input
        type="text"
        value={state.ifsc}
        placeholder="e.g. SBIN0001234"
        onChange={(e) => onChange("ifsc", e.target.value.toUpperCase().slice(0,11))}
        className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
      />
      <p className="text-[11px] select-none text-slate-400 mt-1 mb-3">11-character IFSC code on your cheque book</p>
    </div>
  );
}
