"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { Lang, getT, getArr } from "@/lib/i18n";

interface LangCtxValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
  arr: (key: string) => string[];
}

const LangCtx = createContext<LangCtxValue>({
  lang: "en",
  setLang: () => {},
  t: (k) => k,
  arr: () => [],
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");
  const t = getT(lang);
  const arr = getArr(lang);
  return (
    <LangCtx.Provider value={{ lang, setLang, t, arr }}>
      {children}
    </LangCtx.Provider>
  );
}

export function useLanguage() {
  return useContext(LangCtx);
}

export function LangToggle() {
  const { lang, setLang } = useLanguage();
  return (
    <div className="flex items-center bg-stone-100 rounded-xl p-1 gap-0.5">
      <button
        onClick={() => setLang("en")}
        className={`px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer ${
          lang === "en"
            ? "bg-white text-stone-900 shadow-sm"
            : "text-stone-400 hover:text-stone-600"
        }`}
      >
        EN
      </button>
      <button
        onClick={() => setLang("zh")}
        className={`px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer ${
          lang === "zh"
            ? "bg-white text-stone-900 shadow-sm"
            : "text-stone-400 hover:text-stone-600"
        }`}
      >
        中文
      </button>
    </div>
  );
}
