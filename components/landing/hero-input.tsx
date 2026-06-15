"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight } from "lucide-react";

export function HeroInput() {
  const [url, setUrl] = useState("");
  const router = useRouter();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    router.push(url.trim() ? `/audit?url=${encodeURIComponent(url.trim())}` : "/audit");
  }

  return (
    <form
      onSubmit={submit}
      className="flex items-center max-w-xl mx-auto rounded-full border border-border bg-card/80 backdrop-blur-sm overflow-hidden shadow-xl"
    >
      <Search size={16} className="ml-5 text-muted-foreground shrink-0" />
      <input
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Enter website URL (e.g., example.com)"
        className="flex-1 px-3 py-4 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
      />
      <button
        type="submit"
        className="m-1.5 flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-foreground text-background text-sm font-semibold hover:opacity-80 transition-opacity shrink-0"
      >
        Analyze <ArrowRight size={13} />
      </button>
    </form>
  );
}
