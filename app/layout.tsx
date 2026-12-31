import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import "katex/dist/katex.min.css";
import "mathlive/fonts.css";
import "mathlive/static.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ConsentManager from "@/components/ConsentManager";
import { company } from "@/lib/data";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://astolixgen.com"),
  title: {
    default: "AstolixGen — AI, Automation & Digital Solutions",
    template: "%s | AstolixGen",
  },
  description:
    "AstolixGen builds intelligent digital systems that connect AI, automation, software and the physical world. AI solutions, automation & agents, software, data, IoT, creative studio and training.",
  keywords: [
    "AI solutions",
    "AI automation",
    "AI agents",
    "software development",
    "data analytics",
    "IoT solutions",
    "Next.js development",
    "AstolixGen",
  ],
  openGraph: {
    type: "website",
    siteName: "AstolixGen",
    title: "AstolixGen — AI, Automation & Digital Solutions",
    description:
      "We build intelligent digital systems that connect AI, automation, software and the physical world.",
    url: "https://astolixgen.com",
    // Default OG image: the site logo (public/logo-128.png). Per-page images
    // are set by pages that have an obvious image (blog articles, books,
    // marine-pollution). Do not invent a branded card — no larger logo exists.
    images: [{ url: "/logo-128.png", width: 128, height: 128, alt: "AstolixGen logo" }],
  },
  twitter: {
    card: "summary",
    title: "AstolixGen — AI, Automation & Digital Solutions",
    description:
      "We build intelligent digital systems that connect AI, automation, software and the physical world.",
    images: ["/logo-128.png"],
  },
};

// Structured data: Organization + WebSite only. Facts only — name, URL and
// the three social profiles the site already publishes (lib/data.ts).
// No Person schema: individual authorship is an owner decision, still open.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "AstolixGen",
      url: "https://astolixgen.com",
      sameAs: [company.socials.linkedin, company.socials.github, company.socials.youtube],
    },
    {
      "@type": "WebSite",
      name: "AstolixGen",
      url: "https://astolixgen.com",
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-screen bg-ink text-slate-200 antialiased">
        {/* No-JavaScript fallback for the scroll-reveal animation (T-10):
            .reveal starts at opacity 0 in globals.css and is only revealed by
            client-side JS. With JS disabled, this forces it visible. With JS
            enabled the <noscript> block is ignored, so the animation is
            unchanged. */}
        <noscript>
          <style>{`.reveal{opacity:1 !important;transform:none !important}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Navbar />
        <main>{children}</main>
        <Footer />
        <ConsentManager />
      </body>
    </html>
  );
}
