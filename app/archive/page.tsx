"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArchivedSession } from "@/lib/types";
import { getArchivedSessions, deleteArchivedSession } from "@/lib/storage";
import { useLanguage, LangToggle } from "@/components/LanguageProvider";

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function ModeBadge({ mode }: { mode: ArchivedSession["mode"] }) {
  const { t } = useLanguage();
  const styles = {
    scenario: "bg-stone-100 text-stone-600",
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

function SessionCard({ session, onDelete }: { session: ArchivedSession; onDelete: () => void }) {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
      <button onClick={() => setExpanded(!expanded)}
        className="w-full text-left px-6 py-5 flex items-start justify-between gap-4 hover:bg-stone-50 cursor-pointer">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 mb-2">
            <ModeBadge mode={session.mode} />
            <span className="text-xs text-stone-400">{formatDate(session.archivedAt)}</span>
          </div>
          <p className="font-medium text-stone-900 mb-1 truncate">{session.scenarioTitle}</p>
          {session.randomQuestion && (
            <p className="text-xs text-stone-400 truncate">{session.randomQuestion}</p>
          )}
          <div className="flex gap-3 mt-2 text-xs text-stone-400">
            <span>{session.v1Text.length} → {session.v2Text.length} {t("archive.chars")}</span>
            {session.focusTags.length > 0 && (
              <span>{session.focusTags.slice(0, 2).join(", ")}{session.focusTags.length > 2 ? "..." : ""}</span>
            )}
          </div>
        </div>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
          className={`text-stone-400 flex-shrink-0 mt-1 transition-transform ${expanded ? "rotate-180" : ""}`}>
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {expanded && (
        <div className="border-t border-stone-100 px-6 py-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-stone-50 rounded-xl p-4">
              <p className="text-xs font-medium text-stone-400 uppercase tracking-wider mb-2">{t("archive.v1")}</p>
              <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-wrap">{session.v1Text}</p>
            </div>
            <div className="bg-white rounded-xl border border-stone-900 p-4">
              <p className="text-xs font-medium text-stone-900 uppercase tracking-wider mb-2">{t("archive.v2")}</p>
              <p className="text-sm text-stone-800 leading-relaxed whitespace-pre-wrap">{session.v2Text}</p>
            </div>
          </div>

          {session.feedback && (
            <div>
              <p className="text-xs font-medium text-stone-400 uppercase tracking-wider mb-3">{t("archive.feedback")}</p>
              <div className="bg-stone-50 rounded-xl p-4 mb-3">
                <p className="text-sm text-stone-700 leading-relaxed">{session.feedback.overallRead}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <p className="text-xs font-medium text-emerald-600 mb-2">{t("archive.whatWorking")}</p>
                  <ul className="space-y-1.5">
                    {session.feedback.strengths.map((s, i) => (
                      <li key={i} className="text-xs text-stone-600 flex items-start gap-2">
                        <span className="text-emerald-500 mt-0.5">✓</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-medium text-amber-600 mb-2">{t("archive.areasImprove")}</p>
                  <ul className="space-y-1.5">
                    {session.feedback.improvements.map((s, i) => (
                      <li key={i} className="text-xs text-stone-600 flex items-start gap-2">
                        <span className="text-amber-500 mt-0.5">→</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {session.comparison && (
            <div>
              <p className="text-xs font-medium text-stone-400 uppercase tracking-wider mb-3">{t("archive.comparison")}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <p className="text-xs font-medium text-emerald-600 mb-2">{t("archive.whatImproved")}</p>
                  <ul className="space-y-1.5">
                    {session.comparison.whatImproved.map((s, i) => (
                      <li key={i} className="text-xs text-stone-600 flex items-start gap-2">
                        <span className="text-emerald-500 mt-0.5">↑</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
                {session.comparison.stillNeeds.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-amber-600 mb-2">{t("archive.stillNeeds")}</p>
                    <ul className="space-y-1.5">
                      {session.comparison.stillNeeds.map((s, i) => (
                        <li key={i} className="text-xs text-stone-600 flex items-start gap-2">
                          <span className="text-amber-500 mt-0.5">→</span>{s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex justify-end pt-2 border-t border-stone-100">
            <button onClick={onDelete} className="text-xs text-stone-400 hover:text-red-500 cursor-pointer">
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
    <div className="flex flex-col min-h-screen">
      <header className="px-8 py-5 border-b border-stone-200 flex items-center justify-between">
        <Link href="/" className="text-stone-900 font-semibold tracking-tight text-lg hover:opacity-70">
          Structure Coach
        </Link>
        <div className="flex items-center gap-4">
          <LangToggle />
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center px-6 py-12">
        <div className="w-full max-w-2xl">
          <div className="mb-8">
            <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-stone-700 mb-8">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M9 2L5 7l4 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t("nav.backToHome")}
            </Link>
            <h1 className="text-3xl font-semibold text-stone-900 mb-2">{t("archive.title")}</h1>
            <p className="text-stone-500">{t("archive.subtitle")}</p>
          </div>

          {sessions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
              <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M3 5h14M3 5v11a1 1 0 001 1h12a1 1 0 001-1V5M3 5l2-3h10l2 3" stroke="#a8a29e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <p className="text-stone-500 text-sm">{t("archive.empty")}</p>
              <Link href="/" className="text-sm bg-stone-900 text-white px-5 py-2.5 rounded-xl hover:bg-stone-700">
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
