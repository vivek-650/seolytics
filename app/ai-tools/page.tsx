"use client";
import { useState } from "react";
import { Nav } from "@/components/nav";
import {
  Zap, Copy, CheckCircle, AlertCircle, ChevronDown, ChevronUp, Info,
} from "lucide-react";
import {
  buildMetaDescriptionPrompt, buildContentSuggestionsPrompt,
  buildTitlePrompt, buildSerpPredictionPrompt, analyzeSerpEligibility,
} from "@power-seo/ai";

type Tool = "meta-description" | "title" | "content-suggestions" | "serp-eligibility";

const TOOLS: { id: Tool; label: string; desc: string }[] = [
  { id: "meta-description", label: "Meta Description Generator", desc: "Get an LLM prompt to write an optimised meta description." },
  { id: "title", label: "Title Rewriter", desc: "Generate prompt templates for improved SEO page titles." },
  { id: "content-suggestions", label: "Content Suggestions", desc: "Get heading, keyword, and paragraph improvement prompts." },
  { id: "serp-eligibility", label: "SERP Feature Eligibility", desc: "Predict which rich result features your content qualifies for." },
];

interface SerpPrediction {
  feature: string;
  likelihood: number;
  requirements: string[];
  met: string[];
}

export default function AIToolsPage() {
  const [activeTool, setActiveTool] = useState<Tool>("meta-description");
  const [title, setTitle] = useState("Free SEO Audit Tool for Any Website");
  const [content, setContent] = useState("Seolytics is a free, no-login SEO platform that audits any URL for on-page issues, content quality, image SEO, readability, and more.");
  const [keyphrase, setKeyphrase] = useState("free seo audit tool");
  const [tone, setTone] = useState("professional");
  const [schemaTypes, setSchemaTypes] = useState("Article, FAQPage");
  const [contentType, setContentType] = useState("blog post");

  const [prompt, setPrompt] = useState<{ system: string; user: string } | null>(null);
  const [serpPredictions, setSerpPredictions] = useState<SerpPrediction[] | null>(null);
  const [copied, setCopied] = useState(false);
  const [expandedReq, setExpandedReq] = useState<string | null>(null);

  function generate() {
    setPrompt(null);
    setSerpPredictions(null);

    switch (activeTool) {
      case "meta-description":
        setPrompt(buildMetaDescriptionPrompt({ title, content, focusKeyphrase: keyphrase, tone }));
        break;
      case "title":
        setPrompt(buildTitlePrompt({ content, focusKeyphrase: keyphrase, tone }));
        break;
      case "content-suggestions":
        setPrompt(buildContentSuggestionsPrompt({ title, content, focusKeyphrase: keyphrase }));
        break;
      case "serp-eligibility": {
        const schemas = schemaTypes.split(",").map((s) => s.trim()).filter(Boolean);
        const predictions = analyzeSerpEligibility({ title, content, schema: schemas, contentType });
        setSerpPredictions(predictions as SerpPrediction[]);
        break;
      }
    }
  }

  function copy(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const fullPromptText = prompt ? `SYSTEM:\n${prompt.system}\n\nUSER:\n${prompt.user}` : "";

  return (
    <div className="flex flex-col min-h-screen">
      <Nav />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">AI SEO Tools</h1>
          <p className="text-muted-foreground text-sm">
            LLM-agnostic prompt templates and SERP eligibility analysis. Copy prompts
            into any AI (ChatGPT, Claude, Gemini) to get SEO-optimised content.
          </p>
        </div>

        {/* Tool selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              onClick={() => { setActiveTool(t.id); setPrompt(null); setSerpPredictions(null); }}
              className={`glass p-4 text-left transition-colors hover:border-accent/50 ${activeTool === t.id ? "border-accent/50 bg-accent/5" : ""}`}
            >
              <p className="font-medium text-sm">{t.label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t.desc}</p>
            </button>
          ))}
        </div>

        {/* Inputs */}
        <div className="glass p-5 space-y-4">
          <h2 className="font-semibold text-sm">
            {TOOLS.find((t) => t.id === activeTool)?.label}
          </h2>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Page Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-accent/50" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Focus Keyphrase</label>
              <input value={keyphrase} onChange={(e) => setKeyphrase(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-accent/50" />
            </div>

            {activeTool === "serp-eligibility" ? (
              <>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Schema Types Present</label>
                  <input value={schemaTypes} onChange={(e) => setSchemaTypes(e.target.value)} placeholder="Article, FAQPage" className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-accent/50" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Content Type</label>
                  <input value={contentType} onChange={(e) => setContentType(e.target.value)} placeholder="blog post" className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-accent/50" />
                </div>
              </>
            ) : (
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Tone</label>
                <select value={tone} onChange={(e) => setTone(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none">
                  {["professional", "friendly", "casual", "authoritative", "conversational"].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">Content / Summary</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 resize-none"
            />
          </div>

          <button
            onClick={generate}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-foreground text-background text-sm font-medium hover:bg-primary-dark transition-colors"
          >
            <Zap size={13} />
            {activeTool === "serp-eligibility" ? "Analyse Eligibility" : "Generate Prompt"}
          </button>
        </div>

        {/* Prompt output */}
        {prompt && (
          <div className="glass p-5 space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-sm flex items-center gap-2">
                <Zap size={14} className="text-accent" /> Generated Prompt
              </h2>
              <button
                onClick={() => copy(fullPromptText)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg border border-border text-xs hover:bg-muted transition-colors"
              >
                {copied ? <CheckCircle size={12} className="text-success" /> : <Copy size={12} />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>

            <div className="p-3 bg-muted/50 rounded-lg">
              <p className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">System</p>
              <p className="text-xs leading-relaxed">{prompt.system}</p>
            </div>

            <div className="p-3 bg-accent/5 border border-accent/20 rounded-lg">
              <p className="text-xs font-medium text-accent mb-1 uppercase tracking-wider">User</p>
              <p className="text-xs leading-relaxed whitespace-pre-wrap">{prompt.user}</p>
            </div>

            <div className="flex items-start gap-2 text-xs text-muted-foreground">
              <Info size={12} className="shrink-0 mt-0.5" />
              <span>Paste both blocks into your preferred AI assistant (ChatGPT, Claude, Gemini) to generate SEO-optimised content. The system prompt configures the AI&apos;s SEO expertise; the user prompt drives the specific task.</span>
            </div>
          </div>
        )}

        {/* SERP eligibility */}
        {serpPredictions && (
          <div className="space-y-3 animate-fade-in">
            <h2 className="font-semibold text-sm">SERP Feature Eligibility</h2>
            {serpPredictions.map((pred) => {
              const pct = Math.round(pred.likelihood * 100);
              const color = pct >= 70 ? "var(--success)" : pct >= 40 ? "var(--warning)" : "var(--danger)";
              const expanded = expandedReq === pred.feature;
              return (
                <div key={pred.feature} className="glass p-4">
                  <button
                    onClick={() => setExpandedReq(expanded ? null : pred.feature)}
                    className="w-full flex items-center gap-3 text-left"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm capitalize">{pred.feature.replace(/-/g, " ")}</span>
                        <span className="text-xs font-semibold" style={{ color }}>{pct}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                      </div>
                    </div>
                    {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                  {expanded && (
                    <div className="mt-3 space-y-2">
                      {pred.met.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-success mb-1">Met requirements</p>
                          <ul className="space-y-0.5">
                            {pred.met.map((r) => (
                              <li key={r} className="text-xs text-muted-foreground flex items-start gap-1">
                                <CheckCircle size={10} className="text-success shrink-0 mt-0.5" /> {r}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {pred.requirements.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-warning mb-1">Missing requirements</p>
                          <ul className="space-y-0.5">
                            {pred.requirements.map((r) => (
                              <li key={r} className="text-xs text-muted-foreground flex items-start gap-1">
                                <AlertCircle size={10} className="text-warning shrink-0 mt-0.5" /> {r}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
