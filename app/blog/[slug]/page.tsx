import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Article from "@/components/blog/Article";
import PostCard from "@/components/blog/PostCard";
import { Container, PrimaryButton } from "@/components/ui";
import { wordCount, type Post } from "@/lib/blog";
import { allPublished, publishedPost, redirectFor, relatedPosts } from "@/lib/server/posts";
import { SITE } from "@/lib/site";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await allPublished()).map((p) => ({ slug: p.slug }));
}

const description = (p: Post) => p.seoDescription || p.excerpt || p.answer.slice(0, 160);
const socialImage = (p: Post) => (p.coverImage ? `${SITE.url}${p.coverImage.replace(/\.webp$/, "-og.jpg")}` : `${SITE.url}/opengraph-image`);
const modified = (p: Post) => (p.publishedAt && p.publishedAt > p.updatedAt ? p.publishedAt : p.updatedAt);

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await publishedPost((await params).slug);
  if (!post) return {};
  const path = `/blog/${post.slug}`;
  const title = post.seoTitle || post.title;
  const image = { url: socialImage(post), width: 1200, height: 630, alt: post.coverAlt || post.title };

  return {
    // a hand-written search title is used exactly; otherwise the site name is appended
    title: post.seoTitle ? { absolute: post.seoTitle } : post.title,
    description: description(post),
    keywords: post.tags,
    authors: post.author ? [{ name: post.author }] : undefined,
    alternates: { canonical: path, types: { "application/rss+xml": "/blog/rss.xml" } },
    openGraph: {
      type: "article",
      url: path,
      title,
      description: description(post),
      siteName: SITE.name,
      locale: "en_IN",
      publishedTime: post.publishedAt?.toISOString(),
      modifiedTime: modified(post).toISOString(),
      authors: post.author ? [post.author] : undefined,
      tags: post.tags,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description: description(post), images: [image.url] },
    ...(post.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

function structuredData(post: Post) {
  const url = `${SITE.url}/blog/${post.slug}`;
  const organisation = {
    "@type": "Organization",
    "@id": `${SITE.url}/#organization`,
    name: SITE.name,
    url: SITE.url,
    logo: `${SITE.url}/brand/pryon-logo.png`,
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: post.title,
        description: description(post),
        abstract: post.answer || undefined,
        image: [socialImage(post)],
        datePublished: post.publishedAt?.toISOString(),
        dateModified: modified(post).toISOString(),
        // a byline that is just the company is an organisation, anything else a person
        author: post.author && post.author !== SITE.name ? { "@type": "Person", name: post.author } : organisation,
        publisher: organisation,
        mainEntityOfPage: url,
        url,
        keywords: post.tags.join(", ") || undefined,
        wordCount: wordCount(post.content),
        inLanguage: "en-IN",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE.url}/blog` },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
      ...(post.faqs.length
        ? [
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              mainEntity: post.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
            },
          ]
        : []),
    ],
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = await publishedPost(slug);
  if (!post) {
    const moved = await redirectFor(slug);
    if (moved) permanentRedirect(`/blog/${moved}`);
    notFound();
  }
  const related = await relatedPosts(post);

  return (
    <div className="pt-8 lg:pt-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(post)).replace(/</g, "\\u003c") }}
      />
      <Article post={post} />

      <Container className="mt-16">
        <aside className="on-navy rounded-tile bg-navy px-6 py-12 text-center text-white">
          <p className="text-2xl font-semibold tracking-tight sm:text-3xl">Want help putting this into practice?</p>
          <p className="mx-auto mb-7 mt-3 max-w-md text-white/75">Tell us what you are working on. You get a clear next step, hire us or not.</p>
          <PrimaryButton href="/#contact" variant="light">
            Start a project
          </PrimaryButton>
        </aside>

        {related.length > 0 && (
          <section aria-labelledby="related" className="mt-16">
            <h2 id="related" className="headline-sm">
              Keep reading
            </h2>
            <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p.id} post={p} as="h3" />
              ))}
            </div>
          </section>
        )}
      </Container>
    </div>
  );
}
