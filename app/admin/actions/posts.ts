"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { deletePost, getPost, savePost, slugTaken } from "@/lib/server/posts";
import { sanitizePost } from "@/lib/server/sanitize";
import { plainText, slugify, type Faq } from "@/lib/blog";
import type { FormState } from "./auth";

/** Rebuilds every public page that lists or shows posts. */
function refreshSite() {
  revalidatePath("/");
  revalidatePath("/blog", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/blog/rss.xml");
  revalidatePath("/llms.txt");
}

export async function savePostAction(id: number | null, _state: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const text = (name: string, max: number) => String(form.get(name) ?? "").trim().slice(0, max);
  const line = (name: string, max: number) => text(name, max).replace(/\s+/g, " ");

  const title = line("title", 200);
  if (!title) return { error: "Give the post a title." };
  const slug = slugify(text("slug", 120) || title);
  if (!slug) return { error: "The web address needs some letters or numbers." };
  if (["page", "tag", "rss-xml"].includes(slug)) return { error: `“${slug}” is used by the blog itself. Choose another web address.` };
  if (await slugTaken(slug, id ?? 0)) return { error: "Another post already uses that web address." };

  const content = sanitizePost(String(form.get("content") ?? ""));
  const before = id ? await getPost(id) : null;
  const intent = String(form.get("intent"));
  const status = intent === "publish" ? "published" : intent === "unpublish" ? "draft" : (before?.status ?? "draft");

  if (status === "published" && !plainText(content)) return { error: "Write the post before publishing it." };

  let faqs: Faq[] = [];
  try {
    faqs = (JSON.parse(String(form.get("faqs") || "[]")) as Faq[])
      .map((f) => ({ q: String(f.q).trim().slice(0, 250), a: String(f.a).trim().slice(0, 1500) }))
      .filter((f) => f.q && f.a)
      .slice(0, 12);
  } catch {
    return { error: "The FAQ list could not be read." };
  }

  const coverImage = line("coverImage", 255);
  if (coverImage && !/^\/media\/[a-z0-9-]+\.webp$/.test(coverImage)) return { error: "Upload the cover image again." };

  const chosen = text("publishedAt", 40);
  const picked = chosen ? new Date(chosen) : null;
  const date = picked && !Number.isNaN(picked.valueOf()) ? picked : (before?.publishedAt ?? null);

  const saved = await savePost(id, {
    slug,
    title,
    excerpt: line("excerpt", 400),
    answer: line("answer", 600),
    takeaways: text("takeaways", 2000)
      .split("\n")
      .map((l) => l.trim().replace(/^[-•*]\s*/, ""))
      .filter(Boolean)
      .slice(0, 8),
    faqs,
    content,
    coverImage,
    coverAlt: line("coverAlt", 200),
    tags: [...new Set(text("tags", 300).split(",").map(slugify).filter(Boolean))].slice(0, 6),
    author: line("author", 120) || admin.name,
    seoTitle: line("seoTitle", 200),
    seoDescription: line("seoDescription", 320),
    noindex: form.get("noindex") === "on",
    status,
    publishedAt: status === "published" ? (date ?? new Date()) : date,
  });

  refreshSite();
  redirect(`/admin/posts/${saved}?saved=1`);
}

export async function removePost(id: number) {
  await requireAdmin();
  await deletePost(id);
  refreshSite();
  redirect("/admin/posts");
}
