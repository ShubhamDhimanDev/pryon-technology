import { allPublished } from "@/lib/server/posts";
import { SITE } from "@/lib/site";

export const revalidate = 300;

const xml = (value: string) => value.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);
const cdata = (value: string) => `<![CDATA[${value.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;

export async function GET() {
  const posts = (await allPublished()).filter((p) => !p.noindex);
  const items = posts
    .map((p) => {
      const url = `${SITE.url}/blog/${p.slug}`;
      return [
        "<item>",
        `<title>${xml(p.title)}</title>`,
        `<link>${url}</link>`,
        `<guid isPermaLink="true">${url}</guid>`,
        `<pubDate>${p.publishedAt!.toUTCString()}</pubDate>`,
        `<description>${xml(p.excerpt || p.answer)}</description>`,
        ...p.tags.map((t) => `<category>${xml(t)}</category>`),
        `<content:encoded>${cdata(p.content.replaceAll('src="/media/', `src="${SITE.url}/media/`))}</content:encoded>`,
        "</item>",
      ].join("");
    })
    .join("\n");

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${xml(SITE.name)} Blog</title>
<link>${SITE.url}/blog</link>
<atom:link href="${SITE.url}/blog/rss.xml" rel="self" type="application/rss+xml"/>
<description>${xml(SITE.description)}</description>
<language>en-in</language>
${items}
</channel>
</rss>`;

  return new Response(feed, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
