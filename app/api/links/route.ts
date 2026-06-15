import { NextRequest } from "next/server";
import { buildLinkGraph, findOrphanPages, suggestLinks, analyzeLinkEquity } from "@power-seo/links";
import type { PageData } from "@power-seo/links";
import { checkRateLimit } from "@/lib/rate-limiter";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const { allowed } = checkRateLimit(`links:${ip}`, 10, 10 / 60_000);
  if (!allowed) return Response.json({ error: "Rate limit exceeded" }, { status: 429 });

  const body = await req.json().catch(() => ({}));
  const { pages } = body as { pages: PageData[] };

  if (!Array.isArray(pages) || pages.length === 0) {
    return Response.json({ error: "pages[] is required" }, { status: 400 });
  }

  const graph = buildLinkGraph(pages);
  const orphans = findOrphanPages(graph);
  const equity = analyzeLinkEquity(graph);
  const suggestions = suggestLinks(pages, { maxSuggestions: 10 });

  return Response.json({
    totalPages: graph.totalPages,
    totalLinks: graph.totalLinks,
    orphans,
    equity,
    suggestions,
  });
}
