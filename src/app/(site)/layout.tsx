import type { Metadata, Viewport } from "next";
import { profile, seo } from "@/content/site";
import { bootScript } from "./bootScript";
import { archivo } from "./fonts";
import "./site.css";

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title: seo.title,
  description: seo.description,
  alternates: { canonical: "/" },
  authors: [{ name: profile.name, url: profile.url }],
  openGraph: {
    type: "website",
    url: "/",
    siteName: profile.name,
    title: seo.title,
    description: seo.description,
    locale: "en_CA",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e9ebe6" },
    { media: "(prefers-color-scheme: dark)", color: "#14181d" },
  ],
};

export default function SiteRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The boot script edits <html> before React hydrates.
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
