"use client";

import { useEffect, useState } from "react";

interface TickerItem {
  label: string;
  value: string;
  change?: string;
}

const PLACEHOLDER_TICKERS: TickerItem[] = [
  { label: "SOL", value: "$148.32", change: "+5.2%" },
  { label: "BTC", value: "$67,421", change: "+1.8%" },
  { label: "ETH", value: "$3,512", change: "-0.4%" },
  { label: "$PEPE", value: "$0.00001234", change: "+42.0%" },
  { label: "PUMP.FUN 24H VOL", value: "$12.4M", change: "+18%" },
  { label: "/BIZ/ ACTIVE", value: "2,847 ANONS", change: "" },
  { label: "NARRATIVE INDEX", value: "ELEVATED", change: "" },
  { label: "PSYOP LEVEL", value: "MAXIMUM", change: "" },
];

export function Ticker() {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setOffset((prev) => prev - 1);
    }, 30);
    return () => clearInterval(interval);
  }, []);

  const items = [...PLACEHOLDER_TICKERS, ...PLACEHOLDER_TICKERS];

  return (
    <div className="bg-[#0a0a1a] border-b border-gray-800 overflow-hidden">
      <div className="flex items-center">
        <div className="bg-red-700 text-white text-xs font-bold px-3 py-1.5 z-10 shrink-0">
          TICKER
        </div>
        <div
          className="flex gap-8 py-1.5 whitespace-nowrap transition-none"
          style={{ transform: `translateX(${offset}px)` }}
        >
          {items.map((item, i) => (
            <span key={i} className="text-xs text-gray-400">
              <span className="text-gray-500 font-semibold">{item.label}</span>{" "}
              <span className="text-white">{item.value}</span>{" "}
              {item.change && (
                <span
                  className={
                    item.change.startsWith("+")
                      ? "text-green-500"
                      : "text-red-500"
                  }
                >
                  {item.change}
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
