import type { Metadata } from "next";
import PostForm from "@/components/admin/PostForm";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: "New post" };

export default async function NewPostPage() {
  const admin = await requireAdmin();
  return (
    <>
      <PageTitle title="New post" />
      <PostForm
        post={{
          id: null,
          title: "",
          slug: "",
          excerpt: "",
          answer: "",
          takeaways: "",
          faqs: [],
          content: "",
          coverImage: "",
          coverAlt: "",
          tags: "",
          author: admin.name,
          seoTitle: "",
          seoDescription: "",
          noindex: false,
          status: "draft",
          publishedAt: null,
        }}
      />
    </>
  );
}
