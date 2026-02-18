"use client";

import Link from "next/link";

const NAV_ITEMS = [
  { label: "BREAKING", href: "/category/breaking" },
  { label: "MARKETS", href: "/category/markets" },
  { label: "INTELLIGENCE", href: "/category/intelligence" },
  { label: "CULTURE", href: "/category/culture" },
];

export function Header() {
  return (
    <header className="bg-[#1a1a2e] border-b-4 border-red-700">
      {/* Top bar */}
      <div className="bg-red-700 text-white text-xs py-1 px-4 flex justify-between items-center">
        <span className="font-bold tracking-widest">LIVE</span>
        <span className="opacity-80">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </span>
      </div>

      {/* Logo bar */}
      <div className="py-4 px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="bg-red-700 text-white font-black text-2xl px-3 py-1 tracking-tight">
            NNN
          </div>
          <div>
            <h1 className="text-white font-bold text-xl tracking-wide leading-tight">
              NEW NEWS NETWORK
            </h1>
            <p className="text-gray-400 text-[10px] tracking-[0.3em] uppercase">
              The Facts. Always.
            </p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="bg-[#16213e] px-6">
        <ul className="flex gap-0">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="block px-4 py-2 text-sm font-semibold text-gray-300 hover:text-white hover:bg-white/10 transition-colors tracking-wide"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
