import Link from "next/link";
import {
  ScanSearch, Monitor, Braces, Share2, TrendingUp, ArrowLeftRight, ArrowRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Nav } from "@/components/nav";
import { ChecksTabs } from "@/components/landing/checks-tabs";
import { HeroInput } from "@/components/landing/hero-input";

interface Tool {
  Icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  title: string;
  desc: string;
  href: string;
}

const tools: Tool[] = [
  {
    Icon: ScanSearch,
    iconBg: "bg-amber-100 dark:bg-amber-900/30",
    iconColor: "text-amber-600 dark:text-amber-400",
    title: "SEO Audit",
    desc: "Full audit: 30+ SEO checks covering meta, content, structure, and performance in one pass.",
    href: "/audit",
  },
  {
    Icon: Monitor,
    iconBg: "bg-blue-100 dark:bg-blue-900/30",
    iconColor: "text-blue-600 dark:text-blue-400",
    title: "SERP Preview",
    desc: "See exactly how your title & description appear in Google before you publish.",
    href: "/meta-tools",
  },
  {
    Icon: Braces,
    iconBg: "bg-emerald-100 dark:bg-emerald-900/30",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    title: "Schema Builder",
    desc: "Generate and validate JSON-LD structured data against schema.org specs.",
    href: "/meta-tools",
  },
  {
    Icon: Share2,
    iconBg: "bg-orange-100 dark:bg-orange-900/30",
    iconColor: "text-orange-600 dark:text-orange-400",
    title: "OG Inspector",
    desc: "Preview Open Graph tags for Facebook, Twitter, and LinkedIn sharing.",
    href: "/meta-tools",
  },
  {
    Icon: TrendingUp,
    iconBg: "bg-pink-100 dark:bg-pink-900/30",
    iconColor: "text-pink-600 dark:text-pink-400",
    title: "Analytics Dashboard",
    desc: "Merge GSC data with audit results. Track rankings, CTR, and score trends.",
    href: "/analytics",
  },
  {
    Icon: ArrowLeftRight,
    iconBg: "bg-teal-100 dark:bg-teal-900/30",
    iconColor: "text-teal-600 dark:text-teal-400",
    title: "Redirect Manager",
    desc: "Follow every redirect hop, detect loops, and export Next.js config.",
    href: "/redirects",
  },
];

const footerCols = [
  {
    links: [
      { label: "SEO Audit", href: "/audit" },
      { label: "Redirect Manager", href: "/redirects" },
      { label: "Sitemap Generator", href: "/sitemap" },
      { label: "Analytics", href: "/analytics" },
    ],
  },
  {
    links: [
      { label: "SERP Preview", href: "/meta-tools" },
      { label: "Schema Builder", href: "/meta-tools" },
      { label: "OG Inspector", href: "/meta-tools" },
      { label: "AI Tools", href: "/ai-tools" },
    ],
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Nav />

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-background">
        {/* Blue glow backdrop */}
        <div className="pointer-events-none absolute inset-0 -z-10 flex items-start justify-center pt-20">
          <div className="h-72 w-175 rounded-full bg-blue-600/10 dark:bg-blue-600/15 blur-3xl" />
        </div>

        {/* Hero content */}
        <div className="px-4 pt-24 pb-12 text-center">
          <div className="max-w-3xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs text-muted-foreground mb-10 shadow-sm">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-500" />
              Powered by @power-seo &bull; Free, no sign-up
            </div>

            {/* Heading */}
            <h1 className="dm-serif text-5xl sm:text-7xl leading-[1.05] mb-6 text-foreground">
              Analyze &amp; Boost Your
              <br />
              <span className="bg-linear-to-r from-blue-400 via-blue-500 to-violet-500 bg-clip-text text-transparent">
                SEO Rankings
              </span>
            </h1>

            {/* Subtitle */}
            <p className="mx-auto mb-10 max-w-xl text-base text-muted-foreground sm:text-lg">
              Get instant SEO audits for any website. Uncover hidden issues,
              optimize performance, and outrank your competition.
            </p>

            {/* Pill URL input */}
            <HeroInput />

            {/* Trust line */}
            <p className="mt-5 text-xs text-muted-foreground">
              Free &mdash; No credit card required &bull; 8 tools, unlimited use
            </p>
          </div>
        </div>

        {/* Animated parallax wave */}
        {/* eslint-disable-next-line react/forbid-dom-props */}
        <svg
          className="waves w-full block"
          style={{ height: "160px", minHeight: "80px" }}
          viewBox="0 24 150 28"
          preserveAspectRatio="none"
          shapeRendering="auto"
          aria-hidden="true"
        >
          <defs>
            <path
              id="hero-wave"
              d="M-160 44c30 0 58-18 88-18s58 18 88 18 58-18 88-18 58 18 88 18v44h-352z"
            />
          </defs>
          <g className="parallax">
            <use href="#hero-wave" x="48" y="0" />
            <use href="#hero-wave" x="48" y="3" />
            <use href="#hero-wave" x="48" y="5" />
            <use href="#hero-wave" x="48" y="7" />
          </g>
        </svg>
      </section>

      {/* ── Tool grid ────────────────────────────────────────── */}
      <section className="px-4 py-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="mb-2 text-center text-2xl font-semibold text-foreground">
            Everything you need to dominate search
          </h2>
          <p className="mb-10 text-center text-sm text-muted-foreground">
            8 powerful tools in one place — all free, all instant.
          </p>

          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => (
              <Link
                key={tool.title}
                href={tool.href}
                className="group relative bg-card p-6 text-left transition-colors hover:bg-muted/40"
              >
                <ArrowRight
                  size={15}
                  className="absolute right-5 top-5 text-border transition-colors group-hover:text-muted-foreground"
                />
                <div
                  className={`mb-4 flex h-9 w-9 items-center justify-center rounded-lg ${tool.iconBg}`}
                >
                  <tool.Icon size={16} className={tool.iconColor} />
                </div>
                <p className="mb-1 text-sm font-semibold text-foreground">{tool.title}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">{tool.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 30+ checks tabs ──────────────────────────────────── */}
      <ChecksTabs />

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer className="border-t border-border px-4 py-12">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 sm:grid-cols-3">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-accent">
                <ScanSearch size={12} className="text-white" />
              </div>
              <span className="text-sm font-semibold text-foreground">Seolytics</span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Free SEO + performance intelligence.
              <br />
              No signup. No limits.
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              8 tools live
            </span>
          </div>

          {footerCols.map((col, i) => (
            <div key={i} className="space-y-2">
              {col.links.map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  className="block text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          ))}
        </div>

        <div className="mx-auto mt-10 flex max-w-5xl items-center justify-between border-t border-border pt-6 text-xs text-muted-foreground">
          <span>© 2026 Seolytics</span>
          <span>
            Powered by{" "}
            <a
              href="https://github.com/CyberCraftBD/power-seo"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 transition-colors hover:text-foreground"
            >
              @power-seo
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
