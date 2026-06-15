import { NextRequest } from "next/server";
import { analyzeAltText, analyzeImageFormats, auditLazyLoading } from "@power-seo/images";
import type { ImageInfo } from "@power-seo/images";
import { checkRateLimit } from "@/lib/rate-limiter";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const { allowed } = checkRateLimit(`images:${ip}`, 20, 20 / 60_000);
  if (!allowed) return Response.json({ error: "Rate limit exceeded" }, { status: 429 });

  const body = await req.json().catch(() => ({}));
  const { images, focusKeyphrase } = body as { images: ImageInfo[]; focusKeyphrase?: string };

  if (!Array.isArray(images) || images.length === 0) {
    return Response.json({ error: "images[] is required" }, { status: 400 });
  }

  const altAudit = analyzeAltText(images, focusKeyphrase);
  const formatAudit = analyzeImageFormats(images);
  const lazyAudit = auditLazyLoading(images);

  return Response.json({ altAudit, formatAudit, lazyAudit });
}
