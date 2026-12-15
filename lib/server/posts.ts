import "server-only";
import { hasDatabase, parseJson, rows, run } from "./db";
import type { Faq, Post } from "@/lib/blog";

type Row = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  answer: string;
  takeaways: unknown;
  faqs: unknown;
  content: string;
  cover_image: string;
  cover_alt: string;
  tags: unknown;
  author: string;
  seo_title: string;
  seo_description: string;
  noindex: number;
  status: "draft" | "published";
  published_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

const read = (r: Row): Post => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  excerpt: r.excerpt,
  answer: r.answer,
  takeaways: parseJson<string[]>(r.takeaways, []),
  faqs: parseJson<Faq[]>(r.faqs, []),
  content: r.content,
  coverImage: r.cover_image,
  coverAlt: r.cover_alt,
  tags: parseJson<string[]>(r.tags, []),
  author: r.author,
  seoTitle: r.seo_title,
  seoDescription: r.seo_description,
  noindex: Boolean(r.noindex),
  status: r.status,
  publishedAt: r.published_at,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

/* ── Public reads ── */

/** Published, and its publish time has arrived (posts can be scheduled). */
const LIVE = "status = 'published' AND published_at <= UTC_TIMESTAMP()";

/**
 * Public pages must build without a database. While the site is running in production a
 * database error is re-thrown, so the last good cached page keeps being served.
 */
async function publicRead<T>(read: () => Promise<T>, empty: T): Promise<T> {
  if (!hasDatabase()) return empty;
  try {
    return await read();
  } catch (error) {
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.warn("[blog] database unavailable:", error instanceof Error ? error.message : error);
    return empty;
  }
}

export const PAGE_SIZE = 9;

export function publishedPosts({ page = 1, size = PAGE_SIZE, tag }: { page?: number; size?: number; tag?: string } = {}) {
  return publicRead(
    async () => {
      // tags are stored as a JSON list of slugs
      const where = tag ? `${LIVE} AND JSON_SEARCH(tags, 'one', ?) IS NOT NULL` : LIVE;
      const values = tag ? [tag.replace(/[\\%_]/g, "\\$&")] : [];
      const [count] = await rows<{ n: number }>(`SELECT COUNT(*) AS n FROM posts WHERE ${where}`, values);
      const items = await rows<Row>(`SELECT * FROM posts WHERE ${where} ORDER BY published_at DESC, id DESC LIMIT ? OFFSET ?`, [
        ...values,
        size,
        (page - 1) * size,
      ]);
      return { items: items.map(read), total: Number(count.n), pages: Math.max(1, Math.ceil(Number(count.n) / size)) };
    },
    { items: [] as Post[], total: 0, pages: 1 },
  );
}

/** Every live, indexable post: for the sitemap, feed and llms.txt. */
export function allPublished() {
  return publicRead(async () => (await rows<Row>(`SELECT * FROM posts WHERE ${LIVE} ORDER BY published_at DESC`)).map(read), [] as Post[]);
}

export function publishedPost(slug: string) {
  return publicRead<Post | null>(async () => {
    const [row] = await rows<Row>(`SELECT * FROM posts WHERE slug = ? AND ${LIVE}`, [slug]);
    return row ? read(row) : null;
  }, null);
}

/** Where an old address now lives, if the post was renamed. */
export function redirectFor(oldSlug: string) {
  return publicRead<string | null>(async () => {
    const [row] = await rows<{ slug: string }>(
      `SELECT p.slug FROM slug_redirects r JOIN posts p ON p.id = r.post_id WHERE r.old_slug = ? AND ${LIVE}`,
      [oldSlug],
    );
    return row?.slug ?? null;
  }, null);
}

export async function relatedPosts(post: Post, size = 3): Promise<Post[]> {
  const { items } = await publishedPosts({ size: 24 });
  const shared = (p: Post) => p.tags.filter((t) => post.tags.includes(t)).length;
  return items
    .filter((p) => p.id !== post.id)
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, size);
}

/* ── Admin ── */

export async function adminPosts() {
  return (await rows<Row>("SELECT * FROM posts ORDER BY updated_at DESC")).map(read);
}

export async function getPost(id: number): Promise<Post | null> {
  const [row] = await rows<Row>("SELECT * FROM posts WHERE id = ?", [id]);
  return row ? read(row) : null;
}

export async function slugTaken(slug: string, exceptId: number) {
  const [row] = await rows("SELECT id FROM posts WHERE slug = ? AND id <> ?", [slug, exceptId]);
  return Boolean(row);
}

export type PostInput = Omit<Post, "id" | "createdAt" | "updatedAt">;

export async function savePost(id: number | null, p: PostInput): Promise<number> {
  const values = [
    p.slug,
    p.title,
    p.excerpt,
    p.answer,
    JSON.stringify(p.takeaways),
    JSON.stringify(p.faqs),
    p.content,
    p.coverImage,
    p.coverAlt,
    JSON.stringify(p.tags),
    p.author,
    p.seoTitle,
    p.seoDescription,
    p.noindex ? 1 : 0,
    p.status,
    p.publishedAt,
  ];
  const columns =
    "slug, title, excerpt, answer, takeaways, faqs, content, cover_image, cover_alt, tags, author, seo_title, seo_description, noindex, status, published_at";

  if (!id) {
    const result = await run(`INSERT INTO posts (${columns}) VALUES (${values.map(() => "?").join(", ")})`, values);
    await run("DELETE FROM slug_redirects WHERE old_slug = ?", [p.slug]);
    return result.insertId;
  }

  const before = await getPost(id);
  await run(
    `UPDATE posts SET ${columns
      .split(", ")
      .map((c) => `${c} = ?`)
      .join(", ")}, updated_at = UTC_TIMESTAMP() WHERE id = ?`,
    [...values, id],
  );
  await run("DELETE FROM slug_redirects WHERE old_slug = ?", [p.slug]);
  // search engines already know a published address: keep it working
  if (before && before.slug !== p.slug && before.status === "published") {
    await run("INSERT INTO slug_redirects (old_slug, post_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE post_id = VALUES(post_id)", [
      before.slug,
      id,
    ]);
  }
  return id;
}

export async function deletePost(id: number) {
  await run("DELETE FROM posts WHERE id = ?", [id]);
}

export async function postStats() {
  const [row] = await rows<{ published: number; drafts: number }>(
    "SELECT COALESCE(SUM(status = 'published'), 0) AS published, COALESCE(SUM(status = 'draft'), 0) AS drafts FROM posts",
  );
  return { published: Number(row.published), drafts: Number(row.drafts) };
}
