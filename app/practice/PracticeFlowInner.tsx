"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Mode, PracticeStep, Session, Frame, FeedbackData, ComparisonData,
  Scenario, ArchivedSession,
} from "@/lib/types";
import { SCENARIOS_BY_CATEGORY, TOPIC_CATEGORIES } from "@/lib/scenarios";
import { getCustomScenarios, saveCustomScenario, saveArchivedSession, generateId } from "@/lib/storage";
import { useLanguage, LangToggle } from "@/components/LanguageProvider";

const emptySession = (mode: Mode): Session => ({
  mode, taskType: "concept", audience: "general",
  focusTags: [], oneLineGoal: "", v1Text: "", v2Text: "",
});

// ─── Shared UI ────────────────────────────────────────────────────────────────

function PageShell({ step, children }: { step: PracticeStep; children: React.ReactNode }) {
  const { t, arr } = useLanguage();
  const steps: PracticeStep[] = ["setup", "explain", "feedback", "revision", "compare"];
  const stepLabels = arr("steps");
  const currentIndex = steps.indexOf(step);

  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-8 py-5 border-b border-stone-200 flex items-center justify-between">
        <Link href="/" className="text-stone-900 font-semibold tracking-tight text-lg hover:opacity-70">
          Structure Coach
        </Link>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            {steps.map((s, i) => (
              <div key={s} className="flex items-center gap-1.5">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                  i <= currentIndex ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-400"
                }`}>
                  {i < currentIndex ? (
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M2 5l2.5 2.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : i + 1}
                </div>
                {i < steps.length - 1 && (
                  <div className={`w-4 h-px ${i < currentIndex ? "bg-stone-400" : "bg-stone-200"}`} />
                )}
              </div>
            ))}
            <span className="ml-2 text-xs text-stone-400">{stepLabels[currentIndex]}</span>
          </div>
          <LangToggle />
        </div>
      </header>
      <main className="flex-1 flex flex-col items-center px-6 py-10">
        <div className="w-full max-w-2xl">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-stone-700 mb-8">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M9 2L5 7l4 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t("nav.backToHome")}
          </Link>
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
  const base = "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-stone-900 text-white hover:bg-stone-700",
    secondary: "bg-stone-100 text-stone-700 hover:bg-stone-200",
    ghost: "text-stone-500 hover:text-stone-900 hover:bg-stone-100",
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

// ─── Scenario card ─────────────────────────────────────────────────────────────

function ScenarioCard({ scenario, selected, onSelect }: {
  scenario: Scenario; selected: boolean; onSelect: (s: Scenario) => void;
}) {
  return (
    <button
      onClick={() => onSelect(scenario)}
      className={`w-full text-left rounded-2xl border p-4 cursor-pointer min-h-[96px] flex flex-col ${
        selected ? "border-stone-900 bg-stone-50 shadow-sm" : "border-stone-200 bg-white hover:border-stone-400"
      }`}
    >
      <p className={`text-sm font-semibold mb-1 ${selected ? "text-stone-900" : "text-stone-800"}`}>
        {scenario.title}
      </p>
      <p className="text-xs text-stone-500 leading-snug flex-1">{scenario.description}</p>
      <div className="mt-3 pt-3 border-t border-stone-100 flex flex-wrap gap-1.5">
        {scenario.preset.suggestedFocusTags.map((tag) => (
          <span key={tag} className={`text-xs px-2 py-0.5 rounded-full border ${
            selected ? "bg-stone-900 text-white border-stone-900" : "bg-stone-50 text-stone-500 border-stone-200"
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
  const customScenarios = getCustomScenarios();

  const handleSelect = (scenario: Scenario) => {
    setSelectedId(scenario.id);
    onChange({
      scenarioId: scenario.id, scenarioTitle: scenario.title,
      taskType: scenario.preset.taskType, audience: scenario.preset.audience,
      oneLineGoal: scenario.preset.exampleGoal, focusTags: scenario.preset.suggestedFocusTags,
    });
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-stone-900 mb-2">{t("setup.scenario.title")}</h1>
        <p className="text-stone-500">{t("setup.scenario.subtitle")}</p>
      </div>

      {customScenarios.length > 0 && (
        <div className="mb-6">
          <p className="text-xs font-medium text-stone-400 uppercase tracking-wider mb-3">{t("setup.scenario.myScenarios")}</p>
          <div className="grid grid-cols-2 gap-3">
            {customScenarios.map((s) => (
              <ScenarioCard key={s.id} scenario={s} selected={selectedId === s.id} onSelect={handleSelect} />
            ))}
          </div>
        </div>
      )}

      <div className="mb-6">
        <p className="text-xs font-medium text-stone-400 uppercase tracking-wider mb-3">{t("setup.scenario.career")}</p>
        <div className="grid grid-cols-2 gap-3">
          {SCENARIOS_BY_CATEGORY.career.map((s) => (
            <ScenarioCard key={s.id} scenario={s} selected={selectedId === s.id} onSelect={handleSelect} />
          ))}
        </div>
      </div>

      <div className="mb-8">
        <p className="text-xs font-medium text-stone-400 uppercase tracking-wider mb-3">{t("setup.scenario.academic")}</p>
        <div className="grid grid-cols-2 gap-3">
          {SCENARIOS_BY_CATEGORY.academic.map((s) => (
            <ScenarioCard key={s.id} scenario={s} selected={selectedId === s.id} onSelect={handleSelect} />
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <Btn onClick={onNext} disabled={!selectedId}>{t("setup.scenario.startBtn")} <ArrowRight /></Btn>
      </div>
    </div>
  );
}

// ─── Setup: Random ────────────────────────────────────────────────────────────

function RandomSetup({ session, onChange, onNext }: {
  session: Session; onChange: (u: Partial<Session>) => void; onNext: () => void;
}) {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState("");
  const [keyword, setKeyword] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedQuestion, setGeneratedQuestion] = useState(session.randomQuestion || "");

  const selectedCat = TOPIC_CATEGORIES.find((c) => c.id === selectedCategory);

  const handleGenerate = async () => {
    setGenerating(true); setError(null);
    try {
      const res = await fetch("/api/generate-question", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: selectedCat?.label || selectedCategory, keyword }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setGeneratedQuestion(data.question);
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
        <h1 className="text-3xl font-semibold text-stone-900 mb-2">{t("setup.random.title")}</h1>
        <p className="text-stone-500">{t("setup.random.subtitle")}</p>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 p-6 mb-4">
        <p className="text-sm font-medium text-stone-700 mb-3">{t("setup.random.topicArea")}</p>
        <div className="flex flex-wrap gap-2">
          {TOPIC_CATEGORIES.map((cat) => (
            <button key={cat.id} onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-sm border cursor-pointer ${
                selectedCategory === cat.id
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-200 text-stone-600 hover:border-stone-400"
              }`}>
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 p-6 mb-6">
        <p className="text-sm font-medium text-stone-700 mb-3">
          {t("setup.random.keyword")} <span className="text-stone-400 font-normal">{t("setup.random.optional")}</span>
        </p>
        <input type="text" value={keyword} onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && selectedCategory && handleGenerate()}
          placeholder={selectedCat?.examples.slice(0, 2).join(", ") || "e.g. machine learning, behavioral economics..."}
          className="w-full px-4 py-3 rounded-xl border border-stone-200 text-stone-900 placeholder:text-stone-300 text-sm focus:outline-none focus:border-stone-400"
        />
      </div>

      {generatedQuestion && (
        <div className="bg-stone-900 rounded-2xl p-6 mb-6">
          <p className="text-xs font-medium text-stone-400 uppercase tracking-wider mb-3">{t("setup.random.yourQuestion")}</p>
          <p className="text-white text-base leading-relaxed">{generatedQuestion}</p>
        </div>
      )}

      {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

      <div className="flex justify-between items-center">
        <Btn variant="secondary" onClick={handleGenerate} disabled={!selectedCategory} loading={generating}>
          {generatedQuestion ? t("setup.random.regenerateBtn") : t("setup.random.generateBtn")}
        </Btn>
        {generatedQuestion && <Btn onClick={onNext}>{t("setup.random.startBtn")} <ArrowRight /></Btn>}
      </div>
    </div>
  );
}

// ─── Setup: Custom ────────────────────────────────────────────────────────────

function CustomSetup({ session, onChange, onNext }: {
  session: Session; onChange: (u: Partial<Session>) => void; onNext: () => void;
}) {
  const { t } = useLanguage();
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<"career" | "academic">("career");
  const [polishing, setPolishing] = useState(false);
  const [polished, setPolished] = useState<Partial<Scenario> | null>(null);
  const [saveToLibrary, setSaveToLibrary] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handlePolish = async () => {
    setPolishing(true); setError(null);
    try {
      const res = await fetch("/api/polish-scenario", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, category }),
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
      const newScenario: Scenario = {
        id: `custom-${generateId()}`, title: polished.title || "My scenario",
        category, description: polished.description || description,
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
        <h1 className="text-3xl font-semibold text-stone-900 mb-2">{t("setup.custom.title")}</h1>
        <p className="text-stone-500">{t("setup.custom.subtitle")}</p>
      </div>

      {!polished ? (
        <>
          <div className="bg-white rounded-2xl border border-stone-200 p-6 mb-4">
            <label className="block text-sm font-medium text-stone-700 mb-3">{t("setup.custom.whatPractice")}</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder={t("setup.custom.placeholder")}
              className="w-full min-h-[120px] text-stone-900 placeholder:text-stone-300 text-sm leading-relaxed focus:outline-none"
              autoFocus />
          </div>
          <div className="bg-white rounded-2xl border border-stone-200 p-6 mb-6">
            <label className="block text-sm font-medium text-stone-700 mb-3">{t("setup.custom.category")}</label>
            <div className="grid grid-cols-2 gap-2">
              {(["career", "academic"] as const).map((cat) => (
                <button key={cat} onClick={() => setCategory(cat)}
                  className={`px-4 py-3 rounded-xl border text-sm cursor-pointer ${
                    category === cat
                      ? "border-stone-900 bg-stone-50 text-stone-900 font-medium"
                      : "border-stone-200 text-stone-600 hover:border-stone-300"
                  }`}>
                  {cat === "career" ? t("common.career") : t("common.academic")}
                </button>
              ))}
            </div>
          </div>
          {error && <p className="text-sm text-red-500 mb-4">{error}</p>}
          <div className="flex justify-end">
            <Btn onClick={handlePolish} disabled={description.trim().length <= 10} loading={polishing}>
              {t("setup.custom.polishBtn")} <ArrowRight />
            </Btn>
          </div>
        </>
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-stone-900 p-6 mb-4">
            <p className="text-xs font-medium text-stone-400 uppercase tracking-wider mb-4">{t("setup.custom.yourScenario")}</p>
            <p className="font-semibold text-stone-900 text-base mb-1">{polished.title}</p>
            <p className="text-sm text-stone-500 mb-4">{polished.description}</p>
            <div className="flex flex-wrap gap-2">
              {(polished.preset as Scenario["preset"])?.suggestedFocusTags?.map((tag) => (
                <span key={tag} className="text-xs bg-stone-900 text-white px-2.5 py-1 rounded-full">{tag}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3 mb-6 px-1">
            <button onClick={() => setSaveToLibrary(!saveToLibrary)}
              className={`w-5 h-5 rounded border flex items-center justify-center cursor-pointer flex-shrink-0 ${
                saveToLibrary ? "bg-stone-900 border-stone-900" : "border-stone-300"
              }`}>
              {saveToLibrary && (
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path d="M2 5l2.5 2.5L8 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
            <span className="text-sm text-stone-600">{t("setup.custom.saveToLibrary")}</span>
          </div>
          <div className="flex justify-between">
            <Btn variant="ghost" onClick={() => setPolished(null)}>{t("setup.custom.editBtn")}</Btn>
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
      <div className="mb-8">
        {session.mode === "random" && session.randomQuestion ? (
          <div className="bg-stone-900 rounded-2xl px-6 py-5 mb-6">
            <p className="text-xs font-medium text-stone-400 uppercase tracking-wider mb-2">{t("explain.yourQuestion")}</p>
            <p className="text-white text-base leading-relaxed">{session.randomQuestion}</p>
          </div>
        ) : session.scenarioTitle ? (
          <div className="bg-stone-50 rounded-xl border border-stone-200 px-4 py-3 mb-6">
            <span className="font-medium text-stone-800 text-sm">{session.scenarioTitle}</span>
            {session.focusTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {session.focusTags.map((tag) => (
                  <span key={tag} className="text-xs bg-white border border-stone-200 text-stone-500 px-2 py-0.5 rounded-full">{tag}</span>
                ))}
              </div>
            )}
          </div>
        ) : null}
        <h1 className="text-3xl font-semibold text-stone-900 mb-2">{t("explain.title")}</h1>
        <p className="text-stone-500">{t("explain.subtitle")}</p>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 p-6 mb-8">
        <textarea value={session.v1Text} onChange={(e) => onChange({ v1Text: e.target.value })}
          placeholder={t("explain.placeholder")}
          className="w-full min-h-[220px] text-stone-900 placeholder:text-stone-300 text-base leading-relaxed focus:outline-none"
          autoFocus />
        <div className="flex justify-between items-center mt-3 pt-3 border-t border-stone-100">
          <span className="text-xs text-stone-400">{session.v1Text.length} {t("explain.chars")}</span>
          {session.v1Text.length > 0 && session.v1Text.length < 20 && (
            <span className="text-xs text-amber-500">{t("explain.tooShort")}</span>
          )}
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

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-stone-900 mb-2">{t("feedback.title")}</h1>
        <p className="text-stone-500">{t("feedback.subtitle")}</p>
      </div>

      <div className="bg-stone-100 rounded-2xl px-6 py-5 mb-4">
        <p className="text-xs font-medium text-stone-400 uppercase tracking-wider mb-2">{t("feedback.overallRead")}</p>
        <p className="text-stone-800 leading-relaxed">{feedback.overallRead}</p>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 px-6 py-5 mb-4">
        <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-3">{t("feedback.whatsWorking")}</p>
        <ul className="space-y-2">
          {feedback.strengths.map((s, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-stone-700">
              <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg width="9" height="9" viewBox="0 0 9 9" fill="none"><path d="M1.5 4.5l2 2L7 2" stroke="#16a34a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
              {s}
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 px-6 py-5 mb-8">
        <p className="text-xs font-medium text-amber-600 uppercase tracking-wider mb-3">{t("feedback.whatToImprove")}</p>
        <ul className="space-y-2">
          {feedback.improvements.map((imp, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-stone-700">
              <div className="w-5 h-5 rounded-full bg-amber-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg width="9" height="9" viewBox="0 0 9 9" fill="none"><path d="M4.5 2v3M4.5 7h.01" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" /></svg>
              </div>
              {imp}
            </li>
          ))}
        </ul>
      </div>

      <h2 className="text-base font-semibold text-stone-900 mb-1">{t("feedback.chooseFrame")}</h2>
      <p className="text-sm text-stone-500 mb-4">{t("feedback.frameSubtitle")}</p>
      <div className="space-y-3">
        {feedback.suggestedFrames.map((frame, i) => (
          <button key={i} onClick={() => onChooseFrame(frame)}
            className="w-full text-left bg-white rounded-2xl border border-stone-200 px-6 py-5 hover:border-stone-900 hover:shadow-sm cursor-pointer group">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-stone-900 mb-1">{frame.title}</p>
                <p className="text-sm text-stone-500 mb-3">{frame.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {frame.scaffolds.map((s, si) => (
                    <span key={si} className="text-xs bg-stone-50 border border-stone-200 text-stone-600 px-2.5 py-1 rounded-full">{s}</span>
                  ))}
                </div>
              </div>
              <div className="w-7 h-7 rounded-full border border-stone-200 flex items-center justify-center flex-shrink-0 group-hover:border-stone-900 group-hover:bg-stone-900 mt-0.5">
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className="text-stone-400 group-hover:text-white">
                  <path d="M2 5h6M5 2l3 3-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Revision ─────────────────────────────────────────────────────────────────

function RevisionStep({ session, onChange, onNext }: {
  session: Session; onChange: (u: Partial<Session>) => void; onNext: () => void;
}) {
  const { t } = useLanguage();
  const frame = session.chosenFrame!;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-stone-900 mb-2">{t("revision.title")}</h1>
        <p className="text-stone-500">{t("revision.subtitle")}</p>
      </div>

      <div className="bg-stone-900 rounded-2xl px-6 py-5 mb-6">
        <p className="text-xs font-medium text-stone-400 uppercase tracking-wider mb-2">{t("revision.yourFrame")}</p>
        <p className="font-semibold text-white mb-3">{frame.title}</p>
        <div className="space-y-2">
          {frame.scaffolds.map((s, i) => (
            <div key={i} className="flex items-start gap-2.5 text-sm text-stone-300">
              <span className="text-stone-500 font-medium flex-shrink-0">{i + 1}.</span>{s}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 p-6 mb-8">
        <p className="text-xs font-medium text-stone-400 uppercase tracking-wider mb-3">{t("revision.yourRevision")}</p>
        <textarea value={session.v2Text} onChange={(e) => onChange({ v2Text: e.target.value })}
          placeholder={t("revision.placeholder")}
          className="w-full min-h-[220px] text-stone-900 placeholder:text-stone-300 text-base leading-relaxed focus:outline-none"
          autoFocus />
        <div className="mt-3 pt-3 border-t border-stone-100">
          <span className="text-xs text-stone-400">{session.v2Text.length} {t("explain.chars")}</span>
        </div>
      </div>

      <div className="flex justify-end">
        <Btn onClick={onNext} disabled={session.v2Text.trim().length < 20}>
          {t("revision.compareBtn")} <ArrowRight />
        </Btn>
      </div>
    </div>
  );
}

// ─── Compare ──────────────────────────────────────────────────────────────────

function CompareStep({ session, onReviseAgain, onNewPractice, onSaveArchive }: {
  session: Session; onReviseAgain: () => void; onNewPractice: () => void; onSaveArchive: () => void;
}) {
  const { t } = useLanguage();
  const comparison = session.comparison!;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-stone-900 mb-2">{t("compare.title")}</h1>
        <p className="text-stone-500">{t("compare.subtitle")}</p>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 px-6 py-5 mb-4">
        <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-3">{t("compare.whatImproved")}</p>
        <ul className="space-y-2">
          {comparison.whatImproved.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-stone-700">
              <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg width="9" height="9" viewBox="0 0 9 9" fill="none"><path d="M1.5 4.5l2 2L7 2" stroke="#16a34a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {comparison.stillNeeds.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 px-6 py-5 mb-6">
          <p className="text-xs font-medium text-amber-600 uppercase tracking-wider mb-3">{t("compare.stillNeeds")}</p>
          <ul className="space-y-2">
            {comparison.stillNeeds.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-stone-700">
                <div className="w-5 h-5 rounded-full bg-amber-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg width="9" height="9" viewBox="0 0 9 9" fill="none"><path d="M4.5 2v3M4.5 7h.01" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" /></svg>
                </div>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-stone-50 rounded-2xl border border-stone-200 p-5">
          <p className="text-xs font-medium text-stone-400 uppercase tracking-wider mb-3">{t("compare.v1")}</p>
          <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-wrap">{session.v1Text}</p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-900 p-5">
          <p className="text-xs font-medium text-stone-900 uppercase tracking-wider mb-3">{t("compare.v2")}</p>
          <p className="text-sm text-stone-800 leading-relaxed whitespace-pre-wrap">{session.v2Text}</p>
        </div>
      </div>

      <div className="flex gap-3 justify-between items-center">
        <Btn variant="ghost" onClick={onReviseAgain}>{t("compare.reviseAgain")}</Btn>
        <div className="flex gap-3">
          <Btn variant="secondary" onClick={onNewPractice}>{t("compare.newPractice")}</Btn>
          <Btn onClick={onSaveArchive}>
            {t("compare.saveArchive")}
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 9v2.5a.5.5 0 00.5.5h9a.5.5 0 00.5-.5V9M7 2v7M4.5 6.5L7 9l2.5-2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Btn>
        </div>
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
    router.push("/archive");
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <svg className="animate-spin h-7 w-7 text-stone-400" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        </div>
      );
    }
    if (error) {
      return (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 6v5M10 14h.01" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="10" cy="10" r="8.5" stroke="#ef4444" strokeWidth="1.5" />
            </svg>
          </div>
          <p className="text-stone-700 font-medium">{t("errors.generic")}</p>
          <p className="text-sm text-stone-500">{error}</p>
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
            onNewPractice={() => { setSession(emptySession(initialMode)); setStep("setup"); setError(null); }}
            onSaveArchive={handleSaveArchive}
          />
        ) : null;
    }
  };

  return <PageShell step={step}>{renderContent()}</PageShell>;
}
