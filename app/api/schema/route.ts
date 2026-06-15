import { NextRequest } from "next/server";
import {
  article, faqPage, breadcrumbList, localBusiness, organization,
  person, product, webSite, schemaGraph, toJsonLdString, validateSchema,
} from "@power-seo/schema";
import { checkRateLimit } from "@/lib/rate-limiter";

const builders: Record<string, (props: Record<string, unknown>) => unknown> = {
  article: (p) => article(p as Parameters<typeof article>[0]),
  faqPage: (p) => faqPage(p.questions as Parameters<typeof faqPage>[0]),
  breadcrumbList: (p) => breadcrumbList(p.items as Parameters<typeof breadcrumbList>[0]),
  localBusiness: (p) => localBusiness(p as Parameters<typeof localBusiness>[0]),
  organization: (p) => organization(p as Parameters<typeof organization>[0]),
  person: (p) => person(p as Parameters<typeof person>[0]),
  product: (p) => product(p as Parameters<typeof product>[0]),
  webSite: (p) => webSite(p as Parameters<typeof webSite>[0]),
};

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const { allowed } = checkRateLimit(`schema:${ip}`, 20, 20 / 60_000);
  if (!allowed) return Response.json({ error: "Rate limit exceeded" }, { status: 429 });

  const body = await req.json().catch(() => ({}));
  const { type, props, schemas: multiSchemas } = body as {
    type?: string;
    props?: Record<string, unknown>;
    schemas?: Array<{ type: string; props: Record<string, unknown> }>;
  };

  if (multiSchemas && Array.isArray(multiSchemas)) {
    const built = multiSchemas.map(({ type: t, props: p }) => {
      const fn = builders[t];
      return fn ? fn(p) : null;
    }).filter(Boolean);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const graph = schemaGraph(built as any[]);
    const jsonLd = toJsonLdString(graph, true);
    const validation = validateSchema(built as Parameters<typeof validateSchema>[0]);
    return Response.json({ jsonLd, validation });
  }

  if (!type || !props) {
    return Response.json({ error: "type and props are required" }, { status: 400 });
  }

  const builder = builders[type];
  if (!builder) {
    return Response.json({ error: `Unknown schema type: ${type}. Supported: ${Object.keys(builders).join(", ")}` }, { status: 400 });
  }

  const schema = builder(props);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const jsonLd = toJsonLdString(schema as any, true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const validation = validateSchema(schema as any);
  return Response.json({ jsonLd, validation });
}
