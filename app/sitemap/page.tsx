"use client";
import { useState } from "react";
import { Nav } from "@/components/nav";
import { Map, Plus, Trash2, Download, AlertCircle, CheckCircle, RefreshCw } from "lucide-react";
import type { SitemapURL } from "@power-seo/sitemap";

type ChangeFreq = "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";

interface UrlEntry extends SitemapURL {
  _id: string;
}

let idCounter = 0;
const newEntry = (overrides?: Partial<SitemapURL>): UrlEntry => ({
  _id: String(idCounter++),
  loc: "",
  changefreq: "weekly",
  priority: 0.8,
  ...overrides,
});

interface ValidationError { url: string; errors: string[] }
interface SitemapResponse {
  xml?: string;
  index?: string;
  sitemaps?: { filename: string; xml: string }[];
  validationErrors: ValidationError[];
  type: "single" | "index";
}

export default function SitemapPage() {
  const [hostname, setHostname] = useState("https://example.com");
  const [entries, setEntries] = useState<UrlEntry[]>([
    newEntry({ loc: "/", changefreq: "daily", priority: 1.0 }),
    newEntry({ loc: "/about", changefreq: "monthly", priority: 0.8 }),
    newEntry({ loc: "/blog", changefreq: "weekly", priority: 0.9 }),
  ]);
  const [result, setResult] = useState<SitemapResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bulkText, setBulkText] = useState("");
  const [showBulk, setShowBulk] = useState(false);

  function addEntry() {
    setEntries((prev) => [...prev, newEntry()]);
  }

  function removeEntry(id: string) {
    setEntries((prev) => prev.filter((e) => e._id !== id));
  }

  function updateEntry(id: string, field: keyof SitemapURL, value: string | number) {
    setEntries((prev) =>
      prev.map((e) => (e._id === id ? { ...e, [field]: value } : e))
    );
  }

  function importBulk() {
    const lines = bulkText.trim().split("\n").filter(Boolean);
    const imported = lines.map((line) => newEntry({ loc: line.trim() }));
    setEntries((prev) => [...prev, ...imported]);
    setBulkText("");
    setShowBulk(false);
  }

  async function generate() {
    setLoading(true);
    setError(null);
    setResult(null);

    const urls: SitemapURL[] = entries
      .filter((e) => e.loc.trim())
      .map(({ _id, ...rest }) => rest);

    const res = await fetch("/api/sitemap-generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hostname, urls }),
    });

    const data = await res.json();
    if (!res.ok) { setError(data.error); } else { setResult(data); }
    setLoading(false);
  }

  function download(content: string, filename: string) {
    const blob = new Blob([content], { type: "application/xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Nav />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">XML Sitemap Generator</h1>
          <p className="text-muted-foreground text-sm">
            Build a standards-compliant sitemap. Large sites (&gt;50k URLs) are auto-split into an index.
          </p>
        </div>

        {/* Hostname */}
        <div className="glass p-5 space-y-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">Site Hostname</label>
            <input
              type="text"
              value={hostname}
              onChange={(e) => setHostname(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
          </div>

          {/* URL table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-muted-foreground border-b border-border">
                  <th className="text-left pb-2 pr-3">Path</th>
                  <th className="text-left pb-2 pr-3 w-28">Changefreq</th>
                  <th className="text-left pb-2 pr-3 w-20">Priority</th>
                  <th className="text-left pb-2 pr-3 w-32">Last Modified</th>
                  <th className="pb-2 w-8"></th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e._id} className="border-b border-border/50 last:border-0">
                    <td className="py-2 pr-3">
                      <input
                        value={e.loc}
                        onChange={(ev) => updateEntry(e._id, "loc", ev.target.value)}
                        placeholder="/your-page"
                        className="w-full px-2 py-1 rounded border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-accent/50"
                      />
                    </td>
                    <td className="py-2 pr-3">
                      <select
                        value={e.changefreq}
                        onChange={(ev) => updateEntry(e._id, "changefreq", ev.target.value as ChangeFreq)}
                        className="w-full px-2 py-1 rounded border border-border bg-background text-sm focus:outline-none"
                      >
                        {(["always","hourly","daily","weekly","monthly","yearly","never"] as ChangeFreq[]).map((f) => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2 pr-3">
                      <input
                        type="number"
                        min="0"
                        max="1"
                        step="0.1"
                        value={e.priority ?? 0.8}
                        onChange={(ev) => updateEntry(e._id, "priority", parseFloat(ev.target.value))}
                        className="w-full px-2 py-1 rounded border border-border bg-background text-sm focus:outline-none"
                      />
                    </td>
                    <td className="py-2 pr-3">
                      <input
                        type="date"
                        value={e.lastmod ?? ""}
                        onChange={(ev) => updateEntry(e._id, "lastmod", ev.target.value)}
                        className="w-full px-2 py-1 rounded border border-border bg-background text-sm focus:outline-none"
                      />
                    </td>
                    <td className="py-2">
                      <button onClick={() => removeEntry(e._id)} className="text-muted-foreground hover:text-danger transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={addEntry} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm hover:bg-muted transition-colors">
              <Plus size={13} /> Add URL
            </button>
            <button onClick={() => setShowBulk((v) => !v)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm hover:bg-muted transition-colors">
              Bulk import
            </button>
            <button
              onClick={generate}
              disabled={loading}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-foreground text-background text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-50 ml-auto"
            >
              {loading ? <><RefreshCw size={13} className="animate-spin" /> Generating…</> : <><Map size={13} /> Generate Sitemap</>}
            </button>
          </div>

          {showBulk && (
            <div className="space-y-2">
              <textarea
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                rows={4}
                placeholder="/page-1&#10;/page-2&#10;/page-3"
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm font-mono focus:outline-none focus:ring-2 focus:ring-accent/50"
              />
              <button onClick={importBulk} className="px-3 py-1.5 rounded-lg bg-accent text-white text-sm">
                Import lines
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 p-4 rounded-lg severity-critical text-sm">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {result && (
          <div className="glass p-5 space-y-4 animate-fade-in">
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle size={16} className="text-success" />
              <span className="font-medium">Sitemap generated</span>
              <span className="text-muted-foreground">·</span>
              <span className="text-muted-foreground">{result.type === "single" ? "Single file" : `Index + ${result.sitemaps?.length} sitemaps`}</span>
              {result.validationErrors.length > 0 && (
                <span className="severity-warning text-xs px-2 py-0.5 rounded-full">
                  {result.validationErrors.length} validation issues
                </span>
              )}
            </div>

            {result.type === "single" && result.xml && (
              <div>
                <pre className="bg-muted rounded-lg p-4 text-xs overflow-auto max-h-64 font-mono">
                  {result.xml.slice(0, 2000)}{result.xml.length > 2000 ? "\n…" : ""}
                </pre>
                <button
                  onClick={() => download(result.xml!, "sitemap.xml")}
                  className="mt-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm hover:bg-muted transition-colors"
                >
                  <Download size={13} /> Download sitemap.xml
                </button>
              </div>
            )}

            {result.type === "index" && result.index && (
              <div className="space-y-2">
                <pre className="bg-muted rounded-lg p-4 text-xs overflow-auto max-h-32 font-mono">
                  {result.index}
                </pre>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => download(result.index!, "sitemap-index.xml")} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm hover:bg-muted transition-colors">
                    <Download size={13} /> Download Index
                  </button>
                  {result.sitemaps?.map((s) => (
                    <button key={s.filename} onClick={() => download(s.xml, s.filename)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm hover:bg-muted transition-colors">
                      <Download size={13} /> {s.filename}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {result.validationErrors.length > 0 && (
              <div className="space-y-1">
                {result.validationErrors.map((ve) => (
                  <p key={ve.url} className="text-xs text-danger flex items-start gap-1">
                    <AlertCircle size={12} className="shrink-0 mt-0.5" />
                    <span><span className="font-mono">{ve.url}</span>: {ve.errors.join(", ")}</span>
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
