"use client";

interface Props {
  cardNum: string;
  cardName: string;
  cardExp: string;
}

export function CardVisual({ cardNum, cardName, cardExp }: Props) {
  const raw = cardNum.replace(/\s/g, "");
  const network = raw.startsWith("4") ? "VISA" : raw.startsWith("5") ? "MC" : "••••";
  const display = cardNum || "•••• •••• •••• ••••";

  return (
    <div className="animate-card relative rounded-2xl p-5 mb-4 overflow-hidden min-h-[120px] bg-gradient-to-br from-blue-700 to-blue-500 text-white select-none">
      {/* decorative circles */}
      <span className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-white/10" />
      <span className="absolute right-6 top-10 w-14 h-14 rounded-full bg-white/5" />

      <div className="relative z-10 flex flex-col gap-2">
        <p className="text-xs font-bold tracking-[.18em] opacity-90">{network}</p>
        <div className="w-8 h-6 rounded bg-gradient-to-br from-amber-400 to-yellow-200 shadow" />
        <p className="font-mono text-base tracking-widest mt-1">{display}</p>
        <div className="flex justify-between text-[11px] opacity-80 mt-1">
          <span>{cardName ? cardName.toUpperCase() : "CARDHOLDER NAME"}</span>
          <span>{cardExp || "MM/YY"}</span>
        </div>
      </div>
    </div>
  );
}
