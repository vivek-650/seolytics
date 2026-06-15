"use client";
import { useState, useCallback } from "react";
import { Nav } from "@/components/nav";
import { Eye, Code, RefreshCw, AlertCircle, CheckCircle, Copy } from "lucide-react";

interface SerpPreview {
  title: string;
  displayUrl: string;
  description: string;
  titleTruncated: boolean;
  descriptionTruncated: boolean;
  titleValidation: { valid: boolean; message?: string };
  descriptionValidation: { valid: boolean; message?: string };
}

interface PreviewResult {
  serp: SerpPreview;
  og: { title: string; description: string; url: string; siteName?: string };
  twitter: { cardType: string; title: string; description: string };
}

interface SchemaResult {
  jsonLd: string;
  validation: { valid: boolean; issues: { severity: string; field: string; message: string }[] };
}

const SCHEMA_TYPES = ["article", "faqPage", "breadcrumbList", "localBusiness", "organization", "person", "product", "webSite"];

const DEFAULT_SCHEMA_PROPS: Record<string, Record<string, unknown>> = {
  article: { name: "My Blog Post", headline: "My Blog Post", author: { "@type": "Person", name: "Jane Doe" }, datePublished: "2026-01-01", url: "https://example.com/post" },
  faqPage: { questions: [{ question: "What is SEO?", answer: "SEO stands for Search Engine Optimisation." }] },
  breadcrumbList: { items: [{ name: "Home", url: "https://example.com" }, { name: "Blog", url: "https://example.com/blog" }] },
  webSite: { name: "My Website", url: "https://example.com" },
  organization: { name: "Acme Corp", url: "https://acme.com" },
  person: { name: "Jane Doe", url: "https://jane.dev" },
  product: { name: "Widget Pro", description: "The best widget.", url: "https://example.com/widget" },
  localBusiness: { name: "Joe's Cafe", address: { "@type": "PostalAddress", streetAddress: "123 Main St", addressLocality: "Portland", addressRegion: "OR" } },
};

export default function MetaToolsPage() {
  const [tab, setTab] = useState<"preview" | "schema">("preview");

  // Preview state
  const [title, setTitle] = useState("Free SEO Audit Tool | Seolytics");
  const [desc, setDesc] = useState("Audit any URL for free with Seolytics. Get a full on-page SEO score, image analysis, readability metrics, and actionable recommendations.");
  const [pageUrl, setPageUrl] = useState("https://seolytics.dev/audit");
  const [siteName, setSiteName] = useState("Seolytics");
  const [ogImage, setOgImage] = useState("");
  const [previewResult, setPreviewResult] = useState<PreviewResult | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewTab, setPreviewTab] = useState<"serp" | "og" | "twitter">("serp");

  // Schema state
  const [schemaType, setSchemaType] = useState("article");
  const [schemaProps, setSchemaProps] = useState(JSON.stringify(DEFAULT_SCHEMA_PROPS.article, null, 2));
  const [schemaResult, setSchemaResult] = useState<SchemaResult | null>(null);
  const [schemaLoading, setSchemaLoading] = useState(false);
  const [schemaError, setSchemaError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const generatePreview = useCallback(async () => {
    setPreviewLoading(true);
    setPreviewError(null);
    const res = await fetch("/api/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description: desc, url: pageUrl, siteName, image: ogImage ? { url: ogImage } : undefined }),
    });
    const data = await res.json();
    if (!res.ok) setPreviewError(data.error);
    else setPreviewResult(data as PreviewResult);
    setPreviewLoading(false);
  }, [title, desc, pageUrl, siteName, ogImage]);

  const generateSchema = useCallback(async () => {
    setSchemaLoading(true);
    setSchemaError(null);
    try {
      const props = JSON.parse(schemaProps);
      const res = await fetch("/api/schema", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: schemaType, props }),
      });
      const data = await res.json();
      if (!res.ok) setSchemaError(data.error);
      else setSchemaResult(data as SchemaResult);
    } catch {
      setSchemaError("Invalid JSON in props");
    }
    setSchemaLoading(false);
  }, [schemaType, schemaProps]);

  function copySchema() {
    if (!schemaResult) return;
    navigator.clipboard.writeText(schemaResult.jsonLd).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Nav />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">Meta & Schema Tools</h1>
          <p className="text-muted-foreground text-sm">
            Preview SERP and social cards, then generate JSON-LD structured data.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
          {([["preview", "Preview"], ["schema", "JSON-LD"]] as [typeof tab, string][]).map(([t, l]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${tab === t ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            >
              {l}
            </button>
          ))}
        </div>

        {/* PREVIEW TAB */}
        {tab === "preview" && (
          <div className="space-y-5 animate-fade-in">
            <div className="glass p-5 space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Page Title</label>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-accent/50" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Page URL</label>
                  <input value={pageUrl} onChange={(e) => setPageUrl(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-accent/50" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Meta Description</label>
                  <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 resize-none" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Site Name</label>
                  <input value={siteName} onChange={(e) => setSiteName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-accent/50" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">OG Image URL (optional)</label>
                  <input value={ogImage} onChange={(e) => setOgImage(e.target.value)} placeholder="https://…" className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-accent/50" />
                </div>
              </div>
              <button
                onClick={generatePreview}
                disabled={previewLoading}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-foreground text-background text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-50"
              >
                {previewLoading ? <><RefreshCw size={13} className="animate-spin" /> Generating…</> : <><Eye size={13} /> Generate Preview</>}
              </button>
            </div>

            {previewError && (
              <div className="flex items-center gap-2 p-4 rounded-lg severity-critical text-sm">
                <AlertCircle size={16} /> {previewError}
              </div>
            )}

            {previewResult && (
              <div className="glass p-5 space-y-4 animate-fade-in">
                <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit text-xs">
                  {(["serp","og","twitter"] as const).map((t) => (
                    <button key={t} onClick={() => setPreviewTab(t)} className={`px-3 py-1 rounded-md font-medium transition-colors ${previewTab === t ? "bg-card text-foreground" : "text-muted-foreground"}`}>
                      {t.toUpperCase()}
                    </button>
                  ))}
                </div>

                {previewTab === "serp" && (
                  <div className="border border-border rounded-lg p-4 space-y-1 max-w-lg">
                    <p className="text-[13px] text-muted-foreground">{previewResult.serp.displayUrl}</p>
                    <p className="text-blue-600 dark:text-blue-400 text-lg leading-snug hover:underline cursor-pointer">
                      {previewResult.serp.title}
                      {previewResult.serp.titleTruncated && <span className="text-muted-foreground">…</span>}
                    </p>
                    <p className="text-[13px] text-muted-foreground leading-relaxed">
                      {previewResult.serp.description}
                      {previewResult.serp.descriptionTruncated && "…"}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {[
                        { v: previewResult.serp.titleValidation, label: "Title" },
                        { v: previewResult.serp.descriptionValidation, label: "Description" },
                      ].map(({ v, label }) => (
                        <span key={label} className={`text-xs flex items-center gap-1 px-2 py-0.5 rounded-full ${v.valid ? "score-bg-good score-good" : "severity-warning"}`}>
                          {v.valid ? <CheckCircle size={10} /> : <AlertCircle size={10} />}
                          {label}: {v.message ?? "OK"}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {previewTab === "og" && (
                  <div className="border border-border rounded-lg overflow-hidden max-w-sm">
                    {ogImage && <img src={ogImage} alt="" className="w-full aspect-[1.91/1] object-cover bg-muted" />}
                    <div className="p-3 bg-muted/30">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{previewResult.og.url}</p>
                      <p className="font-semibold text-sm mt-0.5">{previewResult.og.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{previewResult.og.description}</p>
                    </div>
                  </div>
                )}

                {previewTab === "twitter" && (
                  <div className="border border-border rounded-xl overflow-hidden max-w-sm bg-card">
                    {ogImage && <img src={ogImage} alt="" className="w-full aspect-video object-cover bg-muted" />}
                    <div className="p-3">
                      <p className="font-semibold text-sm">{previewResult.twitter.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{previewResult.twitter.description}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* SCHEMA TAB */}
        {tab === "schema" && (
          <div className="space-y-5 animate-fade-in">
            <div className="glass p-5 space-y-4">
              <div className="flex flex-wrap gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Schema Type</label>
                  <select
                    value={schemaType}
                    onChange={(e) => {
                      setSchemaType(e.target.value);
                      setSchemaProps(JSON.stringify(DEFAULT_SCHEMA_PROPS[e.target.value] ?? {}, null, 2));
                    }}
                    className="px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none"
                  >
                    {SCHEMA_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Properties (JSON)</label>
                <textarea
                  value={schemaProps}
                  onChange={(e) => setSchemaProps(e.target.value)}
                  rows={8}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs font-mono focus:outline-none focus:ring-2 focus:ring-accent/50"
                />
              </div>

              <button
                onClick={generateSchema}
                disabled={schemaLoading}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-foreground text-background text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-50"
              >
                {schemaLoading ? <><RefreshCw size={13} className="animate-spin" /> Building…</> : <><Code size={13} /> Build JSON-LD</>}
              </button>
            </div>

            {schemaError && (
              <div className="flex items-center gap-2 p-4 rounded-lg severity-critical text-sm">
                <AlertCircle size={16} /> {schemaError}
              </div>
            )}

            {schemaResult && (
              <div className="glass p-5 space-y-4 animate-fade-in">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {schemaResult.validation.valid
                      ? <CheckCircle size={15} className="text-success" />
                      : <AlertCircle size={15} className="text-warning" />}
                    <span className="text-sm font-medium">
                      {schemaResult.validation.valid ? "Valid schema" : `${schemaResult.validation.issues.length} validation issue(s)`}
                    </span>
                  </div>
                  <button
                    onClick={copySchema}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-lg border border-border text-xs hover:bg-muted transition-colors"
                  >
                    <Copy size={12} /> {copied ? "Copied!" : "Copy"}
                  </button>
                </div>

                {schemaResult.validation.issues.map((issue, i) => (
                  <p key={i} className={`text-xs flex items-start gap-1 ${issue.severity === "error" ? "text-danger" : "text-warning"}`}>
                    <AlertCircle size={11} className="shrink-0 mt-0.5" />
                    <span><strong>{issue.field}</strong>: {issue.message}</span>
                  </p>
                ))}

                <pre className="bg-muted rounded-lg p-4 text-xs overflow-auto max-h-64 font-mono">
                  {schemaResult.jsonLd}
                </pre>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
