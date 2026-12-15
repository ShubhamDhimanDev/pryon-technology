import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Article from "@/components/blog/Article";
import { requireAdmin } from "@/lib/server/auth";
import { getPost } from "@/lib/server/posts";

export const metadata: Metadata = { title: "Preview" };

export default async function PreviewPage({ params }: PageProps<"/admin/posts/[id]/preview">) {
  await requireAdmin();
  const post = await getPost(Number((await params).id) || 0);
  if (!post) notFound();

  return (
    <div className="rounded-2xl border border-line bg-white py-8">
      <p className="mx-auto mb-6 w-fit rounded-full bg-[#b45309]/10 px-4 py-1.5 text-sm font-semibold text-[#92400e]">
        Preview. Only signed-in admins can see this page.
      </p>
      <Article post={post} />
    </div>
  );
}
