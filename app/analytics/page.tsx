"use client";
import { useState } from "react";
import { Nav } from "@/components/nav";
import { ScoreRing } from "@/components/score-ring";
import {
  BarChart2, TrendingUp, TrendingDown, Minus, Upload, Info,
  MousePointer, Eye, Percent, Hash,
} from "lucide-react";
import {
  buildDashboardData, analyzeQueryRankings, analyzeTrend,
  mergeGscWithAudit,
} from "@power-seo/analytics";
import type { GscPageData, GscQueryData, AuditSnapshot, DashboardData, TrendAnalysis } from "@power-seo/analytics";

const DEMO_PAGES: GscPageData[] = [
  { url: "https://example.com/", clicks: 1240, impressions: 18000, ctr: 0.069, position: 4.2 },
  { url: "https://example.com/blog", clicks: 820, impressions: 12000, ctr: 0.068, position: 6.1 },
  { url: "https://example.com/pricing", clicks: 530, impressions: 7500, ctr: 0.071, position: 5.3 },
  { url: "https://example.com/about", clicks: 210, impressions: 4200, ctr: 0.05, position: 9.8 },
  { url: "https://example.com/docs", clicks: 680, impressions: 9800, ctr: 0.069, position: 3.7 },
];

const DEMO_QUERIES: GscQueryData[] = [
  { query: "seo audit tool", clicks: 420, impressions: 6200, ctr: 0.068, position: 4.1 },
  { query: "free seo checker", clicks: 310, impressions: 5800, ctr: 0.053, position: 8.2 },
  { query: "xml sitemap generator", clicks: 280, impressions: 4100, ctr: 0.068, position: 5.6 },
  { query: "meta tag preview", clicks: 195, impressions: 3900, ctr: 0.05, position: 7.4 },
  { query: "redirect manager", clicks: 145, impressions: 2800, ctr: 0.052, position: 11.2 },
  { query: "content readability score", clicks: 198, impressions: 3600, ctr: 0.055, position: 8.9 },
  { query: "seo schema generator", clicks: 162, impressions: 2900, ctr: 0.056, position: 9.1 },
];

const DEMO_HISTORY: AuditSnapshot[] = [
  { date: "2025-12-01", url: "https://example.com/", score: 62, categories: { meta: 55, content: 65, structure: 70, performance: 58 } },
  { date: "2026-01-01", url: "https://example.com/", score: 68, categories: { meta: 62, content: 70, structure: 74, performance: 66 } },
  { date: "2026-02-01", url: "https://example.com/", score: 74, categories: { meta: 70, content: 76, structure: 78, performance: 72 } },
  { date: "2026-03-01", url: "https://example.com/", score: 79, categories: { meta: 76, content: 80, structure: 82, performance: 78 } },
  { date: "2026-04-01", url: "https://example.com/", score: 83, categories: { meta: 80, content: 85, structure: 84, performance: 83 } },
  { date: "2026-05-01", url: "https://example.com/", score: 86, categories: { meta: 83, content: 88, structure: 87, performance: 86 } },
];

function trendIcon(direction: string) {
  if (direction === "improving") return <TrendingUp size={14} className="text-success" />;
  if (direction === "declining") return <TrendingDown size={14} className="text-danger" />;
  return <Minus size={14} className="text-muted-foreground" />;
}

export default function AnalyticsPage() {
  const [useDemo, setUseDemo] = useState(true);
  const [gscJson, setGscJson] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);

  const pages = useDemo ? DEMO_PAGES : [];
  const queries = useDemo ? DEMO_QUERIES : [];
  const history = useDemo ? DEMO_HISTORY : [];

  function handleImport() {
    try {
      const parsed = JSON.parse(gscJson);
      // Could extend to populate state; for now just validates
      setParseError(null);
      setUseDemo(false);
      alert(`Parsed ${Array.isArray(parsed.pages) ? parsed.pages.length : 0} pages.`);
    } catch {
      setParseError("Invalid JSON. Paste { pages: [], queries: [] } format.");
    }
  }

  // Run analytics
  const dashboard: DashboardData = buildDashboardData({ gscPages: pages, gscQueries: queries, auditHistory: history });
  const rankings = analyzeQueryRankings(queries);
  const trends: TrendAnalysis | undefined = history.length >= 2
    ? analyzeTrend(history.map((h) => ({ date: h.date, value: h.score })), "score")
    : undefined;
  const insights = mergeGscWithAudit(pages, []);

  const overview = dashboard.overview;

  return (
    <div className="flex flex-col min-h-screen">
      <Nav />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8 space-y-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold mb-1">Analytics Dashboard</h1>
            <p className="text-muted-foreground text-sm">
              SEO performance overview powered by audit + GSC data.
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={useDemo}
              onChange={(e) => setUseDemo(e.target.checked)}
              className="accent-accent"
            />
            Demo data
          </label>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: MousePointer, label: "Total Clicks", value: overview.totalClicks.toLocaleString(), color: "text-accent" },
            { icon: Eye, label: "Impressions", value: overview.totalImpressions.toLocaleString(), color: "text-violet-500" },
            { icon: Percent, label: "Avg CTR", value: `${(overview.averageCtr * 100).toFixed(2)}%`, color: "text-emerald-500" },
            { icon: Hash, label: "Avg Position", value: overview.averagePosition.toFixed(1), color: "text-orange-500" },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="glass p-4">
              <Icon size={16} className={`${color} mb-2`} />
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-muted-foreground mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Score trend mini chart */}
        <div className="glass p-5">
          <h2 className="font-semibold text-sm mb-4 flex items-center gap-2">
            <BarChart2 size={15} className="text-accent" /> SEO Score Trend
            {trends && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground font-normal ml-2">
                {trendIcon(trends.trend)}
                {trends.trend} ({trends.change > 0 ? "+" : ""}{trends.change.toFixed(1)})
              </span>
            )}
          </h2>
          <div className="flex items-end gap-2 h-24">
            {history.map((h, i) => {
              const pct = (h.score / 100) * 100;
              const color = h.score >= 80 ? "bg-success" : h.score >= 50 ? "bg-warning" : "bg-danger";
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[10px] text-muted-foreground">{h.score}</span>
                  {/* eslint-disable-next-line react/forbid-dom-props */}
                  <div className="w-full rounded-t" style={{ height: `${pct}%`, background: h.score >= 80 ? "var(--success)" : h.score >= 50 ? "var(--warning)" : "var(--danger)", opacity: 0.8 }} title={`${h.score} on ${h.date}`} />
                  <span className="text-[9px] text-muted-foreground">{h.date.slice(5)}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {/* Rankings breakdown */}
          <div className="glass p-5">
            <h2 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Hash size={15} className="text-orange-500" /> Ranking Buckets
            </h2>
            <div className="space-y-2">
              {rankings.buckets.map((b) => (
                <div key={b.range} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-16 shrink-0">Pos {b.range}</span>
                  <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                    {/* eslint-disable-next-line react/forbid-dom-props */}
                    <div
                      className="h-full bg-accent rounded-full"
                      style={{ width: `${Math.min(100, (b.count / Math.max(...rankings.buckets.map((x) => x.count))) * 100)}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium w-6 text-right">{b.count}</span>
                </div>
              ))}
            </div>
            {rankings.strikingDistance.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-medium mb-2 text-warning">
                  Striking distance (pos 4–10)
                </p>
                <ul className="space-y-1">
                  {rankings.strikingDistance.slice(0, 4).map((q) => (
                    <li key={q.query} className="text-xs text-muted-foreground flex justify-between">
                      <span className="truncate mr-2">{q.query}</span>
                      <span className="shrink-0">pos {q.position.toFixed(1)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Page insights */}
          <div className="glass p-5">
            <h2 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <TrendingUp size={15} className="text-emerald-500" /> Page Performance
            </h2>
            <div className="space-y-3">
              {insights.slice(0, 5).map((ins) => (
                <div key={ins.url} className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{ins.url.replace(/^https?:\/\/[^/]+/, "")}</p>
                    {ins.gscMetrics && (
                      <p className="text-[10px] text-muted-foreground">
                        {ins.gscMetrics.clicks} clicks · pos {ins.gscMetrics.position.toFixed(1)}
                      </p>
                    )}
                  </div>
                  {ins.opportunities.length > 0 && (
                    <span className="text-[10px] severity-warning px-1.5 py-0.5 rounded-full shrink-0">
                      {ins.opportunities.length} tips
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* GSC Import */}
        {!useDemo && (
          <div className="glass p-5 space-y-3">
            <h2 className="font-semibold text-sm flex items-center gap-2">
              <Upload size={15} className="text-accent" /> Import GSC Data (JSON)
            </h2>
            <p className="text-xs text-muted-foreground">
              Paste JSON with <code className="bg-muted px-1 rounded">pages</code> and{" "}
              <code className="bg-muted px-1 rounded">queries</code> arrays from your GSC export.
            </p>
            <textarea
              value={gscJson}
              onChange={(e) => setGscJson(e.target.value)}
              rows={5}
              placeholder={'{ "pages": [...], "queries": [...] }'}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs font-mono focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
            {parseError && (
              <p className="text-xs text-danger flex items-center gap-1">
                <Info size={12} /> {parseError}
              </p>
            )}
            <button
              type="button"
              onClick={handleImport}
              className="px-4 py-2 rounded-lg bg-foreground text-background text-sm font-medium hover:bg-primary-dark transition-colors"
            >
              Import
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
