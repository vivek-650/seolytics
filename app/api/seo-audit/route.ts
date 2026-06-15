import { NextRequest } from "next/server";
import { auditPage } from "@power-seo/audit";
import { analyzeContent } from "@power-seo/content-analysis";
import { analyzeReadability } from "@power-seo/readability";
import { analyzeAltText, analyzeImageFormats, auditLazyLoading } from "@power-seo/images";
import { buildLinkGraph, findOrphanPages, suggestLinks, analyzeLinkEquity } from "@power-seo/links";
import { fetchAndParsePage } from "@/lib/html-parser";
import { checkRateLimit } from "@/lib/rate-limiter";

// Allow up to 60 s on Vercel serverless (hobby = 10 s edge, 60 s node)
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const { allowed, retryAfterMs } = checkRateLimit(`audit:${ip}`, 5, 5 / 60_000);

  if (!allowed) {
    return Response.json(
      { error: "Rate limit exceeded. Please wait before submitting another audit." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) } }
    );
  }

  const body = await req.json().catch(() => ({}));
  const url = (body.url as string | undefined)?.trim();
  const focusKeyphrase = (body.focusKeyphrase as string | undefined)?.trim() ?? "";

  if (!url) return Response.json({ error: "url is required" }, { status: 400 });
  try { new URL(url.startsWith("http") ? url : `https://${url}`); }
  catch { return Response.json({ error: "Invalid URL" }, { status: 400 }); }

  try {
    const pageInput = await fetchAndParsePage(url);

    const [auditResult, contentResult, readabilityResult, imageAudit, formatAudit, lazyAudit] =
      await Promise.all([
        auditPage({ ...pageInput, focusKeyphrase }),
        analyzeContent({
          title: pageInput.title ?? "",
          metaDescription: pageInput.metaDescription ?? "",
          content: pageInput.content ?? "",
          focusKeyphrase,
          canonicalUrl: pageInput.canonical,
          internalLinks: pageInput.internalLinks ?? [],
          externalLinks: pageInput.externalLinks ?? [],
          images: (pageInput.images ?? []).map((img) => ({ src: img.src, alt: img.alt })),
        }),
        analyzeReadability({ content: pageInput.content ?? "" }),
        analyzeAltText(
          (pageInput.images ?? []).map((img) => ({ src: img.src, alt: img.alt })),
          focusKeyphrase
        ),
        analyzeImageFormats((pageInput.images ?? []).map((img) => ({ src: img.src }))),
        auditLazyLoading((pageInput.images ?? []).map((img) => ({ src: img.src }))),
      ]);

    const pages = [{ url: pageInput.url, links: pageInput.internalLinks ?? [] }];
    const graph = buildLinkGraph(pages);
    const linkAnalysis = {
      orphans: findOrphanPages(graph),
      equity: analyzeLinkEquity(graph),
      suggestions: suggestLinks(
        pages.map((p) => ({ ...p, title: pageInput.title, content: pageInput.content ?? "" })),
        { maxSuggestions: 5 }
      ),
    };

    return Response.json({
      url: pageInput.url,
      audit: auditResult,
      content: contentResult,
      readability: readabilityResult,
      images: { altAudit: imageAudit, formatAudit, lazyAudit },
      links: linkAnalysis,
      completedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Audit failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
