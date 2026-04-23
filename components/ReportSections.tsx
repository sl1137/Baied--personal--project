"use client";

import { ComparisonData, DimensionScore, ArchivedSession } from "@/lib/types";
import { useLanguage } from "@/components/LanguageProvider";

const DIMENSION_KEYS: DimensionScore["key"][] = ["clarity", "structure", "specificity", "logicalFlow", "impact"];

const LEVEL_STYLES: Record<DimensionScore["level"], { pill: string; bar: string; dot: string }> = {
  low:    { pill: "bg-rose-50 text-rose-700 border-rose-200",          bar: "bg-rose-400",    dot: "bg-rose-400" },
  medium: { pill: "bg-amber-50 text-amber-700 border-amber-200",       bar: "bg-amber-400",   dot: "bg-amber-400" },
  high:   { pill: "bg-emerald-50 text-emerald-700 border-emerald-200", bar: "bg-emerald-500", dot: "bg-emerald-500" },
};

export function orderDimensions(dimensions: DimensionScore[] | undefined): DimensionScore[] {
  if (!dimensions) return [];
  return DIMENSION_KEYS
    .map((key) => dimensions.find((d) => d.key === key))
    .filter((d): d is DimensionScore => Boolean(d));
}

export function averageScore(dimensions: DimensionScore[] | undefined): number | null {
  const ordered = orderDimensions(dimensions);
  if (ordered.length === 0) return null;
  return Math.round(ordered.reduce((sum, d) => sum + d.score, 0) / ordered.length);
}

export function dimensionAverages(sessions: ArchivedSession[]): Record<string, number> {
  const buckets: Record<string, number[]> = {};
  for (const s of sessions) {
    for (const d of orderDimensions(s.comparison?.dimensions)) {
      (buckets[d.key] ??= []).push(d.score);
    }
  }
  return Object.fromEntries(
    Object.entries(buckets).map(([k, v]) => [k, Math.round(v.reduce((a, b) => a + b, 0) / v.length)])
  );
}

export function DimensionBreakdown({ dimensions }: { dimensions: DimensionScore[] }) {
  const { t } = useLanguage();
  const ordered = orderDimensions(dimensions);
  if (ordered.length === 0) return null;

  // Only show comments for the lowest 1-2 dimensions (the ones worth focusing on next time)
  const weakestKeys = new Set(
    [...ordered].sort((a, b) => a.score - b.score).slice(0, 2).map((d) => d.key)
  );

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 px-6 py-6">
      <div className="mb-5">
        <p className="text-base font-semibold text-zinc-900">{t("report.breakdownTitle")}</p>
        <p className="text-xs text-zinc-500 mt-0.5">{t("report.breakdownSubtitle")}</p>
      </div>
      <div className="space-y-5">
        {ordered.map((d) => {
          const styles = LEVEL_STYLES[d.level];
          const showComment = weakestKeys.has(d.key);
          return (
            <div key={d.key}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-zinc-900">{t(`report.dimensions.${d.key}`)}</p>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-zinc-500 tabular-nums">{d.score}/100</span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${styles.pill}`}>
                    {t(`report.levels.${d.level}`)}
                  </span>
                </div>
              </div>
              <div className="relative h-2 w-full rounded-full bg-zinc-100 overflow-hidden">
                <div
                  className={`absolute inset-y-0 left-0 ${styles.bar} rounded-full transition-all`}
                  style={{ width: `${Math.max(2, Math.min(100, d.score))}%` }}
                />
              </div>
              {showComment && (
                <p className="text-xs text-zinc-500 leading-relaxed mt-2">{d.comment}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}


export function SuggestionsCard({ items }: { items: string[] }) {
  const { t } = useLanguage();
  const trimmed = items.slice(0, 2);
  if (trimmed.length === 0) return null;
  return (
    <div className="bg-white rounded-2xl border border-zinc-200 px-6 py-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-1.5 h-4 rounded-full bg-amber-400" />
        <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">{t("report.improvementsTitle")}</p>
      </div>
      <ul className="space-y-2.5">
        {trimmed.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-zinc-600 leading-relaxed">
            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function renderScaffoldLine(line: string) {
  const parts = line.split(/(\[[^\]]+\])/g);
  return parts.map((part, i) =>
    part.startsWith("[") && part.endsWith("]") ? (
      <span
        key={i}
        className="inline-block px-1.5 py-0.5 mx-0.5 rounded-md bg-zinc-700/60 text-amber-200 text-xs font-medium"
      >
        {part.slice(1, -1)}
      </span>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

export function OptimizedExampleCard({ text }: { text: string }) {
  const { t } = useLanguage();
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  return (
    <div className="bg-zinc-900 rounded-2xl px-6 py-6">
      <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">
        {t("report.optimizedTitle")}
      </p>
      <p className="text-xs text-zinc-500 mb-5">{t("report.optimizedSubtitle")}</p>
      <ul className="space-y-3">
        {lines.map((line, i) => (
          <li key={i} className="flex items-start gap-3 text-sm text-zinc-100 leading-relaxed">
            <span className="text-[10px] font-semibold text-zinc-500 tabular-nums mt-1.5 flex-shrink-0">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="flex-1">{renderScaffoldLine(line)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Compact 5-dot indicator showing each dimension's level.
 * Used in archive list rows for at-a-glance quality preview.
 */
export function DimensionDots({ dimensions }: { dimensions: DimensionScore[] | undefined }) {
  const ordered = orderDimensions(dimensions);
  if (ordered.length === 0) return null;
  return (
    <div className="flex items-center gap-1">
      {ordered.map((d) => (
        <span key={d.key} className={`w-1.5 h-1.5 rounded-full ${LEVEL_STYLES[d.level].dot}`} />
      ))}
    </div>
  );
}

/**
 * Convenience: render every Report section in order, given a comparison object.
 */
export function ReportBody({ comparison, showSuggestions = false }: { comparison: ComparisonData; showSuggestions?: boolean }) {
  return (
    <div className="space-y-6">
      {comparison.dimensions && comparison.dimensions.length > 0 && (
        <DimensionBreakdown dimensions={comparison.dimensions} />
      )}
      {comparison.optimizedExample && <OptimizedExampleCard text={comparison.optimizedExample} />}
      {showSuggestions && comparison.stillNeeds.length > 0 && <SuggestionsCard items={comparison.stillNeeds} />}
    </div>
  );
}
