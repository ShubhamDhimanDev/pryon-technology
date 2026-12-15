import { createMcpHandler, originValidationResponse } from "@modelcontextprotocol/server";
import { hasDatabase } from "@/lib/server/db";
import { blogServer, type Caller } from "@/lib/server/mcp/server";
import { ISSUER, RESOURCE, RESOURCE_METADATA, SCOPES } from "@/lib/server/oauth/config";
import { findAccess, type AccessGrant } from "@/lib/server/oauth/store";
import { addHit, countHits } from "@/lib/server/rate-limit";

/* The MCP endpoint Claude connects to (Streamable HTTP, no sessions). Every request needs a token. */

const handler = createMcpHandler((context) => blogServer(context.authInfo!), { maxRequestBodySize: 1_000_000 });

// requests from Claude's servers carry no Origin; a browser page elsewhere is turned away
const ORIGINS = [new URL(ISSUER).hostname, "claude.ai", "claude.com"];

/** 401 is what makes Claude start, or repeat, the sign-in. */
const unauthorized = (error?: "invalid_token") =>
  Response.json(
    { error: error ?? "unauthorized", error_description: "Sign in to use this server" },
    {
      status: 401,
      headers: {
        "WWW-Authenticate": `Bearer ${error ? `error="${error}", ` : ""}resource_metadata="${RESOURCE_METADATA}", scope="${SCOPES.join(" ")}"`,
        "Cache-Control": "no-store",
      },
    },
  );

async function authenticate(request: Request): Promise<{ token: string; grant: AccessGrant } | Response> {
  const token = /^Bearer ([A-Za-z0-9_-]{20,200})$/i.exec(request.headers.get("authorization") ?? "")?.[1];
  if (!token) return unauthorized();
  const grant = await findAccess(token);
  // the token must have been issued for this server, not merely be one we know
  if (!grant || grant.resource !== RESOURCE) return unauthorized("invalid_token");
  return { token, grant };
}

async function serve(request: Request): Promise<Response> {
  const refused = originValidationResponse(request, ORIGINS);
  if (refused) return refused;
  if (!hasDatabase()) return new Response("Not available", { status: 503 });

  const auth = await authenticate(request);
  if (auth instanceof Response) return auth;
  const { token, grant } = auth;

  const bucket = `mcp:request:${grant.grantId}`;
  if ((await countHits(bucket, 60)) >= 120) return new Response("Too many requests", { status: 429, headers: { "Retry-After": "60" } });
  await addHit(bucket);

  const caller: Caller = { grantId: grant.grantId, adminName: grant.adminName };
  return handler.fetch(request, {
    authInfo: {
      token,
      clientId: grant.clientId,
      scopes: grant.scopes,
      expiresAt: Math.floor(grant.expiresAt.getTime() / 1000),
      resource: new URL(RESOURCE),
      extra: caller,
    },
  });
}

export { serve as GET, serve as POST, serve as DELETE };
