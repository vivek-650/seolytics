"use client";
import { useState } from "react";
import { Nav } from "@/components/nav";
import { Plus, Trash2, Play, Download, AlertCircle, CheckCircle, Shuffle } from "lucide-react";
import type { RedirectRule } from "@power-seo/redirects";

interface RuleRow {
  _id: string;
  source: string;
  destination: string;
  statusCode: 301 | 302 | 307 | 308;
  isRegex: boolean;
}

let idCounter = 0;
const newRule = (overrides?: Partial<RuleRow>): RuleRow => ({
  _id: String(idCounter++),
  source: "",
  destination: "",
  statusCode: 301,
  isRegex: false,
  ...overrides,
});

interface TestResult {
  url: string;
  matched: boolean;
  destination?: string;
  statusCode?: number;
}

interface RedirectsResponse {
  nextRedirects: { source: string; destination: string; permanent: boolean }[];
  testResults: TestResult[];
  totalRules: number;
}

export default function RedirectsPage() {
  const [rules, setRules] = useState<RuleRow[]>([
    newRule({ source: "/old-blog/:slug", destination: "/blog/:slug", isRegex: false, statusCode: 301 }),
    newRule({ source: "/about-us", destination: "/about", isRegex: false, statusCode: 301 }),
  ]);
  const [testUrls, setTestUrls] = useState("/old-blog/my-post\n/about-us\n/other-page");
  const [result, setResult] = useState<RedirectsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function addRule() { setRules((prev) => [...prev, newRule()]); }
  function removeRule(id: string) { setRules((prev) => prev.filter((r) => r._id !== id)); }

  function updateRule<K extends keyof RuleRow>(id: string, field: K, value: RuleRow[K]) {
    setRules((prev) => prev.map((r) => r._id === id ? { ...r, [field]: value } : r));
  }

  async function run() {
    setLoading(true);
    setError(null);
    const cleanRules: RedirectRule[] = rules
      .filter((r) => r.source && r.destination)
      .map(({ _id: _, ...rest }) => rest);

    const urls = testUrls.split("\n").map((u) => u.trim()).filter(Boolean);

    const res = await fetch("/api/redirects-test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rules: cleanRules, testUrls: urls }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error);
    else setResult(data as RedirectsResponse);
    setLoading(false);
  }

  function exportConfig() {
    if (!result) return;
    const config = JSON.stringify({ redirects: result.nextRedirects }, null, 2);
    const blob = new Blob([config], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "next-redirects.json";
    a.click();
  }

  function copyNextJs() {
    if (!result) return;
    const code = `// next.config.ts\nimport type { NextConfig } from 'next';\nconst nextConfig: NextConfig = {\n  async redirects() {\n    return ${JSON.stringify(result.nextRedirects, null, 4)};\n  },\n};\nexport default nextConfig;`;
    navigator.clipboard.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Nav />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">Redirect Manager</h1>
          <p className="text-muted-foreground text-sm">
            Define redirect rules, simulate them against test URLs, and export Next.js config.
          </p>
        </div>

        {/* Rules table */}
        <div className="glass p-5 space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-muted-foreground border-b border-border">
                  <th className="text-left pb-2 pr-3">Source</th>
                  <th className="text-left pb-2 pr-3">Destination</th>
                  <th className="text-left pb-2 pr-3 w-20">Status</th>
                  <th className="text-left pb-2 pr-3 w-16">Regex?</th>
                  <th className="pb-2 w-8" scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {rules.map((rule) => (
                  <tr key={rule._id} className="border-b border-border/50 last:border-0">
                    <td className="py-2 pr-3">
                      <input
                        value={rule.source}
                        onChange={(e) => updateRule(rule._id, "source", e.target.value)}
                        placeholder="/old-path/:slug"
                        className="w-full px-2 py-1 rounded border border-border bg-background text-sm font-mono focus:outline-none focus:ring-1 focus:ring-accent/50"
                      />
                    </td>
                    <td className="py-2 pr-3">
                      <input
                        value={rule.destination}
                        onChange={(e) => updateRule(rule._id, "destination", e.target.value)}
                        placeholder="/new-path/:slug"
                        className="w-full px-2 py-1 rounded border border-border bg-background text-sm font-mono focus:outline-none focus:ring-1 focus:ring-accent/50"
                      />
                    </td>
                    <td className="py-2 pr-3">
                      <select
                        value={rule.statusCode}
                        onChange={(e) => updateRule(rule._id, "statusCode", Number(e.target.value) as RuleRow["statusCode"])}
                        aria-label="Redirect status code"
                        className="w-full px-2 py-1 rounded border border-border bg-background text-sm focus:outline-none"
                      >
                        <option value={301}>301</option>
                        <option value={302}>302</option>
                        <option value={307}>307</option>
                        <option value={308}>308</option>
                      </select>
                    </td>
                    <td className="py-2 pr-3 text-center">
                      <input
                        type="checkbox"
                        checked={rule.isRegex}
                        onChange={(e) => updateRule(rule._id, "isRegex", e.target.checked)}
                        aria-label="Use regex matching"
                        className="accent-accent"
                      />
                    </td>
                    <td className="py-2">
                      <button type="button" onClick={() => removeRule(rule._id)} aria-label="Remove rule" className="text-muted-foreground hover:text-danger transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" onClick={addRule} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm hover:bg-muted transition-colors">
            <Plus size={13} /> Add Rule
          </button>
        </div>

        {/* Test URLs */}
        <div className="glass p-5 space-y-3">
          <label htmlFor="test-urls" className="text-sm font-medium">Test URLs (one per line)</label>
          <textarea
            id="test-urls"
            value={testUrls}
            onChange={(e) => setTestUrls(e.target.value)}
            rows={4}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm font-mono focus:outline-none focus:ring-2 focus:ring-accent/50"
          />
          <button
            type="button"
            onClick={run}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-foreground text-background text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-50"
          >
            {loading
              ? <><Shuffle size={13} className="animate-spin" /> Simulating…</>
              : <><Play size={13} /> Simulate Redirects</>}
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-4 rounded-lg severity-critical text-sm">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {result && (
          <div className="space-y-4 animate-fade-in">
            {/* Test results */}
            <div className="glass p-5">
              <h2 className="font-semibold text-sm mb-3">Simulation Results</h2>
              <div className="space-y-2">
                {result.testResults.map((tr) => (
                  <div key={tr.url} className="flex items-center gap-3 text-sm">
                    {tr.matched
                      ? <CheckCircle size={14} className="text-success shrink-0" />
                      : <AlertCircle size={14} className="text-muted-foreground shrink-0" />}
                    <span className="font-mono text-sm min-w-48 truncate">{tr.url}</span>
                    {tr.matched ? (
                      <span className="flex items-center gap-2">
                        <span className="text-muted-foreground">→</span>
                        <span className="font-mono text-success text-sm">{tr.destination}</span>
                        <span className="text-xs severity-info px-1.5 py-0.5 rounded-full">{tr.statusCode}</span>
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">no match</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Export */}
            <div className="glass p-5 space-y-3">
              <h2 className="font-semibold text-sm">Export</h2>
              <div className="flex gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={copyNextJs}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm hover:bg-muted transition-colors"
                >
                  {copied ? <CheckCircle size={13} className="text-success" /> : <AlertCircle size={13} />}
                  {copied ? "Copied!" : "Copy next.config.ts"}
                </button>
                <button
                  type="button"
                  onClick={exportConfig}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm hover:bg-muted transition-colors"
                >
                  <Download size={13} /> Download JSON
                </button>
              </div>
              <pre className="bg-muted rounded-lg p-3 text-xs overflow-auto font-mono max-h-40">
                {JSON.stringify(result.nextRedirects, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
