import "server-only";
import { revalidatePath } from "next/cache";
import { plainText, slugify, type Faq, type Post } from "@/lib/blog";
import { savePost, slugTaken } from "./posts";
import { sanitizePost } from "./sanitize";

/* The one way a post is checked and saved, whether it comes from the admin form or from Claude. */

export type PostFields = {
  title: string;
  /** empty means: make one from the title */
  slug: string;
  excerpt: string;
  answer: string;
  takeaways: string[];
  faqs: Faq[];
  content: string;
  coverImage: string;
  coverAlt: string;
  tags: string[];
  author: string;
  seoTitle: string;
  seoDescription: string;
  noindex: boolean;
  status: Post["status"];
  publishedAt: Date | null;
};

/** Rebuilds every public page that lists or shows posts. */
export function refreshSite() {
  revalidatePath("/");
  revalidatePath("/blog", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/blog/rss.xml");
  revalidatePath("/llms.txt");
}

// the database rounds fractions of a second, which could put "now" slightly in the future
const wholeSecond = (date: Date | null) => date && new Date(Math.floor(date.getTime() / 1000) * 1000);

export async function writePost(id: number | null, fields: PostFields): Promise<{ id: number; slug: string } | { error: string }> {
  // control characters would make the RSS feed invalid XML
  const cut = (value: string, max: number) => value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
  const line = (value: string, max: number) => cut(value, max).replace(/\s+/g, " ");

  const title = line(fields.title, 200);
  if (!title) return { error: "Give the post a title." };
  const slug = slugify(cut(fields.slug, 120) || title);
  if (!slug) return { error: "The web address needs some letters or numbers." };
  if (["page", "tag", "rss-xml"].includes(slug)) return { error: `“${slug}” is used by the blog itself. Choose another web address.` };
  if (await slugTaken(slug, id ?? 0)) return { error: "Another post already uses that web address." };

  const content = sanitizePost(fields.content);
  if (fields.status === "published" && !plainText(content)) return { error: "Write the post before publishing it." };

  const coverImage = line(fields.coverImage, 255);
  if (coverImage && !/^\/media\/[a-z0-9-]+\.webp$/.test(coverImage)) return { error: "Upload the cover image again." };

  const saved = await savePost(id, {
    slug,
    title,
    excerpt: line(fields.excerpt, 400),
    answer: line(fields.answer, 600),
    takeaways: fields.takeaways
      .map((l) => line(l, 300).replace(/^[-•*]\s*/, ""))
      .filter(Boolean)
      .slice(0, 8),
    faqs: fields.faqs
      .map((f) => ({ q: cut(String(f.q), 250), a: cut(String(f.a), 1500) }))
      .filter((f) => f.q && f.a)
      .slice(0, 12),
    content,
    coverImage,
    coverAlt: line(fields.coverAlt, 200),
    tags: [...new Set(fields.tags.map(slugify).filter(Boolean))].slice(0, 6),
    author: line(fields.author, 120),
    seoTitle: line(fields.seoTitle, 200),
    seoDescription: line(fields.seoDescription, 320),
    noindex: fields.noindex,
    status: fields.status,
    publishedAt: wholeSecond(fields.status === "published" ? (fields.publishedAt ?? new Date()) : fields.publishedAt),
  });

  refreshSite();
  return { id: saved, slug };
}
