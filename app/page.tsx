"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage, LangToggle } from "@/components/LanguageProvider";
import { getWeakestDimension, type DimensionKey } from "@/lib/storage";

export default function Home() {
  const { t, arr } = useLanguage();
  const steps = arr("home.steps");
  const [weakDim, setWeakDim] = useState<DimensionKey | null>(null);

  useEffect(() => {
    setWeakDim(getWeakestDimension());
  }, []);

  return (
    <main className="flex flex-col min-h-screen bg-gray-50">
      <header className="px-8 py-4 bg-white border-b border-zinc-200 flex items-center justify-between">
        <span className="text-zinc-900 font-semibold tracking-tight text-base">Structure Coach</span>
        <div className="flex items-center gap-4">
          <Link href="/archive" className="flex items-center gap-1.5 text-zinc-400 hover:text-zinc-700 text-sm transition-colors">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
              <path d="M2 5h12v8.5a.5.5 0 01-.5.5h-11a.5.5 0 01-.5-.5V5z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
              <path d="M1 2.5A.5.5 0 011.5 2h13a.5.5 0 01.5.5V5H1V2.5z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
              <path d="M6 8.5h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
            {t("nav.archive")}
          </Link>
          <LangToggle />
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-20">
        <div className="max-w-xl w-full text-center mb-12">
          <h1 className="text-5xl font-semibold tracking-tight text-zinc-900 mb-4 leading-tight whitespace-pre-line">
            {t("home.title")}
          </h1>
          <p className="text-lg text-zinc-500 leading-relaxed">{t("home.subtitle")}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full max-w-2xl mb-12">
          {/* Scenario */}
          <Link href="/practice?mode=scenario">
            <div className="bg-zinc-900 rounded-2xl p-6 h-full cursor-pointer hover:bg-zinc-800 transition-colors group">
              <div className="w-8 h-8 rounded-lg bg-zinc-700 flex items-center justify-center mb-5">
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                  <rect x="2" y="2" width="5" height="5" rx="1" stroke="#a1a1aa" strokeWidth="1.4"/>
                  <rect x="9" y="2" width="5" height="5" rx="1" stroke="#a1a1aa" strokeWidth="1.4"/>
                  <rect x="2" y="9" width="5" height="5" rx="1" stroke="#a1a1aa" strokeWidth="1.4"/>
                  <rect x="9" y="9" width="5" height="5" rx="1" stroke="#a1a1aa" strokeWidth="1.4"/>
                </svg>
              </div>
              <h2 className="text-sm font-semibold text-white mb-1.5">{t("home.scenario.title")}</h2>
              <p className="text-zinc-400 text-xs leading-relaxed">{t("home.scenario.desc")}</p>
            </div>
          </Link>

          {/* Random */}
          <Link href="/practice?mode=random">
            <div className="bg-white rounded-2xl border border-zinc-200 p-6 h-full cursor-pointer hover:border-zinc-400 hover:shadow-sm transition-all">
              <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center mb-5">
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                  <path d="M2 5h2.5M11.5 5H14M14 5l-2-2M14 5l-2 2" stroke="#71717a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 11h2.5M11.5 11H14M14 11l-2-2M14 11l-2 2" stroke="#71717a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="5.5" cy="5" r="1" fill="#71717a"/>
                  <circle cx="8" cy="8" r="1" fill="#71717a"/>
                  <circle cx="5.5" cy="11" r="1" fill="#71717a"/>
                </svg>
              </div>
              <h2 className="text-sm font-semibold text-zinc-900 mb-1.5">{t("home.random.title")}</h2>
              <p className="text-zinc-500 text-xs leading-relaxed">{t("home.random.desc")}</p>
            </div>
          </Link>

          {/* Custom */}
          <Link href="/practice?mode=custom">
            <div className="bg-white rounded-2xl border border-zinc-200 p-6 h-full cursor-pointer hover:border-zinc-400 hover:shadow-sm transition-all">
              <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center mb-5">
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                  <path d="M11 2.5a1.5 1.5 0 012.12 2.12L5.5 12.24l-3 .76.76-3L11 2.5z" stroke="#71717a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h2 className="text-sm font-semibold text-zinc-900 mb-1.5">{t("home.custom.title")}</h2>
              <p className="text-zinc-500 text-xs leading-relaxed">{t("home.custom.desc")}</p>
            </div>
          </Link>
        </div>

        {/* Recommendation based on weakness pattern */}
        {weakDim && (
          <div className="max-w-2xl w-full mb-10">
            <Link href="/practice?mode=random">
              <div className="bg-amber-50 border border-amber-200 rounded-2xl px-6 py-5 hover:border-amber-300 hover:shadow-sm transition-all cursor-pointer group">
                <p className="text-sm text-amber-900 leading-relaxed">
                  <span className="font-semibold">{t("home.recommendation.prefix")}</span>{" "}
                  {t(`home.recommendation.weakLabels.${weakDim}`)}
                </p>
                <span className="inline-flex items-center gap-1 mt-3 text-xs font-semibold text-amber-700 group-hover:text-amber-900 transition-colors">
                  {t("home.recommendation.cta")}
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2.5 6h7M6 2.5L9.5 6 6 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
            </Link>
          </div>
        )}

        {/* How it works */}
        <div className="max-w-2xl w-full">
          <p className="text-center text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-5">{t("home.howItWorks")}</p>
          <div className="grid grid-cols-4 gap-2 text-center">
            {steps.map((label, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-[11px] font-semibold text-zinc-400">
                  {i + 1}
                </div>
                <span className="text-xs text-zinc-400">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
