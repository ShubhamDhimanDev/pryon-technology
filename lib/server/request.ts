import "server-only";
import { SITE } from "@/lib/site";

/** The visitor's address as set by the reverse proxy (see docs/DEPLOY.md). */
export function clientIp(headers: Headers): string {
  return (headers.get("x-real-ip") || headers.get("x-forwarded-for")?.split(",").pop() || "local").trim().slice(0, 64);
}

/** Rejects form posts sent from another website. */
export function sameOrigin(headers: Headers): boolean {
  const origin = headers.get("origin");
  if (!origin) return true; // not a cross-site browser request
  try {
    const { host } = new URL(origin);
    return host === headers.get("x-forwarded-host") || host === headers.get("host") || host === new URL(SITE.url).host;
  } catch {
    return false;
  }
}
