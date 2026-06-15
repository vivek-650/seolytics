import { NextRequest } from "next/server";
import { generateSitemap, splitSitemap, validateSitemapUrl } from "@power-seo/sitemap";
import type { SitemapURL } from "@power-seo/sitemap";
import { checkRateLimit } from "@/lib/rate-limiter";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const { allowed } = checkRateLimit(`sitemap:${ip}`, 10, 10 / 60_000);
  if (!allowed) return Response.json({ error: "Rate limit exceeded" }, { status: 429 });

  const body = await req.json().catch(() => ({}));
  const { hostname, urls } = body as { hostname: string; urls: SitemapURL[] };

  if (!hostname || !Array.isArray(urls) || urls.length === 0) {
    return Response.json({ error: "hostname and urls[] are required" }, { status: 400 });
  }

  // Validate each URL (validateSitemapUrl takes one SitemapURL argument)
  const validationErrors = urls.flatMap((u) => {
    const v = validateSitemapUrl(u);
    return v.valid ? [] : [{ url: u.loc, errors: v.errors }];
  });

  if (urls.length <= 50_000) {
    const xml = generateSitemap({ hostname, urls });
    return Response.json({ xml, validationErrors, type: "single" });
  }

  const { index, sitemaps } = splitSitemap({ hostname, urls });
  return Response.json({ index, sitemaps, validationErrors, type: "index" });
}
