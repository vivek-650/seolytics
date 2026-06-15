"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Status = "pass" | "warn" | "info";

interface Check {
  abbr: string;
  name: string;
  desc: string;
  status: Status;
}

const STATUS_DOT: Record<Status, string> = {
  pass: "bg-success",
  warn: "bg-warning",
  info: "bg-accent",
};
const STATUS_LABEL: Record<Status, string> = {
  pass: "PASS",
  warn: "WARN",
  info: "INFO",
};
const STATUS_TEXT: Record<Status, string> = {
  pass: "text-success",
  warn: "text-warning",
  info: "text-accent",
};

const TABS: { id: string; label: string; checks: Check[] }[] = [
  {
    id: "on-page",
    label: "On-Page",
    checks: [
      { abbr: "T", name: "Title Tag", desc: "5–60 chars, keyword-rich and unique per page.", status: "pass" },
      { abbr: "M", name: "Meta Description", desc: "80–160 chars, compelling CTR signal for SERPs.", status: "pass" },
      { abbr: "H1", name: "H1 Structure", desc: "Exactly one H1, keyword-relevant, not too long.", status: "warn" },
      { abbr: "Hx", name: "Heading Hierarchy", desc: "H2–H6 logical nesting, no skipped levels.", status: "pass" },
      { abbr: "IMG", name: "Image Alt Text", desc: "All images have descriptive alt attributes.", status: "pass" },
      { abbr: "KW", name: "Keyword Density", desc: "Target keyword present in title, H1, and body.", status: "info" },
    ],
  },
  {
    id: "technical",
    label: "Technical",
    checks: [
      { abbr: "CAN", name: "Canonical URL", desc: "Self-referencing canonical present and correct.", status: "pass" },
      { abbr: "ROB", name: "Robots Meta", desc: "Page is indexable, not accidentally blocked.", status: "pass" },
      { abbr: "SSL", name: "HTTPS / SSL", desc: "Site served over a secure encrypted connection.", status: "pass" },
      { abbr: "RED", name: "Redirect Chain", desc: "No unnecessary redirect hops slowing page load.", status: "warn" },
      { abbr: "URL", name: "URL Structure", desc: "Clean, descriptive, no excessive parameters.", status: "pass" },
      { abbr: "WRD", name: "Word Count", desc: "Sufficient content depth for the target topic.", status: "info" },
    ],
  },
  {
    id: "social",
    label: "Social",
    checks: [
      { abbr: "OGT", name: "OG Title", desc: "Open Graph title present and optimized for sharing.", status: "pass" },
      { abbr: "OGD", name: "OG Description", desc: "Open Graph description present and engaging.", status: "warn" },
      { abbr: "OGI", name: "OG Image", desc: "Social share image present and correct dimensions.", status: "warn" },
      { abbr: "TWC", name: "Twitter Card", desc: "Twitter card meta tags configured correctly.", status: "pass" },
      { abbr: "TWI", name: "Twitter Image", desc: "Twitter card image present and recommended size.", status: "warn" },
      { abbr: "STR", name: "Structured Data", desc: "JSON-LD schema markup present and valid.", status: "info" },
    ],
  },
  {
    id: "performance",
    label: "Performance",
    checks: [
      { abbr: "FCP", name: "First Contentful Paint", desc: "Page renders visible content quickly.", status: "pass" },
      { abbr: "LCP", name: "Largest Contentful Paint", desc: "Main content loads within 2.5 seconds.", status: "warn" },
      { abbr: "CLS", name: "Layout Stability (CLS)", desc: "Page layout stays stable during loading.", status: "pass" },
      { abbr: "TBT", name: "Total Blocking Time", desc: "JavaScript blocking time minimized.", status: "info" },
      { abbr: "IMG", name: "Image Formats", desc: "Modern formats (WebP, AVIF) used for images.", status: "warn" },
      { abbr: "LAZ", name: "Lazy Loading", desc: "Off-screen images deferred for faster initial load.", status: "pass" },
    ],
  },
];

export function ChecksTabs() {
  const [active, setActive] = useState("on-page");
  const current = TABS.find((t) => t.id === active)!;

  return (
    <section className="py-20 px-4 bg-background">
      <div className="max-w-3xl mx-auto">
        <h2 className="dm-serif text-4xl text-center text-foreground mb-2">
          30+ comprehensive checks
        </h2>
        <p className="text-muted-foreground text-center text-sm mb-10">
          Every surface that matters to Google – covered in one scan.
        </p>

        {/* Tab bar */}
        <div className="flex border-b border-border mb-0">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActive(tab.id)}
              className={`px-5 py-2.5 text-sm font-medium transition-colors relative ${
                active === tab.id
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
              {active === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-foreground rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Checks list */}
        <div className="border border-t-0 border-border rounded-b-xl overflow-hidden bg-card">
          {current.checks.map((check, i) => (
            <div
              key={check.name}
              className={`flex items-center gap-4 px-5 py-4 ${i < current.checks.length - 1 ? "border-b border-border" : ""}`}
            >
              {/* Abbr icon */}
              <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                <span className="text-[10px] font-bold text-muted-foreground tracking-wide">{check.abbr}</span>
              </div>
              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{check.name}</p>
                <p className="text-xs text-muted-foreground">{check.desc}</p>
              </div>
              {/* Status */}
              <div className={`flex items-center gap-1.5 shrink-0 ${STATUS_TEXT[check.status]}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[check.status]}`} />
                <span className="text-xs font-semibold tracking-wide">{STATUS_LABEL[check.status]}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center mt-8">
          <Link
            href="/audit"
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors"
          >
            RUN FULL SCAN <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
