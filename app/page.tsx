import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import BlogSection from "@/components/blog/BlogSection";
import Hero from "@/components/Hero";
import { Faq, PartnerStrip } from "@/components/Sections";
import Process from "@/components/Process";
import Statement from "@/components/Statement";
import Journey from "@/components/Journey";
import Work from "@/components/Work";
import Locations from "@/components/Locations";
import Bento from "@/components/Bento";
import SectionCta from "@/components/SectionCta";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import EnquiryPopup from "@/components/EnquiryPopup";
import { FAQS, LOCATIONS, SERVICES, SITE } from "@/lib/site";

// pages are rebuilt at most every five minutes, and at once when a post is saved
export const revalidate = 300;

export const metadata: Metadata = {
  alternates: { canonical: "/", types: { "application/rss+xml": "/blog/rss.xml" } },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE.url}/#organization`,
      name: SITE.name,
      url: SITE.url,
      logo: `${SITE.url}/brand/pryon-logo.png`,
      slogan: SITE.tagline,
      description: SITE.description,
      email: SITE.email,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      publisher: { "@id": `${SITE.url}/#organization` },
      inLanguage: "en-IN",
    },
    {
      "@type": "WebPage",
      "@id": `${SITE.url}/#webpage`,
      url: SITE.url,
      name: "Pryon Technologies | Website, Shopify, SEO & Custom Software Development",
      description: SITE.description,
      isPartOf: { "@id": `${SITE.url}/#website` },
      about: { "@id": `${SITE.url}/#organization` },
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE.url}/#service`,
      name: SITE.name,
      url: SITE.url,
      provider: { "@id": `${SITE.url}/#organization` },
      areaServed: LOCATIONS.map((l) => ({ "@type": l.type, name: l.name })),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Technology services",
        itemListElement: SERVICES.map((s) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: s.title, description: s.desc },
        })),
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE.url}/#faq`,
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <main>
        <Hero />
        <PartnerStrip />
        <SectionCta />
        <Statement />
        <SectionCta tone="navy" />
        <Journey />
        <SectionCta />
        <Work />
        <SectionCta tone="navy" />
        <Locations />
        <SectionCta tone="mist" />
        <Bento />
        <SectionCta />
        <Process />
        <SectionCta />
        <BlogSection />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <EnquiryPopup />
    </>
  );
}
