"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Nav } from "@/components/nav";
import { ScoreRing } from "@/components/score-ring";
import {
  Search, AlertCircle, CheckCircle, AlertTriangle, Info,
  RefreshCw, ExternalLink, Download, RotateCcw,
  CheckCircle2, Circle,
} from "lucide-react";

/* ── Types ───────────────────────────────────────────────── */
interface AuditRule {
  id: string;
  category: string;
  title: string;
  description: string;
  severity: "error" | "warning" | "info" | "pass";
}

interface CategoryResult {
  score: number;
  passed: number;
  warnings: number;
  errors: number;
}

interface FullResult {
  url: string;
  audit: {
    score: number;
    categories: Record<string, CategoryResult>;
    rules: AuditRule[];
    recommendations: string[];
  };
  content: { score: number; maxScore: number; recommendations: string[] };
  readability: {
    fleschReadingEase?: number;
    fleschKincaidGrade?: number;
    gunningFog?: number;
    recommendations?: string[];
  };
  images: {
    altAudit: {
      score: number;
      maxScore: number;
      issues: { id: string; title: string; description: string; severity: string }[];
    };
    formatAudit: { recommendations: string[] };
    lazyAudit: { recommendations: string[] };
  };
  links: {
    orphans: { url: string }[];
    suggestions: { from: string; to: string; anchorText: string }[];
  };
  completedAt: string;
}

/* ── Helpers ─────────────────────────────────────────────── */
const CATEGORY_LABELS: Record<string, string> = {
  critical: "Critical",
  important: "Important",
  technical: "Technical",
  meta: "Meta & Tags",
  social: "Social & OG",
  content: "Content",
  performance: "Performance",
};

function groupRules(rules: AuditRule[]) {
  const order = ["critical", "important", "technical", "meta", "social", "content", "performance"];
  const map: Record<string, AuditRule[]> = {};
  for (const rule of rules) {
    const key = rule.category.toLowerCase();
    (map[key] ??= []).push(rule);
  }
  const sorted: [string, AuditRule[]][] = [];
  for (const k of order) {
    if (map[k]) sorted.push([k, map[k]]);
  }
  for (const k of Object.keys(map)) {
    if (!order.includes(k)) sorted.push([k, map[k]]);
  }
  return sorted;
}

function scoreLabel(score: number) {
  if (score >= 90) return "Excellent";
  if (score >= 80) return "Good — a few improvements needed";
  if (score >= 60) return "Needs work";
  return "Poor — significant issues found";
}

function freLabel(score: number | undefined) {
  if (score === undefined) return { label: "—", cls: "text-muted-foreground" };
  if (score >= 70) return { label: "Easy", cls: "text-emerald-500" };
  if (score >= 50) return { label: "Moderate", cls: "text-amber-500" };
  return { label: "Difficult", cls: "text-red-500" };
}

function readabilityBadge(label: string) {
  if (label === "Easy") return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
  if (label === "Moderate") return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
  if (label === "Difficult") return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
  return "bg-muted text-muted-foreground";
}

/* ── Rule row ────────────────────────────────────────────── */
const ROW_STYLE: Record<string, string> = {
  error: "border-l-4 border-red-500 bg-red-50 dark:bg-red-950/20",
  warning: "border-l-4 border-amber-400 bg-amber-50 dark:bg-amber-950/20",
  info: "border-l-4 border-blue-400 bg-blue-50 dark:bg-blue-950/20",
  pass: "border-l-4 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20",
};

const ROW_ICON: Record<string, React.ReactNode> = {
  error: <AlertCircle size={14} className="text-red-500 shrink-0 mt-0.5" />,
  warning: <AlertTriangle size={14} className="text-amber-500 shrink-0 mt-0.5" />,
  info: <Info size={14} className="text-blue-500 shrink-0 mt-0.5" />,
  pass: <CheckCircle size={14} className="text-emerald-500 shrink-0 mt-0.5" />,
};

function RuleRow({ rule }: { rule: AuditRule }) {
  return (
    <div className={`px-4 py-3 ${ROW_STYLE[rule.severity] ?? ROW_STYLE.info}`}>
      <div className="flex items-start gap-2">
        {ROW_ICON[rule.severity] ?? ROW_ICON.info}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">{rule.title}</p>
          <p className="text-xs text-muted-foreground mt-0.5 font-mono leading-relaxed">
            {rule.description}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Loading steps ───────────────────────────────────────── */
const LOADING_STEPS = [
  { label: "Fetching page HTML...", ms: 2500 },
  { label: "Running 30+ SEO checks...", ms: 3500 },
  { label: "Analyzing content & readability...", ms: 4000 },
  { label: "Auditing images & links...", ms: 3000 },
  { label: "Compiling results...", ms: 0 },
];

/* ── Export helper ───────────────────────────────────────── */
function exportMarkdown(result: FullResult) {
  const lines = [
    `# SEO Audit — ${result.url}`,
    `_${new Date(result.completedAt).toLocaleString()}_`,
    "",
    `**Overall Score:** ${result.audit.score}/100`,
    "",
    "## Rules",
    ...result.audit.rules.map(
      (r) => `- [${r.severity.toUpperCase()}] **${r.title}**: ${r.description}`
    ),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "seo-audit.md";
  a.click();
}

/* ── Page wrappers ───────────────────────────────────────── */
export default function AuditPage() {
  return (
    <Suspense fallback={<div className="flex flex-col min-h-screen"><Nav /></div>}>
      <AuditPageInner />
    </Suspense>
  );
}

function AuditPageInner() {
  const params = useSearchParams();
  const [url, setUrl] = useState(() => params.get("url") ?? "");
  const [keyphrase, setKeyphrase] = useState("");
  const [loading, setLoading] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [result, setResult] = useState<FullResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  /* Advance loading steps on a timer when scanning */
  useEffect(() => {
    if (!loading) { setStepIdx(0); return; }
    setStepIdx(0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    let elapsed = 0;
    for (let i = 1; i < LOADING_STEPS.length; i++) {
      elapsed += LOADING_STEPS[i - 1].ms;
      const idx = i;
      timers.push(setTimeout(() => setStepIdx(idx), elapsed));
    }
    return () => timers.forEach(clearTimeout);
  }, [loading]);

  useEffect(() => {
    const fromCta = params.get("url");
    if (fromCta?.trim()) {
      const form = document.getElementById("audit-form") as HTMLFormElement | null;
      form?.requestSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);

    const res = await fetch("/api/seo-audit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: url.trim(), focusKeyphrase: keyphrase.trim() }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Audit failed");
    } else {
      setResult(data as FullResult);
    }
    setLoading(false);
  }

  /* Derived scores */
  const contentPct = result
    ? Math.round((result.content.score / Math.max(result.content.maxScore, 1)) * 100)
    : 0;
  const imagePct = result
    ? Math.round((result.images.altAudit.score / Math.max(result.images.altAudit.maxScore, 1)) * 100)
    : 0;
  const readPct = result
    ? Math.min(100, Math.max(0, Math.round(result.readability.fleschReadingEase ?? 0)))
    : 0;

  const totalErrors = result?.audit.rules.filter((r) => r.severity === "error").length ?? 0;
  const totalWarnings = result?.audit.rules.filter((r) => r.severity === "warning").length ?? 0;
  const totalPass = result?.audit.rules.filter((r) => r.severity === "pass").length ?? 0;

  const grouped = result ? groupRules(result.audit.rules) : [];
  const freInfo = freLabel(result?.readability.fleschReadingEase);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Nav />

      {/* ── URL bar ─────────────────────────────────────────── */}
      <div className="border-b border-border bg-card px-4 py-3">
        <div className="max-w-6xl mx-auto">
          <form id="audit-form" onSubmit={submit}>
            <div className="flex items-stretch gap-2">
              {/* URL input group */}
              <div className="flex flex-1 items-stretch rounded-lg border border-border bg-background overflow-hidden">
                <span className="flex items-center pl-4 pr-2 text-sm font-mono text-accent shrink-0 select-none">
                  https://
                </span>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="example.com/page"
                  required
                  className="flex-1 py-2.5 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                <input
                  type="text"
                  value={keyphrase}
                  onChange={(e) => setKeyphrase(e.target.value)}
                  placeholder="Focus keyphrase"
                  className="hidden sm:block w-44 border-l border-border px-3 py-2.5 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent/90 disabled:opacity-50 transition-colors shrink-0"
              >
                {loading
                  ? <RefreshCw size={14} className="animate-spin" />
                  : <Search size={14} />}
                {loading ? "Scanning…" : "SCAN →"}
              </button>
            </div>

            {loading && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                <RefreshCw size={11} className="animate-spin text-accent" />
                Scanning…
              </p>
            )}
          </form>
        </div>
      </div>

      {/* ── Main content ─────────────────────────────────────── */}
      <div className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30 p-4 text-sm text-red-700 dark:text-red-400">
            <AlertCircle size={15} /> {error}
          </div>
        )}

        {/* ── Loading animation ────────────────────────────── */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-center select-none">
            {/* Large spinner */}
            <div className="relative w-20 h-20 mb-8">
              <div className="absolute inset-0 rounded-full border-4 border-border" />
              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-accent border-r-accent/40 animate-spin-slow" />
            </div>

            {/* Three pulsing dots */}
            <div className="loading-dots flex items-center gap-1.5 mb-10">
              <div className="w-1.5 h-1.5 rounded-full bg-accent/70" />
              <div className="w-1.5 h-1.5 rounded-full bg-accent/70" />
              <div className="w-1.5 h-1.5 rounded-full bg-accent/70" />
            </div>

            {/* Step list */}
            <div className="space-y-3.5 text-left w-72">
              {LOADING_STEPS.map((step, i) => {
                const done = i < stepIdx;
                const active = i === stepIdx;
                return (
                  <div key={step.label} className="flex items-center gap-3">
                    {done && (
                      <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                    )}
                    {active && (
                      <div className="w-4 h-4 rounded-full border-2 border-border border-t-accent shrink-0 animate-spin-fast" />
                    )}
                    {!done && !active && (
                      <Circle size={16} className="text-muted-foreground/25 shrink-0" />
                    )}
                    <span
                      className={`text-sm font-mono ${
                        done    ? "text-emerald-500" :
                        active  ? "text-accent" :
                                  "text-muted-foreground/35"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="mt-8 text-xs text-muted-foreground font-mono">
              ~10–15 seconds for full analysis
            </p>
          </div>
        )}

        {!result && !loading && !error && (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-4">
              <Search size={22} className="text-muted-foreground" />
            </div>
            <p className="text-base font-medium text-foreground mb-1">Ready to audit</p>
            <p className="text-sm text-muted-foreground max-w-xs">
              Enter any URL above to run a full on-page SEO analysis.
            </p>
          </div>
        )}

        {result && (
          <div className="animate-fade-in space-y-6">
            {/* ── Results header ───────────────────────────── */}
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Results for</p>
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xl font-bold text-accent hover:underline flex items-center gap-1.5"
                >
                  {result.url}
                  <ExternalLink size={14} />
                </a>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(result.completedAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => exportMarkdown(result)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <Download size={13} /> Export Markdown
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResult(null);
                    const form = document.getElementById("audit-form") as HTMLFormElement | null;
                    form?.requestSubmit();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <RotateCcw size={13} /> Re-scan
                </button>
              </div>
            </div>

            {/* ── Score overview card ──────────────────────── */}
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex flex-wrap items-center gap-8">
                {/* Big ring */}
                <div className="flex items-center gap-5 shrink-0">
                  <ScoreRing score={result.audit.score} size={110} strokeWidth={9} showSlash />
                  <div>
                    <p className="font-semibold text-foreground text-base">
                      {scoreLabel(result.audit.score)}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {totalErrors > 0 && (
                        <span className="text-red-500 font-medium">{totalErrors} critical</span>
                      )}
                      {totalErrors > 0 && (totalWarnings > 0 || totalPass > 0) && (
                        <span className="mx-1 text-border">·</span>
                      )}
                      {totalWarnings > 0 && (
                        <span className="text-amber-500 font-medium">{totalWarnings} warnings</span>
                      )}
                      {totalWarnings > 0 && totalPass > 0 && (
                        <span className="mx-1 text-border">·</span>
                      )}
                      {totalPass > 0 && (
                        <span className="text-emerald-500 font-medium">{totalPass} passing</span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">Overall Score</p>
                    <p className="text-xs text-muted-foreground">SEO + Content</p>
                  </div>
                </div>

                {/* Divider */}
                <div className="hidden lg:block w-px self-stretch bg-border" />

                {/* Mini rings */}
                <div className="flex items-center gap-8 flex-wrap">
                  <ScoreRing score={result.audit.score} size={76} strokeWidth={7} label="SEO" showSlash />
                  <ScoreRing score={contentPct} size={76} strokeWidth={7} label="Content" showSlash />
                  <ScoreRing score={readPct} size={76} strokeWidth={7} label="Readability" showSlash />
                  <ScoreRing score={imagePct} size={76} strokeWidth={7} label="Images" showSlash />
                </div>
              </div>
            </div>

            {/* ── Two-column layout ────────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">

              {/* Left: SEO Audit rules */}
              <div className="rounded-xl border border-border bg-card overflow-hidden">
                {/* Panel header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                  <h2 className="font-semibold text-foreground">SEO Audit</h2>
                  <div className="flex items-center gap-3 text-xs font-medium">
                    {totalErrors > 0 && (
                      <span className="flex items-center gap-1 text-red-500">
                        <span className="w-2 h-2 rounded-sm bg-red-500 inline-block" />
                        {totalErrors} fail
                      </span>
                    )}
                    {totalWarnings > 0 && (
                      <span className="flex items-center gap-1 text-amber-500">
                        <span className="w-2 h-2 rounded-sm bg-amber-500 inline-block" />
                        {totalWarnings} warn
                      </span>
                    )}
                    {totalPass > 0 && (
                      <span className="flex items-center gap-1 text-emerald-500">
                        <span className="w-2 h-2 rounded-sm bg-emerald-500 inline-block" />
                        {totalPass} pass
                      </span>
                    )}
                  </div>
                </div>

                {/* Rule groups */}
                {grouped.map(([cat, rules]) => (
                  <div key={cat}>
                    <p className="px-5 py-2 text-[10px] font-bold tracking-widest uppercase text-muted-foreground bg-muted/50 border-b border-border">
                      {CATEGORY_LABELS[cat] ?? cat}
                    </p>
                    <div className="divide-y divide-border/60">
                      {rules.map((rule) => (
                        <RuleRow key={rule.id} rule={rule} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Right: Content + Readability panel (sticky) */}
              <div className="lg:sticky lg:top-20 space-y-4">

                {/* Content analysis card */}
                <div className="rounded-xl border border-border bg-card overflow-hidden">
                  <div className="px-5 py-4 border-b border-border">
                    <h2 className="font-semibold text-foreground">Content Analysis</h2>
                  </div>

                  <div className="px-5 py-4">
                    <p className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground mb-4">
                      Content Scores
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <ScoreRing score={contentPct} size={72} strokeWidth={7} label="Content" showSlash />
                      <ScoreRing score={readPct} size={72} strokeWidth={7} label="Readability" showSlash />
                      <ScoreRing score={imagePct} size={72} strokeWidth={7} label="Images" showSlash />
                      <ScoreRing
                        score={result.links.orphans.length === 0 ? 100 : Math.max(0, 100 - result.links.orphans.length * 10)}
                        size={72}
                        strokeWidth={7}
                        label="Link Health"
                        showSlash
                      />
                    </div>
                  </div>

                  {/* Readability vitals */}
                  <div className="border-t border-border px-5 py-4">
                    <p className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground mb-3">
                      Readability Metrics
                    </p>
                    <div className="space-y-3">
                      {[
                        {
                          label: "Flesch Reading Ease",
                          value: result.readability.fleschReadingEase?.toFixed(1) ?? "—",
                          badge: freInfo.label,
                        },
                        {
                          label: "Flesch-Kincaid Grade",
                          value: result.readability.fleschKincaidGrade?.toFixed(1) ?? "—",
                          badge: (result.readability.fleschKincaidGrade ?? 99) <= 8 ? "Good" : "High",
                        },
                        {
                          label: "Gunning Fog Index",
                          value: result.readability.gunningFog?.toFixed(1) ?? "—",
                          badge: (result.readability.gunningFog ?? 99) <= 12 ? "Easy" : "Difficult",
                        },
                      ].map(({ label, value, badge }) => (
                        <div key={label} className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-medium text-foreground">{label}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-sm font-bold text-foreground tabular-nums">{value}</span>
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${readabilityBadge(badge)}`}>
                              {badge.toUpperCase()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Image issues */}
                  {result.images.altAudit.issues.length > 0 && (
                    <div className="border-t border-border px-5 py-4">
                      <p className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground mb-3">
                        Image Issues
                      </p>
                      <div className="space-y-2">
                        {result.images.altAudit.issues.slice(0, 4).map((issue, i) => (
                          <div key={`${issue.id}-${i}`} className="flex items-start gap-2">
                            {issue.severity === "error"
                              ? <AlertCircle size={12} className="text-red-500 shrink-0 mt-0.5" />
                              : <AlertTriangle size={12} className="text-amber-500 shrink-0 mt-0.5" />}
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              <span className="font-medium text-foreground">{issue.title}:</span>{" "}
                              {issue.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Orphan pages */}
                  {result.links.orphans.length > 0 && (
                    <div className="border-t border-border px-5 py-4">
                      <p className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground mb-3">
                        Orphan Pages ({result.links.orphans.length})
                      </p>
                      <div className="space-y-1">
                        {result.links.orphans.slice(0, 4).map((p) => (
                          <p key={p.url} className="text-xs text-muted-foreground font-mono truncate">{p.url}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
