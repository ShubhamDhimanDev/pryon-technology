import Image from "next/image";
import Link from "next/link";
import { sanitizePost } from "@/lib/server/sanitize";
import { formatDate, readingMinutes, withHeadingIds, type Post } from "@/lib/blog";
import { tagName } from "./PostCard";

/**
 * One blog post. The order is deliberate for readers and answer engines alike:
 * title, direct answer, key points, contents, body, then questions and answers.
 */
export default function Article({ post }: { post: Post }) {
  const { html, headings } = withHeadingIds(sanitizePost(post.content));
  const published = post.publishedAt;
  // only worth showing once the post was edited on a later day
  const updated = published && formatDate(post.updatedAt) !== formatDate(published) && post.updatedAt > published ? post.updatedAt : null;

  return (
    <article className="mx-auto w-full max-w-3xl px-5">
      <nav aria-label="Breadcrumb" className="text-sm text-slate">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-navy">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/blog" className="hover:text-navy">
              Blog
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="max-w-[16rem] truncate">
            {post.title}
          </li>
        </ol>
      </nav>

      <header className="mt-6">
        <h1 className="headline">{post.title}</h1>
        <p className="mt-5 text-[15px] text-slate">
          {post.author && <span className="font-semibold text-navy">{post.author}</span>}
          {published && (
            <>
              {" · "}
              <time dateTime={published.toISOString()}>{formatDate(published)}</time>
            </>
          )}
          {updated && (
            <>
              {" · Updated "}
              <time dateTime={updated.toISOString()}>{formatDate(updated)}</time>
            </>
          )}
          {` · ${readingMinutes(html)} min read`}
        </p>
      </header>

      {post.coverImage && (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-tile bg-mist">
          <Image
            src={post.coverImage}
            alt={post.coverAlt}
            fill
            sizes="(min-width:832px) 768px, 94vw"
            loading="eager"
            fetchPriority="high"
            className="object-cover"
          />
        </div>
      )}

      {post.answer && (
        <section aria-labelledby="short-answer" className="mt-8 rounded-tile bg-mist p-6">
          <h2 id="short-answer" className="text-sm font-semibold text-blue">
            Short answer
          </h2>
          <p className="mt-2 text-lg leading-relaxed">{post.answer}</p>
        </section>
      )}

      {post.takeaways.length > 0 && (
        <section aria-labelledby="takeaways" className="mt-8">
          <h2 id="takeaways" className="text-lg font-semibold">
            Key takeaways
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed marker:text-teal">
            {post.takeaways.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>
      )}

      {headings.length >= 3 && (
        <nav aria-labelledby="contents" className="mt-8 border-y border-line py-5">
          <h2 id="contents" className="text-sm font-semibold text-slate">
            On this page
          </h2>
          <ul className="mt-3 space-y-1.5 text-[15px]">
            {headings.map((h) => (
              <li key={h.id} className={h.level === 3 ? "pl-5" : ""}>
                <a href={`#${h.id}`} className="hover:text-blue hover:underline">
                  {h.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="post-body mt-8" dangerouslySetInnerHTML={{ __html: html }} />

      {post.faqs.length > 0 && (
        <section aria-labelledby="faqs" className="mt-12">
          <h2 id="faqs" className="text-2xl font-semibold tracking-tight">
            Frequently asked questions
          </h2>
          <div className="mt-5 divide-y divide-line border-y border-line">
            {post.faqs.map((f) => (
              <div key={f.q} className="py-5">
                <h3 className="text-lg font-semibold">{f.q}</h3>
                <p className="mt-2 leading-relaxed text-slate">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {post.tags.length > 0 && (
        <ul aria-label="Tags" className="mt-8 flex flex-wrap gap-2">
          {post.tags.map((t) => (
            <li key={t}>
              <Link href={`/blog/tag/${t}`} className="inline-block rounded-full bg-mist px-3.5 py-1.5 text-sm font-medium capitalize hover:bg-navy hover:text-white">
                {tagName(t)}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
