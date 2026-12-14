import type { Metadata, Viewport } from "next";
import { Sora } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";
import { MotionProvider } from "@/components/motion";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const title = "Pryon Technologies | Website, Shopify, SEO & Custom Software Development";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: title, template: "%s | Pryon Technologies" },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "website development company",
    "Shopify development",
    "SEO and AEO services",
    "custom software development",
    "AI automation",
    "web app development",
    "SaaS development",
    "Pryon Technologies",
  ],
  authors: [{ name: SITE.name }],
  creator: SITE.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE.name,
    title,
    description: SITE.description,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: SITE.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport: Viewport = {
  themeColor: "#0b1f3a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sora.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-white text-navy">
        <MotionProvider>
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
