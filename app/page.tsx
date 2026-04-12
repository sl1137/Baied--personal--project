"use client";

import Link from "next/link";
import { useLanguage, LangToggle } from "@/components/LanguageProvider";

export default function Home() {
  const { t, arr } = useLanguage();
  const steps = arr("home.steps");

  return (
    <main className="flex flex-col min-h-screen">
      <header className="px-8 py-5 border-b border-stone-200 flex items-center justify-between">
        <span className="text-stone-900 font-semibold tracking-tight text-lg">Structure Coach</span>
        <div className="flex items-center gap-4">
          <Link href="/archive" className="flex items-center gap-1.5 text-stone-400 hover:text-stone-700 text-sm">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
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
        <div className="max-w-2xl w-full text-center mb-14">
          <h1 className="text-5xl font-semibold tracking-tight text-stone-900 mb-5 leading-tight whitespace-pre-line">
            {t("home.title")}
          </h1>
          <p className="text-xl text-stone-500 leading-relaxed">{t("home.subtitle")}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-2xl mb-14">
          <Link href="/practice?mode=scenario">
            <div className="bg-stone-900 rounded-2xl p-6 h-full cursor-pointer hover:bg-stone-800">
              <div className="w-8 h-8 rounded-lg bg-stone-700 flex items-center justify-center mb-4">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <rect x="2" y="2" width="5" height="5" rx="1" stroke="#d6d3d1" strokeWidth="1.4"/>
                  <rect x="9" y="2" width="5" height="5" rx="1" stroke="#d6d3d1" strokeWidth="1.4"/>
                  <rect x="2" y="9" width="5" height="5" rx="1" stroke="#d6d3d1" strokeWidth="1.4"/>
                  <rect x="9" y="9" width="5" height="5" rx="1" stroke="#d6d3d1" strokeWidth="1.4"/>
                </svg>
              </div>
              <h2 className="text-base font-semibold text-white mb-1.5">{t("home.scenario.title")}</h2>
              <p className="text-stone-400 text-sm leading-relaxed">{t("home.scenario.desc")}</p>
            </div>
          </Link>

          <Link href="/practice?mode=random">
            <div className="bg-white rounded-2xl border border-stone-200 p-6 h-full cursor-pointer hover:border-stone-400 hover:shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center mb-4">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M2 5h2.5M11.5 5H14M14 5l-2-2M14 5l-2 2" stroke="#78716c" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 11h2.5M11.5 11H14M14 11l-2-2M14 11l-2 2" stroke="#78716c" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="5.5" cy="5" r="1" fill="#78716c"/>
                  <circle cx="8" cy="8" r="1" fill="#78716c"/>
                  <circle cx="5.5" cy="11" r="1" fill="#78716c"/>
                </svg>
              </div>
              <h2 className="text-base font-semibold text-stone-900 mb-1.5">{t("home.random.title")}</h2>
              <p className="text-stone-500 text-sm leading-relaxed">{t("home.random.desc")}</p>
            </div>
          </Link>

          <Link href="/practice?mode=custom">
            <div className="bg-white rounded-2xl border border-stone-200 p-6 h-full cursor-pointer hover:border-stone-400 hover:shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center mb-4">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M11 2.5a1.5 1.5 0 012.12 2.12L5.5 12.24l-3 .76.76-3L11 2.5z" stroke="#78716c" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h2 className="text-base font-semibold text-stone-900 mb-1.5">{t("home.custom.title")}</h2>
              <p className="text-stone-500 text-sm leading-relaxed">{t("home.custom.desc")}</p>
            </div>
          </Link>
        </div>

        <div className="max-w-2xl w-full">
          <p className="text-center text-xs text-stone-400 uppercase tracking-wider mb-6">{t("home.howItWorks")}</p>
          <div className="grid grid-cols-4 gap-2 text-center">
            {steps.map((label, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-xs font-semibold text-stone-500">
                  {i + 1}
                </div>
                <span className="text-xs text-stone-400">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
