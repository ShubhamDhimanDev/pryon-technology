import "server-only";
import { findClient, ISSUER, normalizeScopes, redirectAllowed, RESOURCE, SCOPES, type Scope } from "./config";

/* Checks a request for access before anything is shown or issued. */

export const PARAMS = ["response_type", "client_id", "redirect_uri", "code_challenge", "code_challenge_method", "state", "scope", "resource"] as const;

export type AuthorizeRequest = {
  clientId: string;
  clientName: string;
  redirectUri: string;
  codeChallenge: string;
  state: string | null;
  scopes: Scope[];
  resource: string;
};

export type Checked =
  /** the caller cannot be trusted with a redirect: show the reason here */
  | { kind: "refuse"; reason: string }
  /** the caller is known: send the error back to it */
  | { kind: "redirect"; to: string }
  | { kind: "ok"; request: AuthorizeRequest };

export const isResource = (value: string) => value.replace(/\/$/, "") === RESOURCE;

export function callbackUrl(redirectUri: string, state: string | null, params: Record<string, string>): string {
  const url = new URL(redirectUri);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
  if (state !== null) url.searchParams.set("state", state);
  url.searchParams.set("iss", ISSUER);
  return url.toString();
}

export function checkAuthorizeRequest(get: (name: (typeof PARAMS)[number]) => string | null): Checked {
  const clientId = get("client_id") ?? "";
  const redirectUri = get("redirect_uri") ?? "";
  const client = findClient(clientId);
  if (!client) return { kind: "refuse", reason: "Only Claude can connect here, and this request did not come from Claude." };
  if (redirectUri.length > 255 || !redirectAllowed(clientId, redirectUri)) {
    return { kind: "refuse", reason: "This request asks to send you to an address Claude does not use." };
  }

  const state = get("state");
  const fail = (error: string, description: string): Checked => ({
    kind: "redirect",
    to: callbackUrl(redirectUri, state, { error, error_description: description }),
  });

  if (get("response_type") !== "code") return fail("unsupported_response_type", "Only the code flow is supported");
  const codeChallenge = get("code_challenge") ?? "";
  if (get("code_challenge_method") !== "S256" || !/^[A-Za-z0-9_-]{43}$/.test(codeChallenge)) {
    return fail("invalid_request", "PKCE with S256 is required");
  }
  const resource = get("resource");
  if (resource !== null && !isResource(resource)) return fail("invalid_target", "Unknown resource");

  const asked = (get("scope") ?? "").split(" ").filter(Boolean);
  const known = asked.filter((s) => (SCOPES as readonly string[]).includes(s) || s === "offline_access");
  if (asked.length && !known.length) return fail("invalid_scope", "Unknown scope");

  return {
    kind: "ok",
    request: {
      clientId,
      clientName: client.name,
      redirectUri,
      codeChallenge,
      state,
      // no scope named means: offer everything, the person chooses
      scopes: normalizeScopes(asked.length ? known : SCOPES),
      resource: RESOURCE,
    },
  };
}
