"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArchivedSession } from "@/lib/types";
import { getArchivedSessions, deleteArchivedSession } from "@/lib/storage";
import { useLanguage, LangToggle } from "@/components/LanguageProvider";
import { ReportBody, DimensionDots, averageScore } from "@/components/ReportSections";

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function ModeBadge({ mode }: { mode: ArchivedSession["mode"] }) {
  const { t } = useLanguage();
  const styles = {
    scenario: "bg-zinc-100 text-zinc-600",
    random: "bg-amber-50 text-amber-700",
    custom: "bg-blue-50 text-blue-700",
  };
  const labels = { scenario: t("modes.scenario"), random: t("modes.random"), custom: t("modes.custom") };
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${styles[mode]}`}>
      {labels[mode]}
    </span>
  );
}

function ScorePill({ avg }: { avg: number }) {
  const tone =
    avg >= 75 ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
    avg >= 50 ? "bg-amber-50 text-amber-700 border-amber-200" :
                "bg-rose-50 text-rose-700 border-rose-200";
  return (
    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border tabular-nums ${tone}`}>
      {avg}
    </span>
  );
}

function SessionCard({ session, onDelete }: { session: ArchivedSession; onDelete: () => void }) {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const [showVersions, setShowVersions] = useState(false);
  const avg = averageScore(session.comparison?.dimensions);

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
      <button onClick={() => setExpanded(!expanded)}
        className="w-full text-left px-6 py-5 flex items-start justify-between gap-4 hover:bg-zinc-50 cursor-pointer outline-none focus:outline-none">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 mb-2">
            <ModeBadge mode={session.mode} />
            <span className="text-xs text-zinc-400">{formatDate(session.archivedAt)}</span>
            {avg !== null && <ScorePill avg={avg} />}
          </div>
          <p className="font-medium text-zinc-900 mb-1 truncate">{session.scenarioTitle}</p>
          {session.randomQuestion && (
            <p className="text-xs text-zinc-400 truncate">{session.randomQuestion}</p>
          )}
          <div className="flex items-center gap-3 mt-2 text-xs text-zinc-400">
            <span>{session.v1Text.length} → {session.v2Text.length} {t("archive.chars")}</span>
            {session.focusTags.length > 0 && (
              <span>{session.focusTags.slice(0, 2).join(", ")}{session.focusTags.length > 2 ? "..." : ""}</span>
            )}
            {session.comparison?.dimensions && session.comparison.dimensions.length > 0 && (
              <DimensionDots dimensions={session.comparison.dimensions} />
            )}
          </div>
        </div>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
          className={`text-zinc-400 flex-shrink-0 mt-1 transition-transform ${expanded ? "rotate-180" : ""}`}>
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {expanded && (
        <div className="border-t border-zinc-100 px-6 py-6 space-y-5 bg-zinc-50/40">
          {/* Report sections */}
          {session.comparison && <ReportBody comparison={session.comparison} showSuggestions />}

          {/* Collapsible V1 / V2 */}
          <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
            <button
              onClick={() => setShowVersions((v) => !v)}
              className="w-full px-5 py-3 flex items-center justify-between text-left hover:bg-zinc-50 transition-colors outline-none focus:outline-none cursor-pointer"
            >
              <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">
                {t("archive.viewVersions")}
              </span>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
                className={`text-zinc-400 transition-transform ${showVersions ? "rotate-180" : ""}`}>
                <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {showVersions && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 px-5 pb-5 pt-1 border-t border-zinc-100">
                <div className="bg-zinc-50 rounded-xl border border-zinc-200 p-4">
                  <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-3">{t("archive.v1")}</p>
                  <p className="text-xs text-zinc-600 leading-relaxed whitespace-pre-wrap">{session.v1Text}</p>
                </div>
                <div className="bg-white rounded-xl border-2 border-zinc-900 p-4">
                  <p className="text-[11px] font-semibold text-zinc-700 uppercase tracking-widest mb-3">{t("archive.v2")}</p>
                  <p className="text-xs text-zinc-800 leading-relaxed whitespace-pre-wrap">{session.v2Text}</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button onClick={onDelete} className="text-xs text-zinc-400 hover:text-red-500 cursor-pointer">
              {t("archive.deleteRecord")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ArchivePage() {
  const { t } = useLanguage();
  const [sessions, setSessions] = useState<ArchivedSession[]>([]);

  useEffect(() => { setSessions(getArchivedSessions()); }, []);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <header className="px-8 py-4 bg-white border-b border-zinc-200 flex items-center justify-between">
        <Link href="/" className="text-zinc-900 font-semibold tracking-tight text-base hover:opacity-60 transition-opacity">
          Structure Coach
        </Link>
        <div className="flex items-center gap-4">
          <LangToggle />
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center px-6 py-12">
        <div className="w-full max-w-3xl">
          <div className="mb-8">
            <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-700 mb-8 transition-colors">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M9 2L5 7l4 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t("nav.backToHome")}
            </Link>
            <h1 className="text-3xl font-semibold text-zinc-900 mb-2">{t("archive.title")}</h1>
            <p className="text-zinc-500">{t("archive.subtitle")}</p>
          </div>

          {sessions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
              <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M3 5h14M3 5v11a1 1 0 001 1h12a1 1 0 001-1V5M3 5l2-3h10l2 3" stroke="#a1a1aa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <p className="text-zinc-500 text-sm">{t("archive.empty")}</p>
              <Link href="/" className="text-sm bg-zinc-900 text-white px-5 py-2.5 rounded-xl hover:bg-zinc-700 transition-colors">
                {t("archive.startPracticing")}
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.map((session) => (
                <SessionCard key={session.id} session={session}
                  onDelete={() => {
                    deleteArchivedSession(session.id);
                    setSessions((prev) => prev.filter((s) => s.id !== session.id));
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
