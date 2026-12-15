import type { Metadata } from "next";
import { SITE } from "@/lib/site";

/** Metadata shared by the blog's listing pages. */
export function listMetadata(title: string, description: string, path: string, index: boolean): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path, types: { "application/rss+xml": "/blog/rss.xml" } },
    openGraph: { type: "website", url: path, title: `${title} | ${SITE.name}`, description, siteName: SITE.name, images: ["/opengraph-image"] },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}
