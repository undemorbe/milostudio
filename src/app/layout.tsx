import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { WorldLayer } from "@/components/3d/WorldLayer";
import { StatusBar } from "@/components/navigation/StatusBar";
import { siteConfig } from "@/data/site-config";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-mono-jb",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: { default: siteConfig.seo.title, template: "%s · Milo Visual Lab" },
  description: siteConfig.seo.description,
  applicationName: siteConfig.shortName,
  openGraph: {
    type: "website",
    siteName: siteConfig.shortName,
    title: siteConfig.seo.title,
    description: siteConfig.seo.description,
  },
  twitter: { card: "summary_large_image", title: siteConfig.seo.title, description: siteConfig.seo.description },
  alternates: { canonical: "/" },
  // scripts/build-pages.sh sets this: the GitHub Pages copy must not compete with the real site.
  ...(process.env.SITE_NOINDEX === "1" && { robots: { index: false } }),
};

export const viewport: Viewport = {
  themeColor: "#1b2230",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${archivo.variable} ${mono.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-14 focus:z-50 focus:rounded focus:bg-milo focus:px-3 focus:py-2 focus:text-white">
          Skip to content
        </a>
        <WorldLayer />
        <StatusBar />
        {children}
      </body>
    </html>
  );
}
