"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Check, CircleAlert, Plus, Trash2 } from "lucide-react";
import { savePostAction } from "@/app/admin/actions/posts";
import { plainText, slugify, wordCount, type Faq } from "@/lib/blog";
import { SITE } from "@/lib/site";
import Editor from "./Editor";
import { ActionForm } from "./forms";
import { button, Card, Field, ghost, input } from "./ui";
import { uploadImage } from "./upload";

export type PostDraft = {
  id: number | null;
  title: string;
  slug: string;
  excerpt: string;
  answer: string;
  takeaways: string;
  faqs: Faq[];
  content: string;
  coverImage: string;
  coverAlt: string;
  tags: string;
  author: string;
  seoTitle: string;
  seoDescription: string;
  noindex: boolean;
  status: "draft" | "published";
  publishedAt: string | null;
};

/** What helps a post rank in search and get quoted by answer engines. Advice only; nothing is blocked. */
function checks(p: PostDraft): [boolean, string][] {
  const title = p.seoTitle || p.title;
  const description = p.seoDescription || p.excerpt;
  const words = wordCount(p.content);
  const host = new URL(SITE.url).host;
  const links = [...p.content.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  return [
    [title.length >= 30 && title.length <= 60, `Search title is 30–60 characters (${title.length})`],
    [description.length >= 70 && description.length <= 160, `Meta description is 70–160 characters (${description.length})`],
    [p.answer.length >= 40 && p.answer.length <= 320, `Short answer of 40–320 characters (${p.answer.length})`],
    [/<h2/.test(p.content), "Has at least one heading"],
    [words >= 300, `At least 300 words (${words})`],
    [links.some((l) => l.startsWith("/") || l.includes(host)), "Links to another page on this site"],
    [p.faqs.filter((f) => f.q && f.a).length >= 2, "Two or more questions and answers"],
    [Boolean(p.coverImage) && p.coverAlt.trim().length > 0, "Cover image with a description"],
    [plainText(p.tags).length > 0, "At least one tag"],
  ];
}

export default function PostForm({ post }: { post: PostDraft }) {
  const [p, setPost] = useState(post);
  const [slugEdited, setSlugEdited] = useState(Boolean(post.slug));
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const when = useRef<HTMLInputElement>(null);
  const whenIso = useRef<HTMLInputElement>(null);

  const set = <K extends keyof PostDraft>(key: K, value: PostDraft[K]) => setPost((cur) => ({ ...cur, [key]: value }));
  const bind = (key: "title" | "slug" | "excerpt" | "answer" | "takeaways" | "coverAlt" | "tags" | "author" | "seoTitle" | "seoDescription") => ({
    id: key,
    name: key,
    value: p[key],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(key, e.target.value),
  });

  // the date box works in the writer's own time zone; the server receives an exact instant
  useEffect(() => {
    if (!post.publishedAt || !when.current || !whenIso.current) return;
    const date = new Date(post.publishedAt);
    when.current.value = new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
    whenIso.current.value = post.publishedAt;
  }, [post.publishedAt]);

  async function chooseCover(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      set("coverImage", (await uploadImage(file, true)).url);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "The upload failed.");
    } finally {
      setUploading(false);
    }
  }

  const setFaq = (i: number, key: keyof Faq, value: string) =>
    set("faqs", p.faqs.map((f, n) => (n === i ? { ...f, [key]: value } : f)));

  const slug = slugEdited ? p.slug : slugify(p.title);
  const results = checks({ ...p, slug });
  const published = p.status === "published";

  return (
    <ActionForm action={savePostAction.bind(null, p.id)} className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      {(pending) => (
        <>
          <div className="min-w-0 space-y-4">
            <Card>
              <div className="space-y-4">
                <Field label="Title" htmlFor="title">
                  <input {...bind("title")} required maxLength={200} className={input + " text-lg font-semibold"} />
                </Field>
                <Field label="Web address" htmlFor="slug" hint={`${SITE.url}/blog/${slug || "…"}`}>
                  <input
                    {...bind("slug")}
                    value={slug}
                    maxLength={80}
                    onChange={(e) => {
                      setSlugEdited(true);
                      set("slug", e.target.value);
                    }}
                    onBlur={() => set("slug", slugify(slug))}
                    className={input}
                  />
                </Field>
                <Field
                  label="Short answer"
                  htmlFor="answer"
                  hint="Answer the post's main question in two or three plain sentences. It is shown first and is what AI answers tend to quote."
                >
                  <textarea {...bind("answer")} rows={3} maxLength={600} className={input} />
                </Field>
              </div>
            </Card>

            <input type="hidden" name="content" value={p.content} />
            <Editor value={post.content} onChange={(html) => set("content", html)} />

            <Card title="Key takeaways">
              <label htmlFor="takeaways" className="sr-only">
                Key takeaways
              </label>
              <textarea {...bind("takeaways")} rows={4} className={input} placeholder="One point per line" />
            </Card>

            <Card title="Questions and answers">
              <p className="mb-3 text-sm text-slate">Shown at the end of the post and marked up for search engines and AI.</p>
              <input type="hidden" name="faqs" value={JSON.stringify(p.faqs)} />
              <div className="space-y-4">
                {p.faqs.map((f, i) => (
                  <div key={i} className="space-y-2 rounded-xl bg-mist p-3">
                    <input aria-label={`Question ${i + 1}`} value={f.q} onChange={(e) => setFaq(i, "q", e.target.value)} placeholder="Question" className={input} />
                    <textarea aria-label={`Answer ${i + 1}`} value={f.a} onChange={(e) => setFaq(i, "a", e.target.value)} placeholder="Answer" rows={3} className={input} />
                    <button type="button" onClick={() => set("faqs", p.faqs.filter((_, n) => n !== i))} className="flex items-center gap-1.5 text-sm font-semibold text-[#b42318]">
                      <Trash2 size={15} aria-hidden="true" /> Remove
                    </button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => set("faqs", [...p.faqs, { q: "", a: "" }])} className={ghost + " mt-3"}>
                <Plus size={16} aria-hidden="true" /> Add a question
              </button>
            </Card>

            <Card title="Search and social">
              <div className="space-y-4">
                <Field label="Summary" htmlFor="excerpt" hint="Shown on the blog page, and used as the meta description if you leave that empty.">
                  <textarea {...bind("excerpt")} rows={2} maxLength={400} className={input} />
                </Field>
                <Field label="Search title (optional)" htmlFor="seoTitle" hint="Leave empty to use the title.">
                  <input {...bind("seoTitle")} maxLength={200} className={input} />
                </Field>
                <Field label="Meta description (optional)" htmlFor="seoDescription">
                  <textarea {...bind("seoDescription")} rows={2} maxLength={320} className={input} />
                </Field>
                <div className="rounded-xl border border-line p-4">
                  <p className="text-xs text-slate">Preview in search results</p>
                  <p className="mt-1 truncate text-sm text-slate">{`${SITE.url}/blog/${slug || "…"}`}</p>
                  <p className="truncate text-lg text-[#1a0dab]">{p.seoTitle || p.title || "Post title"}</p>
                  <p className="line-clamp-2 text-sm text-slate">{p.seoDescription || p.excerpt || "Add a summary."}</p>
                </div>
                <label className="flex gap-3 text-sm">
                  <input type="checkbox" name="noindex" checked={p.noindex} onChange={(e) => set("noindex", e.target.checked)} className="mt-0.5 h-4 w-4 accent-blue" />
                  Hide this post from search engines
                </label>
              </div>
            </Card>
          </div>

          <div className="min-w-0 space-y-4 lg:sticky lg:top-4">
            <Card title="Publish">
              <Field label="Publish date (optional)" htmlFor="when" hint="A future date schedules the post. Empty means now.">
                <input
                  ref={when}
                  id="when"
                  type="datetime-local"
                  onChange={(e) => {
                    if (whenIso.current) whenIso.current.value = e.target.value ? new Date(e.target.value).toISOString() : "";
                  }}
                  className={input}
                />
              </Field>
              <input ref={whenIso} type="hidden" name="publishedAt" defaultValue="" />
              <div className="mt-4 flex flex-col gap-2">
                <button type="submit" name="intent" value="publish" disabled={pending || uploading} className={button}>
                  {pending ? "Saving…" : published ? "Update" : "Publish"}
                </button>
                <button type="submit" name="intent" value={published ? "unpublish" : "draft"} disabled={pending || uploading} className={ghost}>
                  {published ? "Unpublish" : "Save draft"}
                </button>
                {p.id && (
                  <a href={`/admin/posts/${p.id}/preview`} target="_blank" rel="noopener" className="text-center text-sm font-semibold text-blue hover:underline">
                    Preview the saved version
                  </a>
                )}
              </div>
            </Card>

            <Card title="Cover image">
              <input type="hidden" name="coverImage" value={p.coverImage} />
              {p.coverImage && (
                // eslint-disable-next-line @next/next/no-img-element -- admin-only thumbnail
                <img src={p.coverImage} alt="" className="mb-3 aspect-video w-full rounded-xl object-cover" />
              )}
              <label className={ghost + " w-full cursor-pointer"}>
                {uploading ? "Uploading…" : p.coverImage ? "Replace image" : "Upload image"}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={chooseCover} className="sr-only" />
              </label>
              {p.coverImage && (
                <button type="button" onClick={() => set("coverImage", "")} className="mt-2 text-sm font-semibold text-[#b42318]">
                  Remove image
                </button>
              )}
              {uploadError && <p className="mt-2 text-sm text-[#b42318]">{uploadError}</p>}
              <div className="mt-3">
                <Field label="Image description" htmlFor="coverAlt">
                  <input {...bind("coverAlt")} maxLength={200} className={input} />
                </Field>
              </div>
            </Card>

            <Card title="Details">
              <div className="space-y-4">
                <Field label="Tags" htmlFor="tags" hint="Separate with commas.">
                  <input {...bind("tags")} className={input} />
                </Field>
                <Field label="Author" htmlFor="author">
                  <input {...bind("author")} maxLength={120} className={input} />
                </Field>
              </div>
            </Card>

            <Card title={`SEO and AEO check: ${results.filter(([ok]) => ok).length}/${results.length}`}>
              <ul className="space-y-2 text-sm">
                {results.map(([ok, label]) => (
                  <li key={label} className="flex gap-2">
                    {ok ? (
                      <Check size={16} className="mt-0.5 shrink-0 text-[#0a6b4f]" aria-label="Done" />
                    ) : (
                      <CircleAlert size={16} className="mt-0.5 shrink-0 text-[#b45309]" aria-label="To improve" />
                    )}
                    <span className={ok ? "text-slate" : ""}>{label}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}
    </ActionForm>
  );
}
