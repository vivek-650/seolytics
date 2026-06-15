import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Seolytics – Free SEO Platform", template: "%s | Seolytics" },
  description:
    "Free, no-login SEO platform: audit any URL, analyse content, generate sitemaps, manage redirects, preview meta tags, and get AI-powered recommendations.",
  keywords: ["SEO", "site audit", "sitemap generator", "meta tags", "content analysis"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Set dark/light class before first paint to avoid flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme:dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})()`,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
