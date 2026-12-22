import type { Metadata, Viewport } from "next";
import { DuotoneDefs } from "@/components/art/DuotoneDefs";
import { Colophon } from "@/components/chrome/Colophon";
import { Masthead } from "@/components/chrome/Masthead";
import { siteConfig } from "@/data/site-config";
import { studioJsonLd } from "@/lib/seo";
import { caption, display, text } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: { default: `${siteConfig.shortName} — Websites and apps, redesigned or from scratch`, template: "%s · Milo Visual Lab" },
  description: siteConfig.seo.description,
  applicationName: siteConfig.shortName,
  openGraph: { type: "website", siteName: siteConfig.shortName, title: siteConfig.seo.title, description: siteConfig.seo.description },
  twitter: { card: "summary_large_image", title: siteConfig.seo.title, description: siteConfig.seo.description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#eee7d7",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${caption.variable}`}>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: studioJsonLd() }} />
        <DuotoneDefs />
        <Masthead />
        {children}
        <Colophon />
      </body>
    </html>
  );
}
