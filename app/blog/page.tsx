import type { Metadata } from "next";
import BlogList from "@/components/blog/BlogList";
import { listMetadata } from "@/lib/blog-metadata";
import { publishedPosts } from "@/lib/server/posts";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { total } = await publishedPosts({ size: 1 });
  return listMetadata(
    "Blog: websites, Shopify, automation, SEO and AEO",
    "Practical articles from Pryon Technologies on building websites and online stores, automating work and being found on Google and in AI answers.",
    "/blog",
    total > 0, // an empty page is not worth indexing
  );
}

export default function BlogPage() {
  return <BlogList />;
}
