import { allPublished } from "@/lib/server/posts";
import { LOCATIONS, PROJECTS, SERVICES, SITE } from "@/lib/site";

/* A plain summary of the site for AI assistants (https://llmstxt.org). Built from the same data as the pages. */

export const revalidate = 300;

export async function GET() {
  const posts = (await allPublished()).filter((p) => !p.noindex);
  const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

  const lines = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.name} is a technology company that builds websites, Shopify stores, custom software and AI automation for growing businesses, with SEO and AEO built in so they are found on Google and in AI-generated answers. Tagline: ${SITE.tagline}`,
    "",
    "## Services",
    ...SERVICES.map((s) => `- ${s.title}: ${s.desc}`),
    "",
    "## Selected work",
    ...PROJECTS.map((p) => `- ${p.name}${p.url ? ` (${p.url})` : ""}: ${p.summary}`),
    "",
    "## Where we serve",
    `- ${LOCATIONS.map((l) => l.name).join(", ")}.`,
    "",
    ...(posts.length
      ? ["## Articles", ...posts.map((p) => `- [${p.title}](${SITE.url}/blog/${p.slug}): ${oneLine(p.answer || p.excerpt)}`), ""]
      : []),
    "## Contact",
    `- Email: ${SITE.email}`,
    `- Website: ${SITE.url}`,
    "",
  ];

  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
