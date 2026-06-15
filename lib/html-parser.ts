import type { PageAuditInput } from "@power-seo/audit";

// Lightweight regex-based HTML parser — avoids needing jsdom in the edge runtime.
function extractText(html: string, tag: string, attr?: string): string {
  const re = attr
    ? new RegExp(`<${tag}[^>]*${attr}=["']([^"']*)["'][^>]*>`, "i")
    : new RegExp(`<${tag}[^>]*>([^<]*)`, "i");
  return (html.match(re)?.[1] ?? "").trim();
}

function extractMeta(html: string, name: string): string {
  const re = new RegExp(
    `<meta[^>]*(?:name|property)=["']${name}["'][^>]*content=["']([^"']*)["']|<meta[^>]*content=["']([^"']*)["'][^>]*(?:name|property)=["']${name}["']`,
    "i"
  );
  const m = html.match(re);
  return (m?.[1] ?? m?.[2] ?? "").trim();
}

function extractAll(html: string, pattern: RegExp, group = 1): string[] {
  const results: string[] = [];
  let m: RegExpExecArray | null;
  const re = new RegExp(pattern.source, "gi");
  while ((m = re.exec(html)) !== null) {
    if (m[group]) results.push(m[group].trim());
  }
  return results;
}

export async function fetchAndParsePage(rawUrl: string): Promise<PageAuditInput> {
  const url = rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`;

  const res = await fetch(url, {
    headers: { "User-Agent": "Seolytics-Bot/1.0" },
    signal: AbortSignal.timeout(15_000),
  });

  const html = await res.text();
  const title = extractText(html, "title");
  const metaDescription = extractMeta(html, "description");
  const canonical = extractText(html, 'link rel="canonical"', "href") ||
    (html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i)?.[1] ?? "");
  const robots = extractMeta(html, "robots");

  const headings = extractAll(html, /<h[1-6][^>]*>([^<]+)/);

  // Extract body text content (strip tags)
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const bodyHtml = bodyMatch?.[1] ?? html;
  const content = bodyHtml.replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const wordCount = content.split(/\s+/).filter(Boolean).length;

  const images = extractAll(html, /<img([^>]*)>/gi, 0)
    .map((tag) => {
      const src = tag.match(/src=["']([^"']+)["']/i)?.[1] ?? "";
      const alt = tag.match(/alt=["']([^"']*)["']/i)?.[1];
      return { src, alt };
    })
    .filter((img) => img.src);

  const internalLinks = extractAll(html, /href=["']([^"'#?]+)["']/gi)
    .filter((href) => {
      try {
        const u = new URL(href, url);
        return u.hostname === new URL(url).hostname;
      } catch { return false; }
    });

  const externalLinks = extractAll(html, /href=["']([^"'#?]+)["']/gi)
    .filter((href) => {
      try {
        const u = new URL(href, url);
        return u.hostname !== new URL(url).hostname && u.protocol.startsWith("http");
      } catch { return false; }
    });

  const schemas = extractAll(html, /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  const parsedSchemas = schemas.flatMap((s) => {
    try {
      const parsed = JSON.parse(s);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch { return []; }
  });

  const og = {
    title: extractMeta(html, "og:title"),
    description: extractMeta(html, "og:description"),
    image: extractMeta(html, "og:image"),
  };

  return {
    url,
    title,
    metaDescription,
    content,
    canonical: canonical || url,
    robots,
    openGraph: og,
    schema: parsedSchemas,
    images,
    internalLinks,
    externalLinks,
    headings,
    statusCode: res.status,
    wordCount,
  };
}
