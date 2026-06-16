"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search, ChevronDown, ArrowRight,
  BarChart2, Map, FileText, Shuffle, Zap,
  ScanSearch, Monitor, Share2, Braces, Network, ArrowLeftRight, TrendingUp, Sparkles,
  LucideHeartPulse,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

interface ToolItem {
  label: string;
  href: string;
  Icon: LucideIcon;
}

interface ToolGroup {
  category: string;
  items: ToolItem[];
}

const toolGroups: ToolGroup[] = [
  {
    category: "Audit",
    items: [
      { label: "SEO Audit", href: "/audit", Icon: ScanSearch },
    ],
  },
  {
    category: "Preview",
    items: [
      { label: "SERP Preview", href: "/meta-tools", Icon: Monitor },
      { label: "OG Tag Inspector", href: "/meta-tools", Icon: Share2 },
    ],
  },
  {
    category: "Validate",
    items: [
      { label: "Schema Builder", href: "/meta-tools", Icon: Braces },
      { label: "Sitemap Generator", href: "/sitemap", Icon: Network },
      { label: "Redirect Manager", href: "/redirects", Icon: ArrowLeftRight },
    ],
  },
  {
    category: "Analyze",
    items: [
      { label: "Analytics Dashboard", href: "/analytics", Icon: TrendingUp },
      { label: "AI Tools", href: "/ai-tools", Icon: Sparkles },
    ],
  },
];

const innerNavLinks = [
  { href: "/audit", label: "Audit", Icon: Search },
  { href: "/analytics", label: "Analytics", Icon: BarChart2 },
  { href: "/sitemap", label: "Sitemap", Icon: Map },
  { href: "/meta-tools", label: "Meta & Schema", Icon: FileText },
  { href: "/redirects", label: "Redirects", Icon: Shuffle },
  { href: "/ai-tools", label: "AI Tools", Icon: Zap },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  function runScan(e: React.FormEvent) {
    e.preventDefault();
    router.push("/audit");
  }

  return (
    <header className="sticky top-0 z-50 bg-background">
      <div className="max-w-6xl mx-auto px-5 h-14 flex items-center gap-4">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-md bg-accent flex items-center justify-center">
            <LucideHeartPulse size={14} className="text-white" />
          </div>
          <span className="font-semibold text-base tracking-tight text-foreground">Seolytics</span>
        </Link>

        {/* Tools dropdown */}
        <div ref={ref} className="relative ml-2">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={`relative flex items-center gap-1 text-sm font-medium px-2 py-1.5 transition-colors ${
              open ? "text-accent" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Tools
            <ChevronDown size={14} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
            {open && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />
            )}
          </button>

          {open && (
            <div className="absolute top-full left-0 mt-3 w-135 bg-card border border-border rounded-xl shadow-xl overflow-hidden">
              <div className="grid grid-cols-2 gap-0 p-6">
                {/* Left column: Audit + Validate */}
                <div className="space-y-6 pr-6 border-r border-border">
                  {toolGroups.slice(0, 2).map((group) => (
                    <div key={group.category}>
                      <p className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground mb-2.5">
                        {group.category}
                      </p>
                      <div className="space-y-0.5">
                        {group.items.map((item) => (
                          <Link
                            key={item.href + item.label}
                            href={item.href}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm text-foreground hover:bg-muted hover:text-accent transition-colors group"
                          >
                            <item.Icon
                              size={14}
                              className="text-muted-foreground group-hover:text-accent transition-colors shrink-0"
                            />
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Right column: Preview + Analyze */}
                <div className="space-y-6 pl-6">
                  {toolGroups.slice(2).map((group) => (
                    <div key={group.category}>
                      <p className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground mb-2.5">
                        {group.category}
                      </p>
                      <div className="space-y-0.5">
                        {group.items.map((item) => (
                          <Link
                            key={item.href + item.label}
                            href={item.href}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm text-foreground hover:bg-muted hover:text-accent transition-colors group"
                          >
                            <item.Icon
                              size={14}
                              className="text-muted-foreground group-hover:text-accent transition-colors shrink-0"
                            />
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer */}
              <div className="border-t border-border px-6 py-3 bg-muted/40">
                <Link
                  href="/audit"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-1 text-sm text-accent hover:underline underline-offset-2"
                >
                  View all tools <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Inner-page tab links */}
        {path !== "/" && (
          <nav className="hidden md:flex items-center gap-1 overflow-x-auto flex-1">
            {innerNavLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`px-3 py-1 rounded-md text-sm whitespace-nowrap transition-colors ${
                  path.startsWith(href)
                    ? "text-accent font-medium"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-2 ml-auto shrink-0">
          <ThemeToggle />
          <form onSubmit={runScan} className="hidden sm:flex items-center">
            <button
              type="submit"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent/90 transition-colors"
            >
              RUN SCAN <ArrowRight size={13} />
            </button>
          </form>
        </div>

      </div>
    </header>
  );
}
