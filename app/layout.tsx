import type { Metadata } from "next";
import { Schibsted_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import "lenis/dist/lenis.css";
import SmoothScroll from "@/components/SmoothScroll";

const display = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const SITE_URL = "https://thevigor.co";
const SITE_TITLE = "VIGOR — Engineered, not pitched.";
const SITE_DESCRIPTION =
  "Operator-built deeptech across manufacturing, healthcare, government, smart city, retail, and immersive. AI agents, IIoT, ESG, mobile, firmware, RPA, cloud — engineered, not pitched.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s · VIGOR Digital",
  },
  description: SITE_DESCRIPTION,
  applicationName: "VIGOR Digital",
  keywords: [
    "deeptech Malaysia",
    "industrial IoT Penang",
    "Xentr.AI",
    "CBAM compliance Malaysia",
    "AI agents manufacturing",
    "engineering services Penang",
    "operator-grade software",
    "factory floor IIoT",
  ],
  authors: [{ name: "Vigor Digital Solution Sdn. Bhd." }],
  creator: "Vigor Digital",
  publisher: "Vigor Digital Solution Sdn. Bhd.",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    type: "website",
    locale: "en_MY",
    url: SITE_URL,
    siteName: "VIGOR Digital",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    // og:image is provided by app/opengraph-image.tsx (a real PNG card).
    // SVG og images don't render in most social cards; the generated PNG does.
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  // No global canonical: a root-level canonical forces every page to
  // canonicalize to the homepage. Each route self-canonicalizes by its URL.
  icons: {
    icon: "/assets/vigor-logomark.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`}>
      <body data-accent="violet" data-hero-mood="cosmic" data-corner="rounded" data-motion="on">
        <SmoothScroll />
        <a href="#main" className="skip-link">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
