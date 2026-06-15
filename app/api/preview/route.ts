import { NextRequest } from "next/server";
import { generateSerpPreview, generateOgPreview, generateTwitterPreview } from "@power-seo/preview";
import { checkRateLimit } from "@/lib/rate-limiter";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const { allowed } = checkRateLimit(`preview:${ip}`, 30, 30 / 60_000);
  if (!allowed) return Response.json({ error: "Rate limit exceeded" }, { status: 429 });

  const body = await req.json().catch(() => ({}));
  const {
    title = "",
    description = "",
    url = "https://example.com",
    image,
    siteName,
  } = body;

  const serp = generateSerpPreview({ title, description, url });
  const og = generateOgPreview({ title, description, url, image, siteName });
  const twitter = generateTwitterPreview({
    cardType: "summary_large_image",
    title,
    description,
    image,
  });

  return Response.json({ serp, og, twitter });
}
