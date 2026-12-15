"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { deletePost, getPost } from "@/lib/server/posts";
import { refreshSite, writePost } from "@/lib/server/post-input";
import type { Faq } from "@/lib/blog";
import type { FormState } from "./auth";

export async function savePostAction(id: number | null, _state: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const text = (name: string) => String(form.get(name) ?? "").trim();

  const before = id ? await getPost(id) : null;
  const intent = String(form.get("intent"));
  const status = intent === "publish" ? "published" : intent === "unpublish" ? "draft" : (before?.status ?? "draft");

  let faqs: Faq[] = [];
  try {
    faqs = JSON.parse(text("faqs") || "[]") as Faq[];
    if (!Array.isArray(faqs)) throw new Error("not a list");
  } catch {
    return { error: "The FAQ list could not be read." };
  }

  const chosen = text("publishedAt");
  const picked = chosen ? new Date(chosen) : null;

  const saved = await writePost(id, {
    title: text("title"),
    slug: text("slug"),
    excerpt: text("excerpt"),
    answer: text("answer"),
    takeaways: text("takeaways").split("\n"),
    faqs,
    content: String(form.get("content") ?? ""),
    coverImage: text("coverImage"),
    coverAlt: text("coverAlt"),
    tags: text("tags").split(","),
    author: text("author") || admin.name,
    seoTitle: text("seoTitle"),
    seoDescription: text("seoDescription"),
    noindex: form.get("noindex") === "on",
    status,
    publishedAt: picked && !Number.isNaN(picked.valueOf()) ? picked : (before?.publishedAt ?? null),
  });
  if ("error" in saved) return saved;

  redirect(`/admin/posts/${saved.id}?saved=1`);
}

export async function removePost(id: number) {
  await requireAdmin();
  await deletePost(id);
  refreshSite();
  redirect("/admin/posts");
}
