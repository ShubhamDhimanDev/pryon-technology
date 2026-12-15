/* Blog types and small helpers used by both the site and the admin editor. */

export type Faq = { q: string; a: string };

export type Post = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  /** a direct answer in two or three sentences, shown first: what answer engines quote */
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
  status: "draft" | "published";
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");

export const plainText = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

export const wordCount = (html: string) => plainText(html).split(" ").filter(Boolean).length;
export const readingMinutes = (html: string) => Math.max(1, Math.round(wordCount(html) / 220));

export const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(date);

export type Heading = { id: string; text: string; level: 2 | 3 };

/** Gives every H2 and H3 an id, and lists them for the table of contents. */
export function withHeadingIds(html: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = [];
  const used = new Set<string>();
  const out = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_match, level: string, inner: string) => {
    const text = plainText(inner);
    const base = slugify(text) || "section";
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    headings.push({ id, text, level: Number(level) as 2 | 3 });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });
  return { html: out, headings };
}
