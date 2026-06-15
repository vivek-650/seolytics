"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

export function AuditInput() {
  const [url, setUrl] = useState("");
  const router = useRouter();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    router.push(url.trim() ? `/audit?url=${encodeURIComponent(url.trim())}` : "/audit");
  }

  return (
    <section className="py-20 px-4 bg-muted/40">
      <div className="max-w-2xl mx-auto">
        <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-6">
          <p className="text-xs font-semibold tracking-widest text-accent uppercase">Get Started</p>
          <h2 className="dm-serif text-4xl text-foreground">Ready to run your audit?</h2>
          <p className="text-sm text-muted-foreground">
            Paste any URL. Results in ~5 seconds. No account needed.
          </p>

          <form onSubmit={submit} className="flex items-stretch rounded-lg border border-border bg-background overflow-hidden mt-2">
            <span className="flex items-center pl-4 pr-1 text-sm text-muted-foreground shrink-0 select-none font-mono">
              https://
            </span>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="example.com"
              className="flex-1 px-2 py-3 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 bg-accent text-white text-sm font-semibold hover:bg-accent/90 transition-colors shrink-0"
            >
              ANALYZE <ArrowRight size={13} />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
