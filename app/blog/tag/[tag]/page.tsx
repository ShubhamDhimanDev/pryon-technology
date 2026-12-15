import type { Metadata } from "next";
import BlogList from "@/components/blog/BlogList";
import { tagName } from "@/components/blog/PostCard";
import { slugify } from "@/lib/blog";
import { listMetadata } from "@/lib/blog-metadata";

export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/blog/tag/[tag]">): Promise<Metadata> {
  const tag = slugify((await params).tag);
  return listMetadata(`Articles about ${tagName(tag)}`, `Articles from Pryon Technologies about ${tagName(tag)}.`, `/blog/tag/${tag}`, true);
}

export default async function TagPage({ params }: PageProps<"/blog/tag/[tag]">) {
  return <BlogList tag={slugify((await params).tag)} />;
}
