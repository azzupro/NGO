"use client";
import { CardVisual } from "./CardVisual";

interface CardState {
  num: string;
  name: string;
  exp: string;
  cvv: string;
}

interface Props {
  card: CardState;
  onChange: (field: keyof CardState, val: string) => void;
}

function formatCardNum(raw: string): string {
  return raw
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

function formatExp(raw: string): string {
  const d = raw.replace(/\D/g, "");
  if (d.length >= 2) return d.slice(0, 2) + "/" + d.slice(2, 4);
  return d;
}

export function CardForm({ card, onChange }: Props) {
  return (
    <div className="animate-slide-in">
      <CardVisual cardNum={card.num} cardName={card.name} cardExp={card.exp} />

      <label className="block text-xs font-medium text-black mb-1">Card Number</label>
      <input
        type="text"
        value={card.num}
        maxLength={19}
        placeholder="1234 5678 **** ****"
        onChange={(e) => onChange("num", formatCardNum(e.target.value))}
        className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm font-mono outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all mb-3"
      />

      <label className="block text-xs font-medium text-slate-500 mb-1">Name on Card</label>
      <input
        type="text"
        value={card.name}
        placeholder="John Doe"
        onChange={(e) => onChange("name", e.target.value)}
        className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all mb-3"
      />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Expiry (MM/YY)</label>
          <input
            type="text"
            value={card.exp}
            maxLength={5}
            placeholder="MM/YY"
            onChange={(e) => onChange("exp", formatExp(e.target.value))}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">CVV</label>
          <input
            type="password"
            value={card.cvv}
            maxLength={4}
            placeholder="•••"
            onChange={(e) => onChange("cvv", e.target.value.replace(/\D/g, "").slice(0, 4))}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
          />
        </div>
      </div>
    </div>
  );
}
