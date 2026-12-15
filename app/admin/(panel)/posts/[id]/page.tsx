import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { removePost } from "../../../actions/posts";
import { ConfirmButton } from "@/components/admin/forms";
import PostForm from "@/components/admin/PostForm";
import { danger, ghost, Notice, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { getPost } from "@/lib/server/posts";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage({ params, searchParams }: PageProps<"/admin/posts/[id]">) {
  await requireAdmin();
  const post = await getPost(Number((await params).id) || 0);
  if (!post) notFound();
  const saved = (await searchParams).saved === "1";

  return (
    <>
      <PageTitle title="Edit post">
        <Link href="/admin/posts" className={ghost}>
          All posts
        </Link>
      </PageTitle>
      {saved && (
        <div className="mb-4">
          <Notice tone="ok">
            Saved.{" "}
            {post.status === "published" && (
              <a href={`/blog/${post.slug}`} target="_blank" rel="noopener" className="font-semibold underline">
                View it on the website
              </a>
            )}
          </Notice>
        </div>
      )}
      <PostForm
        key={post.updatedAt.getTime()}
        post={{
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          answer: post.answer,
          takeaways: post.takeaways.join("\n"),
          faqs: post.faqs,
          content: post.content,
          coverImage: post.coverImage,
          coverAlt: post.coverAlt,
          tags: post.tags.join(", "),
          author: post.author,
          seoTitle: post.seoTitle,
          seoDescription: post.seoDescription,
          noindex: post.noindex,
          status: post.status,
          publishedAt: post.publishedAt?.toISOString() ?? null,
        }}
      />
      <div className="mt-6">
        <ConfirmButton action={removePost.bind(null, post.id)} confirm={`Delete “${post.title}”? This cannot be undone.`} className={danger}>
          Delete this post
        </ConfirmButton>
      </div>
    </>
  );
}
