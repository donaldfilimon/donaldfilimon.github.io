import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Manrope, Sora } from "next/font/google";

import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { site } from "@/content/site";
import { buildStructuredData } from "@/lib/structured-data";

import "./globals.css";

const sans = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

const display = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: "swap",
});

const socialTitle = `${site.name} — ${site.title}`;
const socialDescription = site.description;
const socialImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Donald Filimon, independent AI systems engineer — local-first runtimes, provenance-aware memory, and native interfaces.",
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: socialTitle,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.fullName, url: site.url }],
  creator: site.name,
  publisher: site.name,
  keywords: [
    "Donald Filimon",
    "AI systems engineer",
    "Rust",
    "Swift",
    "TypeScript",
    "WebGPU",
    "WebAssembly",
    "LLVM",
    "MLIR",
    "local-first AI",
    "provenance-aware memory",
    "agent orchestration",
    "on-device inference",
    "native macOS",
  ],
  alternates: { canonical: site.url },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "profile",
    siteName: site.name,
    title: socialTitle,
    description: socialDescription,
    url: site.url,
    locale: "en_US",
    firstName: "Donald",
    lastName: "Filimon",
    username: "underswitch",
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    site: "@underswitch",
    creator: "@underswitch",
    title: socialTitle,
    description: socialDescription,
    images: [socialImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "technology",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050505",
  colorScheme: "dark",
};

const structuredData = buildStructuredData();

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${sans.variable} ${mono.variable} ${display.variable} h-full antialiased`}
    >
      <body className="site-body">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <a href="#main" className="skip-link">Skip to content</a>
        <SiteHeader />
        <main id="main" className="site-main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
