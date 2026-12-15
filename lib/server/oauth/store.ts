import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { rows, run } from "../db";
import { ACCESS_SECONDS, CODE_SECONDS, GRANT_DAYS, REFRESH_DAYS, type Scope } from "./config";

/* Grants, codes and tokens. Secrets are random, and only their SHA-256 hashes are kept. */

const digest = (value: string) => createHash("sha256").update(value).digest("hex");
const secret = (prefix: string) => `${prefix}_${randomBytes(32).toString("base64url")}`;

/** A grant that has not been disconnected or run out. */
const ACTIVE = "g.revoked_at IS NULL AND g.expires_at > UTC_TIMESTAMP()";

export async function createGrantWithCode(input: {
  adminId: number;
  clientId: string;
  scopes: Scope[];
  resource: string;
  redirectUri: string;
  codeChallenge: string;
}): Promise<string> {
  // tidy up what can no longer be used
  await run("DELETE FROM oauth_tokens WHERE expires_at < UTC_TIMESTAMP()");
  await run("DELETE FROM oauth_codes WHERE expires_at < UTC_TIMESTAMP() - INTERVAL 1 DAY");

  const grant = await run(
    `INSERT INTO oauth_grants (admin_id, client_id, scopes, resource, expires_at)
     VALUES (?, ?, ?, ?, UTC_TIMESTAMP() + INTERVAL ? DAY)`,
    [input.adminId, input.clientId, input.scopes.join(" "), input.resource, GRANT_DAYS],
  );
  const code = secret("pryon_code");
  await run(
    `INSERT INTO oauth_codes (code_hash, grant_id, redirect_uri, code_challenge, expires_at)
     VALUES (?, ?, ?, ?, UTC_TIMESTAMP() + INTERVAL ? SECOND)`,
    [digest(code), grant.insertId, input.redirectUri, input.codeChallenge, CODE_SECONDS],
  );
  return code;
}

export type Tokens = { access_token: string; refresh_token: string; expires_in: number; scope: string };

async function issueTokens(grantId: number, scopes: string): Promise<Tokens> {
  const access = secret("pryon_at");
  const refresh = secret("pryon_rt");
  await run(
    `INSERT INTO oauth_tokens (token_hash, grant_id, kind, expires_at)
     VALUES (?, ?, 'access', UTC_TIMESTAMP() + INTERVAL ? SECOND)`,
    [digest(access), grantId, ACCESS_SECONDS],
  );
  // a refresh token never outlives its grant
  await run(
    `INSERT INTO oauth_tokens (token_hash, grant_id, kind, expires_at)
     SELECT ?, id, 'refresh', LEAST(expires_at, UTC_TIMESTAMP() + INTERVAL ? DAY) FROM oauth_grants WHERE id = ?`,
    [digest(refresh), REFRESH_DAYS, grantId],
  );
  return { access_token: access, refresh_token: refresh, expires_in: ACCESS_SECONDS, scope: scopes };
}

export async function revokeGrant(id: number) {
  await run("UPDATE oauth_grants SET revoked_at = UTC_TIMESTAMP() WHERE id = ? AND revoked_at IS NULL", [id]);
  await run("DELETE FROM oauth_tokens WHERE grant_id = ?", [id]);
}

export async function revokeAllGrants(adminId: number) {
  const grants = await rows<{ id: number }>("SELECT id FROM oauth_grants WHERE admin_id = ? AND revoked_at IS NULL", [adminId]);
  for (const grant of grants) await revokeGrant(grant.id);
}

export async function redeemCode(input: {
  code: string;
  clientId: string;
  redirectUri: string;
  verifier: string;
  resource: string | null;
}): Promise<Tokens | null> {
  const [row] = await rows<{
    grant_id: number;
    redirect_uri: string;
    code_challenge: string;
    used_at: Date | null;
    live: number;
    client_id: string;
    scopes: string;
    resource: string;
  }>(
    `SELECT c.grant_id, c.redirect_uri, c.code_challenge, c.used_at, c.expires_at > UTC_TIMESTAMP() AS live,
            g.client_id, g.scopes, g.resource
     FROM oauth_codes c JOIN oauth_grants g ON g.id = c.grant_id WHERE c.code_hash = ? AND ${ACTIVE}`,
    [digest(input.code)],
  );
  if (!row) return null;

  // a code presented twice has been copied: cancel what it produced
  if (row.used_at) {
    await revokeGrant(row.grant_id);
    return null;
  }
  const challenge = createHash("sha256").update(input.verifier).digest("base64url");
  const matches =
    challenge.length === row.code_challenge.length && timingSafeEqual(Buffer.from(challenge), Buffer.from(row.code_challenge));
  if (
    !Number(row.live) ||
    !matches ||
    row.client_id !== input.clientId ||
    row.redirect_uri !== input.redirectUri ||
    (input.resource !== null && input.resource !== row.resource)
  ) {
    return null;
  }

  const claimed = await run("UPDATE oauth_codes SET used_at = UTC_TIMESTAMP() WHERE code_hash = ? AND used_at IS NULL", [
    digest(input.code),
  ]);
  if (!claimed.affectedRows) return null;
  return issueTokens(row.grant_id, row.scopes);
}

export async function rotateRefresh(input: { token: string; clientId: string; resource: string | null }): Promise<Tokens | null> {
  const hash = digest(input.token);
  const [row] = await rows<{ grant_id: number; used_at: Date | null; client_id: string; scopes: string; resource: string }>(
    `SELECT t.grant_id, t.used_at, g.client_id, g.scopes, g.resource
     FROM oauth_tokens t JOIN oauth_grants g ON g.id = t.grant_id
     WHERE t.token_hash = ? AND t.kind = 'refresh' AND t.expires_at > UTC_TIMESTAMP() AND ${ACTIVE}`,
    [hash],
  );
  if (!row || row.client_id !== input.clientId || (input.resource !== null && input.resource !== row.resource)) return null;

  // an old refresh token coming back means two parties hold this connection
  const claimed = row.used_at
    ? null
    : await run("UPDATE oauth_tokens SET used_at = UTC_TIMESTAMP() WHERE token_hash = ? AND used_at IS NULL", [hash]);
  if (!claimed?.affectedRows) {
    await revokeGrant(row.grant_id);
    return null;
  }
  return issueTokens(row.grant_id, row.scopes);
}

export type AccessGrant = {
  grantId: number;
  adminId: number;
  adminName: string;
  clientId: string;
  scopes: string[];
  resource: string;
  expiresAt: Date;
};

export async function findAccess(token: string): Promise<AccessGrant | null> {
  const [row] = await rows<{
    grant_id: number;
    admin_id: number;
    name: string;
    client_id: string;
    scopes: string;
    resource: string;
    expires_at: Date;
  }>(
    `SELECT t.grant_id, t.expires_at, g.admin_id, g.client_id, g.scopes, g.resource, a.name
     FROM oauth_tokens t JOIN oauth_grants g ON g.id = t.grant_id JOIN admins a ON a.id = g.admin_id
     WHERE t.token_hash = ? AND t.kind = 'access' AND t.expires_at > UTC_TIMESTAMP() AND ${ACTIVE}`,
    [digest(token)],
  );
  if (!row) return null;
  await run("UPDATE oauth_grants SET last_used_at = UTC_TIMESTAMP() WHERE id = ?", [row.grant_id]);
  return {
    grantId: row.grant_id,
    adminId: row.admin_id,
    adminName: row.name,
    clientId: row.client_id,
    scopes: row.scopes.split(" "),
    resource: row.resource,
    expiresAt: row.expires_at,
  };
}

export type Connection = { id: number; client_id: string; scopes: string; created_at: Date; expires_at: Date; last_used_at: Date | null };

/** Connections that finished signing in and still work. */
export function connections(adminId: number) {
  return rows<Connection>(
    `SELECT g.id, g.client_id, g.scopes, g.created_at, g.expires_at, g.last_used_at FROM oauth_grants g
     WHERE g.admin_id = ? AND ${ACTIVE}
       AND EXISTS (SELECT 1 FROM oauth_tokens t WHERE t.grant_id = g.id AND t.expires_at > UTC_TIMESTAMP())
     ORDER BY g.created_at DESC`,
    [adminId],
  );
}

export async function logChange(grantId: number, action: string, postId: number | null, title: string) {
  await run("INSERT INTO mcp_log (grant_id, action, post_id, title) VALUES (?, ?, ?, ?)", [grantId, action, postId, title.slice(0, 200)]);
}

export type LogEntry = { id: number; action: string; post_id: number | null; title: string; created_at: Date };

export function recentChanges(adminId: number) {
  return rows<LogEntry>(
    `SELECT l.id, l.action, l.post_id, l.title, l.created_at FROM mcp_log l JOIN oauth_grants g ON g.id = l.grant_id
     WHERE g.admin_id = ? ORDER BY l.id DESC LIMIT 30`,
    [adminId],
  );
}
