import type { Metadata } from "next";
import Link from "next/link";
import { Badge, button, Card, dateTime, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { adminPosts } from "@/lib/server/posts";
import type { Post } from "@/lib/blog";

export const metadata: Metadata = { title: "Blog posts" };

const state = (p: Post) => (p.status === "draft" ? "draft" : p.publishedAt && p.publishedAt > new Date() ? "scheduled" : "published");

export default async function PostsPage() {
  await requireAdmin();
  const posts = await adminPosts();

  return (
    <>
      <PageTitle title="Blog posts">
        <Link href="/admin/posts/new" className={button}>
          Write a post
        </Link>
      </PageTitle>

      <Card className="overflow-x-auto !p-0">
        {posts.length === 0 ? (
          <p className="p-6 text-sm text-slate">No posts yet. The blog stays out of sight on the website until you publish the first one.</p>
        ) : (
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-slate">
              <tr>
                {["Title", "Status", "Publish date", "Last edited"].map((h) => (
                  <th key={h} className="px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {posts.map((p) => (
                <tr key={p.id} className="hover:bg-mist/60">
                  <td className="px-4 py-3">
                    <Link href={`/admin/posts/${p.id}`} className="font-semibold text-blue hover:underline">
                      {p.title}
                    </Link>
                    {state(p) === "published" && (
                      <a href={`/blog/${p.slug}`} target="_blank" rel="noopener" className="ml-3 text-xs text-slate underline">
                        View
                      </a>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge value={state(p)} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate">{p.publishedAt ? dateTime(p.publishedAt) : "—"}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate">{dateTime(p.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </>
  );
}
