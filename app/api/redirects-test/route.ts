import { NextRequest } from "next/server";
import { createRedirectEngine, toNextRedirects } from "@power-seo/redirects";
import type { RedirectRule } from "@power-seo/redirects";
import { checkRateLimit } from "@/lib/rate-limiter";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const { allowed } = checkRateLimit(`redirects:${ip}`, 30, 30 / 60_000);
  if (!allowed) return Response.json({ error: "Rate limit exceeded" }, { status: 429 });

  const body = await req.json().catch(() => ({}));
  const { rules, testUrls } = body as { rules: RedirectRule[]; testUrls?: string[] };

  if (!Array.isArray(rules)) {
    return Response.json({ error: "rules[] is required" }, { status: 400 });
  }

  const engine = createRedirectEngine(rules);
  const nextRedirects = toNextRedirects(rules);

  const testResults = (testUrls ?? []).map((url) => {
    const match = engine.match(url);
    return { url, matched: !!match, destination: match?.resolvedDestination, statusCode: match?.statusCode };
  });

  return Response.json({ nextRedirects, testResults, totalRules: rules.length });
}
