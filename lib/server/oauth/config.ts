import "server-only";
import { SITE } from "@/lib/site";

/*
 * The sign-in server that lets Claude use the MCP endpoint. See docs/MCP-PLAN.md.
 * Addresses come from NEXT_PUBLIC_SITE_URL, never from the request's Host header.
 */

export const ISSUER = new URL(SITE.url).origin;
/** The MCP endpoint, and the only audience tokens are issued for. */
export const RESOURCE = `${ISSUER}/mcp`;
export const RESOURCE_METADATA = `${ISSUER}/.well-known/oauth-protected-resource/mcp`;

export const SCOPES = ["posts:read", "posts:write", "posts:publish"] as const;
export type Scope = (typeof SCOPES)[number];

/** Publishing includes writing, writing includes reading. */
export function normalizeScopes(requested: Iterable<string>): Scope[] {
  const asked = new Set(requested);
  if (asked.has("posts:publish")) asked.add("posts:write");
  asked.add("posts:read");
  return SCOPES.filter((s) => asked.has(s));
}

/*
 * The only programs that may ask for access: Claude's published client IDs and their redirect
 * addresses (https://claude.com/docs/connectors/building/authentication). They are written here
 * rather than fetched, so the server never calls a URL a visitor supplies.
 */
export const CLIENTS: Record<string, { name: string; redirects: string[]; loopback: boolean }> = {
  "https://claude.ai/oauth/mcp-oauth-client-metadata": {
    name: "Claude (web, desktop and mobile)",
    redirects: ["https://claude.ai/api/mcp/auth_callback"],
    loopback: false,
  },
  "https://claude.ai/oauth/claude-code-client-metadata": {
    name: "Claude Code (on a computer)",
    redirects: ["http://localhost/callback", "http://127.0.0.1/callback"],
    loopback: true,
  },
};

export const findClient = (id: string) => (Object.hasOwn(CLIENTS, id) ? CLIENTS[id] : null);

export function redirectAllowed(clientId: string, redirectUri: string): boolean {
  const client = findClient(clientId);
  if (!client) return false;
  if (!client.loopback) return client.redirects.includes(redirectUri);
  // a program on the user's own computer listens on a random port
  try {
    const url = new URL(redirectUri);
    if (url.username || url.password || url.search || url.hash) return false;
    url.port = "";
    return client.redirects.includes(url.toString());
  } catch {
    return false;
  }
}

export const CODE_SECONDS = 300;
export const ACCESS_SECONDS = 3600;
export const REFRESH_DAYS = 30;
export const GRANT_DAYS = 90;
