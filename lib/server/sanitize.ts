import "server-only";
import sanitizeHtml from "sanitize-html";
import { SITE } from "@/lib/site";

/** Keeps only the formatting the editor offers. Everything stored and shown passes through this. */
export function sanitizePost(html: string): string {
  const ownHost = new URL(SITE.url).host;
  return sanitizeHtml(html, {
    allowedTags: ["p", "h2", "h3", "h4", "ul", "ol", "li", "blockquote", "pre", "code", "strong", "em", "u", "s", "a", "img", "hr", "br"],
    allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "width", "height", "loading", "decoding"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["https"] },
    transformTags: {
      h1: "h2", // the post title is the only H1
      b: "strong",
      i: "em",
      a: (tagName, attribs) => {
        const external = /^https?:\/\//i.test(attribs.href ?? "") && !attribs.href.includes(ownHost);
        return {
          tagName,
          attribs: { href: attribs.href ?? "", ...(external ? { target: "_blank", rel: "noopener noreferrer" } : {}) },
        };
      },
      img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: "lazy", decoding: "async" } }),
    },
    exclusiveFilter: (frame) => frame.tag === "img" && !frame.attribs.src,
  });
}
