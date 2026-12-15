import type { MetadataRoute } from "next";
import { allPublished } from "@/lib/server/posts";
import { SITE } from "@/lib/site";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = (await allPublished()).filter((p) => !p.noindex);
  const latest = posts.reduce<Date | undefined>((max, p) => (!max || p.updatedAt > max ? p.updatedAt : max), undefined);
  const tags = [...new Set(posts.flatMap((p) => p.tags))];

  return [
    { url: SITE.url, changeFrequency: "monthly", priority: 1 },
    ...(posts.length ? [{ url: `${SITE.url}/blog`, lastModified: latest, changeFrequency: "weekly" as const, priority: 0.8 }] : []),
    ...posts.map((p) => ({
      url: `${SITE.url}/blog/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      images: p.coverImage ? [`${SITE.url}${p.coverImage}`] : undefined,
    })),
    ...tags.map((tag) => ({ url: `${SITE.url}/blog/tag/${tag}`, changeFrequency: "weekly" as const, priority: 0.4 })),
  ];
}
