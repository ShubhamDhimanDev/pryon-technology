import Image from "next/image";
import Link from "next/link";
import { formatDate, readingMinutes, type Post } from "@/lib/blog";

export const tagName = (tag: string) => tag.replace(/-/g, " ");

export default function PostCard({ post, as: Heading = "h2" }: { post: Post; as?: "h2" | "h3" }) {
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[16/9] overflow-hidden rounded-tile bg-mist">
        {post.coverImage ? (
          <Image
            src={post.coverImage}
            alt={post.coverAlt}
            fill
            sizes="(min-width:1024px) 390px, (min-width:640px) 45vw, 94vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <span aria-hidden="true" className="grid h-full place-items-center text-6xl font-bold text-navy/10">
            {post.title.charAt(0)}
          </span>
        )}
      </div>
      {post.tags[0] && <p className="mt-4 text-sm font-semibold capitalize text-blue">{tagName(post.tags[0])}</p>}
      <Heading className="mt-1.5 text-xl font-semibold leading-snug tracking-tight">
        <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 group-hover:text-blue">
          {post.title}
        </Link>
      </Heading>
      <p className="mt-2 line-clamp-3 leading-relaxed text-slate">{post.excerpt || post.answer}</p>
      <p className="mt-auto pt-3 text-sm text-slate">
        {post.publishedAt && <time dateTime={post.publishedAt.toISOString()}>{formatDate(post.publishedAt)}</time>} ·{" "}
        {readingMinutes(post.content)} min read
      </p>
    </article>
  );
}
