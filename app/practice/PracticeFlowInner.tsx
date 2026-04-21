"use client";

import { useState, useRef, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Mode, PracticeStep, Session, Frame, FeedbackData, ComparisonData,
  Scenario, ArchivedSession, FrameStepDiagnosis, FrameStepStatus,
} from "@/lib/types";
import { SCENARIOS_BY_CATEGORY, TOPIC_CATEGORIES, TOPIC_CATEGORIES_ZH } from "@/lib/scenarios";
import { getCustomScenarios, saveCustomScenario, saveArchivedSession, generateId } from "@/lib/storage";
import { useLanguage, LangToggle } from "@/components/LanguageProvider";
import { ReportBody } from "@/components/ReportSections";

const emptySession = (mode: Mode): Session => ({
  mode, taskType: "concept", audience: "general",
  focusTags: [], oneLineGoal: "", v1Text: "", v2Text: "",
});

// ─── Shared UI ────────────────────────────────────────────────────────────────

function PageShell({
  step,
  onBack,
  children,
}: {
  step: PracticeStep;
  onBack?: () => void;
  children: React.ReactNode;
}) {
  const { t, arr } = useLanguage();
  const steps: PracticeStep[] = ["setup", "explain", "feedback", "revision", "compare"];
  const stepLabels = arr("steps");
  const currentIndex = steps.indexOf(step);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <header className="px-8 py-4 bg-white border-b border-zinc-100 flex items-center justify-between sticky top-0 z-20">
        <Link href="/" className="text-zinc-900 font-semibold tracking-tight text-base hover:opacity-60 transition-opacity">
          Structure Coach
        </Link>
        <div className="flex items-center gap-6">
          {/* Progress */}
          <LangToggle />
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center px-4 py-10">
        <div className="w-full max-w-5xl">
          <div className="mb-8">
            {onBack ? (
              <button
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-700 transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M9 2L5 7l4 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t("common.back")}
              </button>
            ) : (
              <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-700 transition-colors">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M9 2L5 7l4 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t("nav.backToHome")}
              </Link>
            )}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

function Btn({ children, onClick, disabled, variant = "primary", loading }: {
  children: React.ReactNode; onClick?: () => void; disabled?: boolean;
  variant?: "primary" | "secondary" | "ghost"; loading?: boolean;
}) {
  const base = "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all";
  const variants = {
    primary: "bg-zinc-900 text-white hover:bg-zinc-700 active:bg-zinc-800",
    secondary: "bg-zinc-100 text-zinc-700 hover:bg-zinc-200",
    ghost: "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100",
  };
  return (
    <button className={`${base} ${variants[variant]}`} onClick={onClick} disabled={disabled || loading}>
      {loading && (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
      )}
      {children}
    </button>
  );
}

function ArrowRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M3 7h8M7 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Voice Input ──────────────────────────────────────────────────────────────

function VoiceMicBtn({ onAppend }: { onAppend: (text: string) => void }) {
  const { t } = useLanguage();
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const recRef = useRef<any>(null);

  const supported = typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  const start = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;

    rec.onstart = () => setListening(true);
    rec.onend = () => { setListening(false); setInterim(""); };
    rec.onerror = () => { setListening(false); setInterim(""); };
    rec.onresult = (e: any) => {
      let interimBuf = "";
      let finalBuf = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalBuf += t;
        else interimBuf += t;
      }
      if (finalBuf) onAppend(finalBuf);
      setInterim(interimBuf);
    };

    recRef.current = rec;
    rec.start();
  };

  const stop = () => recRef.current?.stop();

  if (!supported) return null;

  return (
    <div className="flex flex-col items-start gap-1">
      {interim && (
        <p className="text-xs text-zinc-400 italic px-1">{interim}…</p>
      )}
      <button
        type="button"
        onClick={listening ? stop : start}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
          listening
            ? "bg-red-50 text-red-500 border-red-200 hover:bg-red-100"
            : "bg-white text-zinc-500 border-zinc-200 hover:border-zinc-400 hover:text-zinc-700"
        }`}
      >
        {listening ? (
          <>
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            {t("common.stopRecording")}
          </>
        ) : (
          <>
            <svg width="11" height="13" viewBox="0 0 11 13" fill="none">
              <rect x="3" y="0.5" width="5" height="7" rx="2.5" fill="currentColor"/>
              <path d="M1 6.5a4.5 4.5 0 009 0" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
              <path d="M5.5 11v1.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
            {t("common.speak")}
          </>
        )}
      </button>
    </div>
  );
}

// ─── Frame Visual — clean numbered steps ──────────────────────────────────────

function FrameVisual({ frame, compact = false, minimal = false }: { frame: Frame; compact?: boolean; minimal?: boolean }) {
  const cols = frame.scaffolds.slice(0, 4);
  return (
    <div>
      {/* Step row — same grid as text so dots center over columns */}
      <div
        className={`grid relative ${minimal ? "" : "mb-3"}`}
        style={{ gridTemplateColumns: `repeat(${cols.length}, 1fr)` }}
      >
        {/* Connecting line behind dots — centered between first and last dot */}
        <div
          className="absolute top-[18px] h-px bg-zinc-200 z-0"
          style={{ left: `${50 / cols.length}%`, right: `${50 / cols.length}%` }}
        />
        {cols.map((_, i) => (
          <div key={i} className="flex flex-col items-center relative z-10">
            <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">
              Step {i + 1}
            </p>
            <div className="w-2 h-2 rounded-full bg-zinc-900" />
          </div>
        ))}
      </div>

      {/* Questions — hidden in minimal mode */}
      {!minimal && (
        <div
          className="grid gap-x-4"
          style={{ gridTemplateColumns: `repeat(${cols.length}, 1fr)` }}
        >
          {cols.map((scaffold, i) => (
            <p key={i} className={`text-center text-zinc-600 leading-relaxed ${compact ? "text-[11px]" : "text-xs"}`}>
              {scaffold}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Scenario card ─────────────────────────────────────────────────────────────

function ScenarioCard({ scenario, selected, onSelect }: {
  scenario: Scenario; selected: boolean; onSelect: (s: Scenario) => void;
}) {
  return (
    <button
      onClick={() => onSelect(scenario)}
      className={`w-full text-left rounded-2xl border p-4 cursor-pointer min-h-[96px] flex flex-col transition-all ${
        selected ? "border-zinc-900 bg-white shadow-sm" : "border-zinc-200 bg-white hover:border-zinc-400"
      }`}
    >
      <p className={`text-sm font-semibold mb-1 ${selected ? "text-zinc-900" : "text-zinc-800"}`}>
        {scenario.title}
      </p>
      <p className="text-xs text-zinc-500 leading-snug flex-1">{scenario.description}</p>
      <div className="mt-3 pt-3 border-t border-zinc-100 flex flex-wrap gap-1.5">
        {scenario.preset.suggestedFocusTags.map((tag) => (
          <span key={tag} className={`text-xs px-2 py-0.5 rounded-full border ${
            selected ? "bg-zinc-900 text-white border-zinc-900" : "bg-zinc-50 text-zinc-500 border-zinc-200"
          }`}>{tag}</span>
        ))}
      </div>
    </button>
  );
}

// ─── Setup: Scenario ──────────────────────────────────────────────────────────

function ScenarioSetup({ session, onChange, onNext }: {
  session: Session; onChange: (u: Partial<Session>) => void; onNext: () => void;
}) {
  const { t } = useLanguage();
  const [selectedId, setSelectedId] = useState<string | undefined>(session.scenarioId);
  const [modalScenario, setModalScenario] = useState<Scenario | null>(null);
  const [topicDraft, setTopicDraft] = useState(session.oneLineGoal || "");
  const customScenarios = getCustomScenarios();

  const handleSelect = (scenario: Scenario) => {
    setTopicDraft("");
    setModalScenario(scenario);
  };

  const handleConfirm = () => {
    if (!modalScenario || !topicDraft.trim()) return;
    setSelectedId(modalScenario.id);
    onChange({
      scenarioId: modalScenario.id, scenarioTitle: modalScenario.title,
      taskType: modalScenario.preset.taskType, audience: modalScenario.preset.audience,
      oneLineGoal: topicDraft.trim(), focusTags: modalScenario.preset.suggestedFocusTags,
    });
    setModalScenario(null);
    onNext();
  };

  const handleDismiss = () => setModalScenario(null);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-zinc-900 mb-2">{t("setup.scenario.title")}</h1>
        <p className="text-zinc-500 text-sm">{t("setup.scenario.subtitle")}</p>
      </div>

      {customScenarios.length > 0 && (
        <div className="mb-6">
          <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-3">{t("setup.scenario.myScenarios")}</p>
          <div className="grid grid-cols-2 gap-3">
            {customScenarios.map((s) => (
              <ScenarioCard key={s.id} scenario={s} selected={selectedId === s.id} onSelect={handleSelect} />
            ))}
          </div>
        </div>
      )}

      <div className="mb-6">
        <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-3">{t("setup.scenario.career")}</p>
        <div className="grid grid-cols-2 gap-3">
          {SCENARIOS_BY_CATEGORY.career.map((s) => (
            <ScenarioCard key={s.id} scenario={s} selected={selectedId === s.id} onSelect={handleSelect} />
          ))}
        </div>
      </div>

      <div className="mb-8">
        <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-3">{t("setup.scenario.academic")}</p>
        <div className="grid grid-cols-2 gap-3">
          {SCENARIOS_BY_CATEGORY.academic.map((s) => (
            <ScenarioCard key={s.id} scenario={s} selected={selectedId === s.id} onSelect={handleSelect} />
          ))}
        </div>
      </div>

      {/* Modal */}
      {modalScenario && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }}
          onClick={handleDismiss}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5">
              <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">
                {modalScenario.title}
              </p>
              <p className="text-zinc-500 text-sm">{modalScenario.description}</p>
            </div>

            <label className="block text-base font-semibold text-zinc-900 mb-3">
              {t("setup.scenario.whatExplain")}
            </label>
            <textarea
              value={topicDraft}
              onChange={(e) => setTopicDraft(e.target.value)}
              placeholder={modalScenario.preset.exampleGoal}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-zinc-900 placeholder:text-zinc-300 text-sm focus:outline-none focus:border-zinc-900 mb-6 resize-none min-h-[100px]"
              autoFocus
            />

            <div className="flex gap-3 justify-end">
              <Btn variant="ghost" onClick={handleDismiss}>{t("common.cancel")}</Btn>
              <Btn onClick={handleConfirm} disabled={!topicDraft.trim()}>
                {t("setup.scenario.startBtn")} <ArrowRight />
              </Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Setup: Random ────────────────────────────────────────────────────────────

function RandomSetup({ session, onChange, onNext }: {
  session: Session; onChange: (u: Partial<Session>) => void; onNext: () => void;
}) {
  const { t, lang } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState("");
  const [keyword, setKeyword] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generated, setGenerated] = useState<{ scenario?: string; question?: string } | null>(
    session.randomQuestion ? { question: session.randomQuestion } : null
  );

  const selectedCat = TOPIC_CATEGORIES.find((c) => c.id === selectedCategory);
  const catLabel = (cat: typeof TOPIC_CATEGORIES[number]) =>
    lang === "zh" ? (TOPIC_CATEGORIES_ZH[cat.id] || cat.label) : cat.label;

  const handleGenerate = async () => {
    setGenerating(true); setError(null);
    try {
      const res = await fetch("/api/generate-question", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: selectedCat?.label || selectedCategory, keyword }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setGenerated({ scenario: data.scenario, question: data.question });
      onChange({
        randomTopic: keyword || selectedCat?.label || "",
        randomQuestion: data.question,
        taskType: data.taskType || "concept",
        audience: data.suggestedAudience || "general",
        oneLineGoal: data.question,
        scenarioTitle: `Random: ${selectedCat?.label || selectedCategory}`,
      });
    } catch { setError(t("errors.question")); }
    finally { setGenerating(false); }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-zinc-900 mb-2">{t("setup.random.title")}</h1>
        <p className="text-zinc-500 text-sm">{t("setup.random.subtitle")}</p>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-6">
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-sm font-medium text-zinc-700 mb-2">{t("setup.random.topicArea")}</p>
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full appearance-none px-4 py-3 rounded-xl border border-zinc-200 text-sm text-zinc-900 bg-white focus:outline-none focus:border-zinc-400 cursor-pointer pr-10"
              >
                <option value="" disabled>{t("setup.random.selectTopic")}</option>
                {TOPIC_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>{catLabel(cat)}</option>
                ))}
              </select>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none">
                <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-700 mb-2">
              {t("setup.random.keyword")} <span className="text-zinc-400 font-normal">{t("setup.random.optional")}</span>
            </p>
            <input type="text" value={keyword} onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && selectedCategory && handleGenerate()}
              placeholder={selectedCat?.examples.slice(0, 2).join(", ") || "e.g. machine learning..."}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-zinc-900 placeholder:text-zinc-300 text-sm focus:outline-none focus:border-zinc-400"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <Btn variant="secondary" onClick={handleGenerate} disabled={!selectedCategory} loading={generating}>
            {generated ? t("setup.random.regenerateBtn") : t("setup.random.generateBtn")}
          </Btn>
        </div>
      </div>

      {generated?.question && (
        <div className="bg-zinc-900 rounded-2xl p-6 mb-6">
          {generated.scenario && (
            <>
              <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest mb-2">{t("setup.random.yourScenario")}</p>
              <p className="text-sm text-zinc-300 leading-relaxed mb-4">{generated.scenario}</p>
            </>
          )}
          <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">{t("setup.random.yourQuestion")}</p>
          <p className="text-white text-base leading-relaxed">{generated.question}</p>
        </div>
      )}

      {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

      {generated?.question && (
        <div className="flex justify-end">
          <Btn onClick={onNext}>{t("setup.random.startBtn")} <ArrowRight /></Btn>
        </div>
      )}
    </div>
  );
}

// ─── Setup: Custom ────────────────────────────────────────────────────────────

function CustomSetup({ session, onChange, onNext }: {
  session: Session; onChange: (u: Partial<Session>) => void; onNext: () => void;
}) {
  const { t } = useLanguage();
  const [description, setDescription] = useState("");
  const [polishing, setPolishing] = useState(false);
  const [polished, setPolished] = useState<Partial<Scenario> | null>(null);
  const [saveToLibrary, setSaveToLibrary] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handlePolish = async () => {
    setPolishing(true); setError(null);
    try {
      const res = await fetch("/api/polish-scenario", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setPolished(data);
      onChange({
        scenarioTitle: data.title, taskType: data.preset?.taskType || "concept",
        audience: data.preset?.audience || "general",
        oneLineGoal: data.preset?.exampleGoal || description,
        focusTags: data.preset?.suggestedFocusTags || [],
      });
    } catch { setError(t("errors.polish")); }
    finally { setPolishing(false); }
  };

  const handleStart = () => {
    if (polished && saveToLibrary) {
      const inferredCategory: "career" | "academic" =
        polished.category === "academic" ? "academic" : "career";
      const newScenario: Scenario = {
        id: `custom-${generateId()}`, title: polished.title || "My scenario",
        category: inferredCategory, description: polished.description || description,
        preset: polished.preset as Scenario["preset"],
      };
      saveCustomScenario(newScenario);
      onChange({ scenarioId: newScenario.id });
    }
    onNext();
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-zinc-900 mb-2">{t("setup.custom.title")}</h1>
        <p className="text-zinc-500 text-sm">{t("setup.custom.subtitle")}</p>
      </div>

      {!polished ? (
        <>
          <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-6">
            <label className="block text-sm font-medium text-zinc-700 mb-3">{t("setup.custom.whatPractice")}</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder={t("setup.custom.placeholder")}
              className="w-full min-h-[120px] text-zinc-900 placeholder:text-zinc-300 text-sm leading-relaxed focus:outline-none resize-none"
              autoFocus />
          </div>
          {error && <p className="text-sm text-red-500 mb-4">{error}</p>}
          <div className="flex justify-end">
            <Btn onClick={handlePolish} disabled={description.trim().length <= 10} loading={polishing}>
              {t("setup.custom.refineBtn")} <ArrowRight />
            </Btn>
          </div>
        </>
      ) : (
        <>
          <div className="bg-white rounded-2xl border-2 border-zinc-900 p-6 mb-4">
            <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-4">{t("setup.custom.yourScenario")}</p>
            <p className="font-semibold text-zinc-900 text-base mb-1">{polished.title}</p>
            <p className="text-sm text-zinc-500 mb-4">{polished.description}</p>
            <div className="flex flex-wrap gap-2">
              {(polished.preset as Scenario["preset"])?.suggestedFocusTags?.map((tag) => (
                <span key={tag} className="text-xs bg-zinc-900 text-white px-2.5 py-1 rounded-full">{tag}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3 mb-6 px-1">
            <button onClick={() => setSaveToLibrary(!saveToLibrary)}
              className={`w-5 h-5 rounded border flex items-center justify-center cursor-pointer flex-shrink-0 transition-colors ${
                saveToLibrary ? "bg-zinc-900 border-zinc-900" : "border-zinc-300"
              }`}>
              {saveToLibrary && (
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path d="M2 5l2.5 2.5L8 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
            <span className="text-sm text-zinc-600">{t("setup.custom.saveToLibrary")}</span>
          </div>
          <div className="flex justify-between">
            <Btn variant="ghost" onClick={() => setPolished(null)}>{t("common.edit")}</Btn>
            <Btn onClick={handleStart}>{t("setup.custom.startBtn")} <ArrowRight /></Btn>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Explain ──────────────────────────────────────────────────────────────────

function ExplainStep({ session, onChange, onNext }: {
  session: Session; onChange: (u: Partial<Session>) => void; onNext: () => void;
}) {
  const { t } = useLanguage();
  const canSubmit = session.v1Text.trim().length > 20;

  return (
    <div>
      {session.mode === "random" && session.randomQuestion ? (
        <div className="bg-zinc-900 rounded-2xl px-6 py-5 mb-8">
          <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">{t("explain.yourQuestion")}</p>
          <p className="text-white text-base leading-relaxed">{session.randomQuestion}</p>
        </div>
      ) : session.oneLineGoal ? (
        <div className="bg-zinc-900 rounded-2xl px-6 py-5 mb-8">
          {session.scenarioTitle && (
            <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest mb-2">{session.scenarioTitle}</p>
          )}
          <p className="text-white text-base leading-relaxed">{session.oneLineGoal}</p>
          {session.focusTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {session.focusTags.map((tag) => (
                <span key={tag} className="text-xs bg-zinc-800 border border-zinc-700 text-zinc-400 px-2 py-0.5 rounded-full">{tag}</span>
              ))}
            </div>
          )}
        </div>
      ) : null}

      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-zinc-900 mb-2">{t("explain.title")}</h1>
        <p className="text-zinc-500 text-sm">{t("explain.subtitle")}</p>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-6">
        <textarea value={session.v1Text} onChange={(e) => onChange({ v1Text: e.target.value })}
          placeholder={t("explain.placeholder")}
          className="w-full min-h-[240px] text-zinc-900 placeholder:text-zinc-300 text-sm leading-relaxed focus:outline-none resize-none"
          autoFocus />
        <div className="flex justify-between items-center mt-4 pt-4 border-t border-zinc-100">
          <div className="flex items-center gap-3">
            <span className="text-xs text-zinc-400">{session.v1Text.length} {t("explain.chars")}</span>
            {session.v1Text.length > 0 && session.v1Text.length < 20 && (
              <span className="text-xs text-amber-500">{t("explain.tooShort")}</span>
            )}
          </div>
          <VoiceMicBtn onAppend={(text) => onChange({ v1Text: session.v1Text + (session.v1Text ? " " : "") + text })} />
        </div>
      </div>

      <div className="flex justify-end">
        <Btn onClick={onNext} disabled={!canSubmit}>{t("explain.getBtn")} <ArrowRight /></Btn>
      </div>
    </div>
  );
}

// ─── Feedback ─────────────────────────────────────────────────────────────────

function FeedbackStep({ session, onChooseFrame }: { session: Session; onChooseFrame: (f: Frame) => void }) {
  const { t } = useLanguage();
  const feedback = session.feedback!;
  const recIdx = feedback.recommendedFrameIndex ?? 0;
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [expandedAltIdx, setExpandedAltIdx] = useState<number | null>(null);

  const recommendedFrame = feedback.suggestedFrames[recIdx];
  const alternativeFrames = feedback.suggestedFrames.filter((_, i) => i !== recIdx);

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 mb-1">{t("feedback.title")}</h1>
        <p className="text-zinc-500 text-sm">{t("feedback.subtitle")}</p>
      </div>

      {/* Overall read */}
      <div className="bg-white rounded-2xl border border-zinc-200 px-6 py-5">
        <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">{t("feedback.overallRead")}</p>
        <p className="text-zinc-700 text-sm leading-relaxed">{feedback.overallRead}</p>
      </div>

      {/* Strengths + Improvements */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-zinc-200 px-5 py-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-4 rounded-full bg-emerald-400" />
            <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">{t("feedback.whatsWorking")}</p>
          </div>
          <ul className="space-y-2.5">
            {feedback.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-zinc-600 leading-relaxed">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 px-5 py-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-4 rounded-full bg-amber-400" />
            <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">{t("feedback.whatToImprove")}</p>
          </div>
          <ul className="space-y-2.5">
            {feedback.improvements.map((imp, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-zinc-600 leading-relaxed">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                {imp}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Section divider */}
      <div className="flex items-center gap-4 py-2">
        <div className="flex-1 h-px bg-zinc-200" />
        <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest whitespace-nowrap">
          {t("feedback.chooseFrame")}
        </span>
        <div className="flex-1 h-px bg-zinc-200" />
      </div>

      {/* Recommendation reason */}
      {feedback.recommendationReason && (
        <p className="text-sm text-zinc-500 text-center">{feedback.recommendationReason}</p>
      )}

      {/* Recommended frame — main CTA */}
      {recommendedFrame && (
        <button onClick={() => onChooseFrame(recommendedFrame)} className="w-full text-left group">
          <div className="bg-white rounded-2xl border-2 border-zinc-900 overflow-hidden hover:shadow-md hover: transition-all">
            <div className="flex items-center justify-between px-5 py-3 bg-zinc-900">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-200" />
                <span className="text-xs font-medium text-white">{t("feedback.recommended")}</span>
              </div>
              <span className="text-xs text-zinc-400 group-hover:text-white transition-colors flex items-center gap-1">
                {t("feedback.useThis")}
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2.5 6h7M6 2.5L9.5 6 6 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
            <div className="p-5">
              <p className="font-semibold text-zinc-900 mb-1">{recommendedFrame.title}</p>
              <p className="text-xs text-zinc-500 mb-5">{recommendedFrame.description}</p>
              <FrameVisual frame={recommendedFrame} />
            </div>
          </div>
        </button>
      )}

      {/* Alternatives — collapsed */}
      <div className="rounded-2xl border border-zinc-200 overflow-hidden bg-white">
        <button
          onClick={() => setShowAlternatives(!showAlternatives)}
          className="w-full flex items-center justify-between px-5 py-4 hover:bg-zinc-50 transition-colors outline-none focus:outline-none"
        >
          <span className="text-sm text-zinc-600">{t("feedback.otherOptions")} ({alternativeFrames.length})</span>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
            className={`text-zinc-400 transition-transform duration-200 ${showAlternatives ? "rotate-180" : ""}`}>
            <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {showAlternatives && (
          <div className="border-t border-zinc-100 divide-y divide-zinc-100">
            {alternativeFrames.map((frame, i) => {
              const isExpanded = expandedAltIdx === i;
              return (
                <div key={i} className="bg-white">
                  {/* Header — toggles expansion */}
                  <button
                    onClick={() => setExpandedAltIdx(isExpanded ? null : i)}
                    className="w-full text-left px-5 py-4 hover:bg-zinc-50 transition-colors flex items-center justify-between gap-4 outline-none focus:outline-none"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-zinc-900 text-sm mb-0.5">{frame.title}</p>
                      <p className="text-xs text-zinc-500">{frame.description}</p>
                    </div>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
                      className={`text-zinc-400 flex-shrink-0 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}>
                      <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>

                  {/* Expanded panel */}
                  {isExpanded && (
                    <div className="px-5 pt-3 pb-5 border-t border-zinc-100 bg-zinc-50/50">
                      <FrameVisual frame={frame} />
                      <div className="flex justify-end mt-5">
                        <Btn onClick={() => onChooseFrame(frame)}>
                          {t("feedback.useThis")} <ArrowRight />
                        </Btn>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Revision ─────────────────────────────────────────────────────────────────

function StepStatusBadge({ status }: { status: FrameStepStatus }) {
  const { t } = useLanguage();
  const styles = {
    covered: { wrap: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: "✓", label: t("revision.statusCovered") },
    partial: { wrap: "bg-amber-50 text-amber-700 border-amber-200",       icon: "!", label: t("revision.statusPartial") },
    missing: { wrap: "bg-rose-50 text-rose-700 border-rose-200",          icon: "×", label: t("revision.statusMissing") },
  } as const;
  const s = styles[status];
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${s.wrap}`}>
      <span className="leading-none">{s.icon}</span>
      {s.label}
    </span>
  );
}

function FrameDiagnosticGrid({ frame, diagnosis }: {
  frame: Frame; diagnosis: FrameStepDiagnosis[] | null;
}) {
  const cols = frame.scaffolds.slice(0, 4);
  // Single grid laid out row-major so each row (label / question / badge / note)
  // shares the same auto-sized height across every column. This guarantees
  // alignment even when scaffold questions or notes wrap to different line counts.
  const gridStyle = {
    gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))`,
  };
  return (
    <div className="grid gap-x-5 gap-y-2" style={gridStyle}>
      {cols.map((_, i) => (
        <p key={`label-${i}`} className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">
          Step {i + 1}
        </p>
      ))}
      {cols.map((scaffold, i) => (
        <p key={`q-${i}`} className="text-[12px] font-medium text-zinc-800 leading-snug self-start">
          {scaffold}
        </p>
      ))}
      {cols.map((_, i) => {
        const d = diagnosis?.[i];
        return (
          <div key={`badge-${i}`} className="self-start">
            {d ? (
              <StepStatusBadge status={d.status} />
            ) : (
              <span className="inline-block w-14 h-4 rounded-full bg-zinc-100 animate-pulse" />
            )}
          </div>
        );
      })}
      {cols.map((_, i) => {
        const d = diagnosis?.[i];
        return d ? (
          <p key={`note-${i}`} className="text-[11px] text-zinc-500 leading-relaxed self-start">
            {d.note}
          </p>
        ) : (
          <div key={`note-${i}`} className="space-y-1 self-start">
            <span className="block w-full h-2 rounded bg-zinc-100 animate-pulse" />
            <span className="block w-3/4 h-2 rounded bg-zinc-100 animate-pulse" />
          </div>
        );
      })}
    </div>
  );
}

function RevisionStep({ session, onChange, onNext }: {
  session: Session; onChange: (u: Partial<Session>) => void; onNext: () => void;
}) {
  const { t } = useLanguage();
  const frame = session.chosenFrame!;
  const [diagnosis, setDiagnosis] = useState<FrameStepDiagnosis[] | null>(
    session.frameDiagnosis ?? null
  );
  const [showOriginal, setShowOriginal] = useState(false);

  useEffect(() => {
    if (diagnosis) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/diagnose-frame", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            explanation: session.v1Text,
            frame,
            taskType: session.taskType,
            audience: session.audience,
          }),
        });
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        if (cancelled) return;
        const steps: FrameStepDiagnosis[] = Array.isArray(data.steps) ? data.steps : [];
        setDiagnosis(steps);
        onChange({ frameDiagnosis: steps });
      } catch {
        if (!cancelled) setDiagnosis([]);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame.title]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-zinc-900 mb-1">{t("revision.title")}</h1>
        <p className="text-zinc-500 text-sm">{t("revision.subtitle")}</p>
      </div>

      {/* Top: Frame + per-step diagnosis */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden mb-4">
        <div className="bg-zinc-900 px-5 py-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-0.5">
              {t("revision.recommendedFrame")}
            </p>
            <p className="text-white font-semibold text-sm">{frame.title}</p>
          </div>
          {!diagnosis && (
            <p className="text-[11px] text-zinc-400 italic">{t("revision.diagnosing")}</p>
          )}
        </div>
        <div className="px-5 py-5">
          <FrameDiagnosticGrid frame={frame} diagnosis={diagnosis} />
        </div>
      </div>

      {/* Collapsible: View original answer */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden mb-5">
        <button
          onClick={() => setShowOriginal((v) => !v)}
          className="w-full px-5 py-3 flex items-center justify-between text-left hover:bg-zinc-50 transition-colors outline-none focus:outline-none cursor-pointer"
        >
          <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">
            {showOriginal ? t("revision.hideOriginal") : t("revision.viewOriginal")}
          </span>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
            className={`text-zinc-400 transition-transform ${showOriginal ? "rotate-180" : ""}`}>
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {showOriginal && (
          <div className="px-5 pb-5 pt-1 border-t border-zinc-100">
            <p className="text-xs text-zinc-500 leading-relaxed whitespace-pre-wrap">{session.v1Text}</p>
          </div>
        )}
      </div>

      {/* Bottom: full-width revised answer textarea */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
        <div className="px-5 pt-5 pb-3 border-b border-zinc-100">
          <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest">
            {t("revision.yourRevision")}
          </p>
        </div>
        <textarea
          value={session.v2Text}
          onChange={(e) => onChange({ v2Text: e.target.value })}
          placeholder={t("revision.placeholder")}
          className="w-full px-5 py-4 text-zinc-900 placeholder:text-zinc-300 text-sm leading-relaxed focus:outline-none resize-none min-h-[360px]"
          autoFocus
        />
        <div className="flex items-center justify-between px-5 pb-5 pt-3 border-t border-zinc-100">
          <div className="flex items-center gap-3">
            <span className="text-xs text-zinc-400">{session.v2Text.length} {t("explain.chars")}</span>
            <VoiceMicBtn onAppend={(text) => onChange({ v2Text: session.v2Text + (session.v2Text ? " " : "") + text })} />
          </div>
          <Btn onClick={onNext} disabled={session.v2Text.trim().length < 20}>
            {t("revision.compareBtn")} <ArrowRight />
          </Btn>
        </div>
      </div>
    </div>
  );
}

// ─── Compare ──────────────────────────────────────────────────────────────────

function CompareStep({ session, onReviseAgain, onViewReport }: {
  session: Session; onReviseAgain: () => void; onViewReport: () => void;
}) {
  const { t } = useLanguage();
  const comparison = session.comparison!;
  const [showVersions, setShowVersions] = useState(false);

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 mb-1">{t("compare.title")}</h1>
        <p className="text-zinc-500 text-sm">{t("compare.subtitle")}</p>
      </div>

      {/* Summary blocks — primary focus */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-zinc-200 px-5 py-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-4 rounded-full bg-emerald-400" />
            <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">{t("compare.whatImproved")}</p>
          </div>
          <ul className="space-y-2.5">
            {comparison.whatImproved.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-zinc-700 leading-snug">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {comparison.stillNeeds.length > 0 && (
          <div className="bg-white rounded-2xl border border-zinc-200 px-5 py-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1.5 h-4 rounded-full bg-amber-400" />
              <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">{t("compare.stillNeeds")}</p>
            </div>
            <ul className="space-y-2.5">
              {comparison.stillNeeds.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-zinc-700 leading-snug">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Collapsible: View both versions */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
        <button
          onClick={() => setShowVersions((v) => !v)}
          className="w-full px-5 py-3 flex items-center justify-between text-left hover:bg-zinc-50 transition-colors outline-none focus:outline-none cursor-pointer"
        >
          <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">
            {t("compare.viewVersions")}
          </span>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
            className={`text-zinc-400 transition-transform ${showVersions ? "rotate-180" : ""}`}>
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {showVersions && (
          <div className="grid sm:grid-cols-2 gap-4 px-5 pb-5 pt-1 border-t border-zinc-100">
            <div className="bg-zinc-50 rounded-xl border border-zinc-200 p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-5 h-5 rounded-full bg-zinc-200 flex items-center justify-center">
                  <span className="text-[10px] font-bold text-zinc-500">1</span>
                </div>
                <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest">{t("compare.v1")}</p>
              </div>
              <p className="text-xs text-zinc-600 leading-relaxed whitespace-pre-wrap">{session.v1Text}</p>
            </div>
            <div className="bg-white rounded-xl border-2 border-zinc-900 p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-5 h-5 rounded-full bg-zinc-900 flex items-center justify-center">
                  <span className="text-[10px] font-bold text-white">2</span>
                </div>
                <p className="text-[11px] font-semibold text-zinc-700 uppercase tracking-widest">{t("compare.v2")}</p>
              </div>
              <p className="text-xs text-zinc-800 leading-relaxed whitespace-pre-wrap">{session.v2Text}</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3 justify-between items-center pt-2">
        <Btn variant="ghost" onClick={onReviseAgain}>{t("compare.reviseAgain")}</Btn>
        <Btn onClick={onViewReport}>
          {t("compare.viewReport")} <ArrowRight />
        </Btn>
      </div>
    </div>
  );
}

// ─── Report ───────────────────────────────────────────────────────────────────

function ReportStep({ session, onNewPractice, onSaveArchive, saved }: {
  session: Session; onNewPractice: () => void; onSaveArchive: () => void; saved?: boolean;
}) {
  const { t } = useLanguage();
  const comparison = session.comparison!;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 mb-1">{t("report.title")}</h1>
        <p className="text-zinc-500 text-sm">{t("report.subtitle")}</p>
      </div>

      <ReportBody comparison={comparison} />

      <div className="flex gap-3 justify-end items-center pt-2">
        <Btn variant="secondary" onClick={onNewPractice}>{t("compare.newPractice")}</Btn>
        {saved ? (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 px-5 py-2.5">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3 7.5l3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t("report.saved")}
          </span>
        ) : (
          <Btn onClick={onSaveArchive}>
            {t("compare.saveArchive")}
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 9v2.5a.5.5 0 00.5.5h9a.5.5 0 00.5-.5V9M7 2v7M4.5 6.5L7 9l2.5-2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Btn>
        )}
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function PracticeFlowInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { t } = useLanguage();
  const rawMode = searchParams.get("mode");
  const initialMode: Mode =
    rawMode === "random" ? "random" : rawMode === "custom" ? "custom" : "scenario";

  const [step, setStep] = useState<PracticeStep>("setup");
  const [session, setSession] = useState<Session>(emptySession(initialMode));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (u: Partial<Session>) => setSession((s) => ({ ...s, ...u }));

  const handleFeedbackNext = async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: session.mode, taskType: session.taskType, audience: session.audience,
          scenarioTitle: session.scenarioTitle, oneLineGoal: session.oneLineGoal,
          focusTags: session.focusTags, randomQuestion: session.randomQuestion,
          explanation: session.v1Text,
        }),
      });
      if (!res.ok) throw new Error("Feedback failed");
      const feedback: FeedbackData = await res.json();
      update({ feedback }); setStep("feedback");
    } catch { setError(t("errors.feedback")); }
    finally { setLoading(false); }
  };

  const handleCompareNext = async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch("/api/compare", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          v1Text: session.v1Text, v2Text: session.v2Text,
          taskType: session.taskType, audience: session.audience,
          chosenFrame: session.chosenFrame,
        }),
      });
      if (!res.ok) throw new Error("Compare failed");
      const comparison: ComparisonData = await res.json();
      update({ comparison }); setStep("compare");
    } catch { setError(t("errors.compare")); }
    finally { setLoading(false); }
  };

  const [saved, setSaved] = useState(false);

  const handleSaveArchive = () => {
    const archived: ArchivedSession = {
      id: generateId(), archivedAt: new Date().toISOString(),
      mode: session.mode,
      scenarioTitle: session.scenarioTitle || session.randomQuestion?.slice(0, 60) || "Practice session",
      taskType: session.taskType, v1Text: session.v1Text, v2Text: session.v2Text,
      feedback: session.feedback, comparison: session.comparison,
      focusTags: session.focusTags, randomQuestion: session.randomQuestion,
    };
    saveArchivedSession(archived);
    setSaved(true);
  };

  const getBackHandler = (): (() => void) | undefined => {
    switch (step) {
      case "explain": return () => setStep("setup");
      case "feedback": return () => { update({ feedback: undefined }); setStep("explain"); };
      case "revision": return () => { update({ chosenFrame: undefined }); setStep("feedback"); };
      case "compare": return () => setStep("revision");
      case "report": return () => setStep("compare");
      default: return undefined;
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-40 gap-4">
          <svg className="animate-spin h-6 w-6 text-zinc-300" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        </div>
      );
    }
    if (error) {
      return (
        <div className="flex flex-col items-center justify-center py-32 gap-4 text-center">
          <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 5v5M9 13h.01" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="9" cy="9" r="7.5" stroke="#ef4444" strokeWidth="1.5" />
            </svg>
          </div>
          <p className="text-zinc-700 font-medium text-sm">{t("errors.generic")}</p>
          <p className="text-xs text-zinc-400">{error}</p>
          <Btn variant="secondary" onClick={() => setError(null)}>{t("errors.goBack")}</Btn>
        </div>
      );
    }

    switch (step) {
      case "setup":
        if (session.mode === "random") return <RandomSetup session={session} onChange={update} onNext={() => setStep("explain")} />;
        if (session.mode === "custom") return <CustomSetup session={session} onChange={update} onNext={() => setStep("explain")} />;
        return <ScenarioSetup session={session} onChange={update} onNext={() => setStep("explain")} />;
      case "explain":
        return <ExplainStep session={session} onChange={update} onNext={handleFeedbackNext} />;
      case "feedback":
        return session.feedback ? (
          <FeedbackStep session={session} onChooseFrame={(f) => { update({ chosenFrame: f }); setStep("revision"); }} />
        ) : null;
      case "revision":
        return <RevisionStep session={session} onChange={update} onNext={handleCompareNext} />;
      case "compare":
        return session.comparison ? (
          <CompareStep session={session}
            onReviseAgain={() => { update({ v2Text: "" }); setStep("revision"); }}
            onViewReport={() => setStep("report")}
          />
        ) : null;
      case "report":
        return session.comparison ? (
          <ReportStep session={session}
            onNewPractice={() => { setSession(emptySession(initialMode)); setStep("setup"); setError(null); setSaved(false); }}
            onSaveArchive={handleSaveArchive}
            saved={saved}
          />
        ) : null;
    }
  };

  return (
    <PageShell step={step} onBack={getBackHandler()}>
      {renderContent()}
    </PageShell>
  );
}
