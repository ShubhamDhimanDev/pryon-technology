import { isResource } from "@/lib/server/oauth/authorize";
import { findClient, RESOURCE } from "@/lib/server/oauth/config";
import { redeemCode, rotateRefresh, type Tokens } from "@/lib/server/oauth/store";
import { addHit, countHits } from "@/lib/server/rate-limit";
import { clientIp } from "@/lib/server/request";

const NO_STORE = { "Cache-Control": "no-store", Pragma: "no-cache" };
const fail = (error: string, description: string, status = 400) =>
  Response.json({ error, error_description: description }, { status, headers: NO_STORE });

/** Exchanges a sign-in code, or a refresh token, for tokens (OAuth 2.1 token endpoint). */
export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) {
    return fail("invalid_request", "Send the parameters as a form");
  }
  // only failures are counted: Claude's users share a few addresses
  const bucket = `oauth:token:${clientIp(request.headers)}`;
  if ((await countHits(bucket, 900)) >= 50) return fail("invalid_request", "Too many failed attempts", 429);

  const body = await request.text();
  if (body.length > 8000) return fail("invalid_request", "Request too large", 413);
  const form = new URLSearchParams(body);

  const clientId = form.get("client_id") ?? "";
  if (!findClient(clientId)) return fail("invalid_client", "Unknown client", 401);
  const resource = form.get("resource");
  if (resource !== null && !isResource(resource)) return fail("invalid_target", "Unknown resource");
  const audience = resource === null ? null : RESOURCE;

  let tokens: Tokens | null;
  const type = form.get("grant_type");
  if (type === "authorization_code") {
    const verifier = form.get("code_verifier") ?? "";
    if (!/^[A-Za-z0-9._~-]{43,128}$/.test(verifier)) return fail("invalid_request", "A valid code_verifier is required");
    tokens = await redeemCode({
      code: form.get("code") ?? "",
      clientId,
      redirectUri: form.get("redirect_uri") ?? "",
      verifier,
      resource: audience,
    });
  } else if (type === "refresh_token") {
    tokens = await rotateRefresh({ token: form.get("refresh_token") ?? "", clientId, resource: audience });
  } else {
    return fail("unsupported_grant_type", "Use authorization_code or refresh_token");
  }

  if (!tokens) {
    await addHit(bucket);
    return fail("invalid_grant", "The code or token is not valid any more");
  }
  return Response.json({ token_type: "Bearer", ...tokens }, { headers: NO_STORE });
}
