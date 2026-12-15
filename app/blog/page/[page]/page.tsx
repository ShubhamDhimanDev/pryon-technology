import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import BlogList from "@/components/blog/BlogList";
import { listMetadata } from "@/lib/blog-metadata";

export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/blog/page/[page]">): Promise<Metadata> {
  const { page } = await params;
  return listMetadata(`Blog, page ${page}`, `More articles from Pryon Technologies, page ${page}.`, `/blog/page/${page}`, true);
}

export default async function BlogLaterPage({ params }: PageProps<"/blog/page/[page]">) {
  const page = Number((await params).page);
  if (page === 1) permanentRedirect("/blog");
  if (!Number.isInteger(page) || page < 1) notFound();
  return <BlogList page={page} />;
}
