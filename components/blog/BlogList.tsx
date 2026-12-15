import Link from "next/link";
import { notFound } from "next/navigation";
import { publishedPosts } from "@/lib/server/posts";
import { SITE } from "@/lib/site";
import { Container, PrimaryButton } from "@/components/ui";
import PostCard, { tagName } from "./PostCard";

/** The blog index, its later pages and the tag pages. */
export default async function BlogList({ page = 1, tag }: { page?: number; tag?: string }) {
  const { items, pages } = await publishedPosts({ page, tag });
  if ((tag && items.length === 0) || page > pages) notFound();

  const heading = tag ? `Articles about ${tagName(tag)}` : "Blog";
  const path = tag ? `/blog/tag/${tag}` : page > 1 ? `/blog/page/${page}` : "/blog";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": tag || page > 1 ? "CollectionPage" : "Blog",
        "@id": `${SITE.url}${path}`,
        url: `${SITE.url}${path}`,
        name: `${heading} | ${SITE.name}`,
        publisher: { "@id": `${SITE.url}/#organization` },
        hasPart: items.map((p) => ({
          "@type": "BlogPosting",
          headline: p.title,
          url: `${SITE.url}/blog/${p.slug}`,
          datePublished: p.publishedAt?.toISOString(),
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE.url}/blog` },
          ...(tag ? [{ "@type": "ListItem", position: 3, name: tagName(tag), item: `${SITE.url}${path}` }] : []),
        ],
      },
    ],
  };

  return (
    <Container className="py-12 lg:py-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="max-w-2xl">
        {tag && (
          <Link href="/blog" className="text-sm font-semibold text-blue hover:underline">
            ← All articles
          </Link>
        )}
        <h1 className="headline mt-2">{heading}</h1>
        {!tag && <p className="lede mt-4">Practical notes on websites, online stores, software, automation and being found on search and AI.</p>}
      </header>

      {items.length === 0 ? (
        <div className="mt-12 rounded-tile bg-mist p-10 text-center">
          <p className="text-lg font-semibold">The first articles are on the way.</p>
          <p className="mb-6 mt-2 text-slate">In the meantime, tell us what you are working on.</p>
          <PrimaryButton href="/#contact">Start a project</PrimaryButton>
        </div>
      ) : (
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {!tag && pages > 1 && (
        <nav aria-label="Pages" className="mt-14 flex items-center justify-center gap-6 text-sm font-semibold">
          {page > 1 && (
            <Link href={page === 2 ? "/blog" : `/blog/page/${page - 1}`} className="text-blue hover:underline">
              ← Newer
            </Link>
          )}
          <span className="text-slate">
            Page {page} of {pages}
          </span>
          {page < pages && (
            <Link href={`/blog/page/${page + 1}`} className="text-blue hover:underline">
              Older →
            </Link>
          )}
        </nav>
      )}
    </Container>
  );
}
