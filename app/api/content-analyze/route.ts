import { NextRequest } from "next/server";
import { analyzeContent } from "@power-seo/content-analysis";
import { analyzeReadability } from "@power-seo/readability";
import { checkRateLimit } from "@/lib/rate-limiter";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const { allowed } = checkRateLimit(`content:${ip}`, 20, 20 / 60_000);
  if (!allowed) return Response.json({ error: "Rate limit exceeded" }, { status: 429 });

  const body = await req.json().catch(() => ({}));
  const {
    title = "",
    metaDescription = "",
    content = "",
    focusKeyphrase = "",
    canonicalUrl = "",
  } = body as {
    title?: string;
    metaDescription?: string;
    content?: string;
    focusKeyphrase?: string;
    canonicalUrl?: string;
  };

  const contentResult = analyzeContent({ title, metaDescription, content, focusKeyphrase, canonicalUrl });
  const readabilityResult = analyzeReadability({ content });

  return Response.json({ content: contentResult, readability: readabilityResult });
}
