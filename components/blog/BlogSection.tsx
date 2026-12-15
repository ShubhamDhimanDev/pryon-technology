import { publishedPosts } from "@/lib/server/posts";
import { Container, SectionHead, TextLink } from "@/components/ui";
import PostCard from "./PostCard";
import SectionCta from "@/components/SectionCta";

/** The three latest articles on the home page, with its call-to-action. Hidden until something is published. */
export default async function BlogSection() {
  const { items } = await publishedPosts({ size: 3 });
  if (!items.length) return null;

  return (
    <>
      <section id="blog" className="section border-t border-line">
        <Container>
          <SectionHead center eyebrow="From the blog" title="Ideas you can use." />
          {/* one or two posts sit in the middle rather than hugging the left */}
          <div
            className={
              "mx-auto mt-12 grid gap-x-6 gap-y-12 " +
              (items.length === 1 ? "max-w-md" : items.length === 2 ? "max-w-3xl sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3")
            }
          >
            {items.map((post) => (
              <PostCard key={post.id} post={post} as="h3" />
            ))}
          </div>
          <p className="mt-10 text-center">
            <TextLink href="/blog">All articles</TextLink>
          </p>
        </Container>
      </section>
      <SectionCta />
    </>
  );
}
