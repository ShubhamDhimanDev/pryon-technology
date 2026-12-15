// End-to-end check of the MCP server and its sign-in, against a server on this computer:
//   NEXT_PUBLIC_SITE_URL=http://localhost:3100 npm run build
//   NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next start -p 3100
//   npm run mcp:test -- http://localhost:3100
// It creates a temporary admin and posts in the local database and removes them afterwards.
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import nextEnv from "@next/env";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import mysql from "mysql2/promise";

nextEnv.loadEnvConfig(process.cwd());

const BASE = (process.argv[2] ?? "http://localhost:3100").replace(/\/$/, "");
const local = (url) => ["localhost", "127.0.0.1"].includes(new URL(url).hostname);
if (!local(BASE) || !local(process.env.DATABASE_URL ?? "")) {
  console.error("This test writes to the database: it only runs against a local server and database.");
  process.exit(1);
}

const MCP = `${BASE}/mcp`;
const CLAUDE = { id: "https://claude.ai/oauth/mcp-oauth-client-metadata", redirect: "https://claude.ai/api/mcp/auth_callback" };
const CODE_CLIENT = { id: "https://claude.ai/oauth/claude-code-client-metadata", redirect: "http://localhost:53682/callback" };
const run = randomBytes(4).toString("hex");
const sha = (value) => createHash("sha256").update(value).digest("hex");

const db = await mysql.createConnection({ uri: process.env.DATABASE_URL });
const posts = [];
let adminId;
let passed = 0;

async function check(name, test) {
  await test();
  passed++;
  console.log(`  ok  ${name}`);
}

/* ── helpers ── */

const session = randomBytes(32).toString("base64url");
const cookie = `pryon_admin=${session}`;

const unescape = (text) => text.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

function authorizeUrl(client, { scope = "posts:read posts:write posts:publish", ...changes } = {}) {
  const verifier = randomBytes(32).toString("base64url");
  const params = {
    response_type: "code",
    client_id: client.id,
    redirect_uri: client.redirect,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    state: `state-${run}`,
    scope,
    resource: MCP,
    ...changes,
  };
  return { verifier, url: `${BASE}/oauth/authorize?${new URLSearchParams(params)}` };
}

/** Opens the consent screen as the signed-in admin and presses a button. */
async function consent(url, { grant = ["posts:write", "posts:publish"], decision = "allow", origin = BASE } = {}) {
  const page = await fetch(url, { headers: { cookie }, redirect: "manual" });
  assert.equal(page.status, 200, "consent screen should load");
  const html = await page.text();
  const form = [...html.matchAll(/<form[\s\S]*?<\/form>/g)].map((m) => m[0]).find((f) => f.includes('name="decision"'));
  assert.ok(form, "consent form is missing");
  const data = new FormData();
  for (const [input] of form.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
    const name = /name="([^"]*)"/.exec(input)[1];
    data.append(unescape(name), unescape(/value="([^"]*)"/.exec(input)?.[1] ?? ""));
  }
  for (const scope of grant) data.append("grant", scope);
  data.append("decision", decision);
  return fetch(url, { method: "POST", headers: { cookie, origin }, body: data, redirect: "manual" });
}

async function token(params) {
  const response = await fetch(`${BASE}/oauth/token`, { method: "POST", body: new URLSearchParams(params) });
  return { status: response.status, headers: response.headers, body: await response.json() };
}

/** The whole sign-in, returning tokens. */
async function connect(client = CLAUDE, options = {}) {
  const { url, verifier } = authorizeUrl(client, options.ask);
  const response = await consent(url, options);
  const back = new URL(response.headers.get("location"));
  const code = back.searchParams.get("code");
  assert.ok(code, `no code in ${back}`);
  const exchange = { grant_type: "authorization_code", client_id: client.id, redirect_uri: client.redirect, code, code_verifier: verifier, resource: MCP };
  return { back, exchange };
}

const signIn = async (client, options) => (await token((await connect(client, options)).exchange)).body;

async function mcpClient(accessToken, mode = "auto") {
  const client = new Client({ name: "mcp-test", version: "1.0.0" }, { versionNegotiation: { mode } });
  await client.connect(
    new StreamableHTTPClientTransport(new URL(MCP), { requestInit: { headers: { Authorization: `Bearer ${accessToken}` } } }),
  );
  return client;
}

async function call(client, name, args = {}) {
  const result = await client.callTool({ name, arguments: args });
  const text = result.content[0].text;
  return { error: result.isError ? text : null, data: result.isError ? null : JSON.parse(text) };
}

const post = (body, headers = {}) =>
  fetch(MCP, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", ...headers }, body: JSON.stringify(body) });

const PING = { jsonrpc: "2.0", id: 1, method: "tools/list", params: {} };

try {
  const [admin] = await db.query("INSERT INTO admins (email, name, password_hash) VALUES (?, 'MCP Test', 'none')", [`mcp-test-${run}@example.invalid`]);
  adminId = admin.insertId;
  await db.query("INSERT INTO sessions (token_hash, admin_id, expires_at) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL 1 HOUR)", [sha(session), adminId]);

  console.log("Discovery and refusals");

  await check("a request without a token gets 401 with the sign-in pointer", async () => {
    const response = await post(PING);
    assert.equal(response.status, 401);
    const challenge = response.headers.get("www-authenticate");
    assert.ok(challenge.includes(`resource_metadata="${BASE}/.well-known/oauth-protected-resource/mcp"`), challenge);
    assert.ok(challenge.includes('scope="posts:read posts:write posts:publish"'), challenge);
  });

  await check("GET without a token is refused too", async () => assert.equal((await fetch(MCP)).status, 401));

  await check("an invented token, and a token in the address, are refused", async () => {
    assert.equal((await post(PING, { Authorization: `Bearer pryon_at_${"a".repeat(43)}` })).status, 401);
    assert.equal((await fetch(`${MCP}?access_token=abc`, { method: "POST" })).status, 401);
  });

  await check("a browser request from another website is refused", async () => {
    assert.equal((await post(PING, { Origin: "https://evil.example" })).status, 403);
  });

  await check("both discovery documents are correct", async () => {
    for (const path of ["/.well-known/oauth-protected-resource", "/.well-known/oauth-protected-resource/mcp"]) {
      const resource = await (await fetch(BASE + path)).json();
      assert.equal(resource.resource, MCP);
      assert.deepEqual(resource.authorization_servers, [BASE]);
    }
    const server = await (await fetch(`${BASE}/.well-known/oauth-authorization-server`)).json();
    assert.equal(server.issuer, BASE);
    assert.equal(server.client_id_metadata_document_supported, true);
    assert.deepEqual(server.code_challenge_methods_supported, ["S256"]);
    assert.deepEqual(server.token_endpoint_auth_methods_supported, ["none"]);
    assert.equal(server.registration_endpoint, undefined);
  });

  console.log("Sign-in");

  await check("an unknown client or redirect address gets no redirect", async () => {
    for (const bad of [
      { id: "https://evil.example/client.json", redirect: CLAUDE.redirect },
      { id: CLAUDE.id, redirect: "https://evil.example/callback" },
      { id: CLAUDE.id, redirect: `${CLAUDE.redirect}/x` },
      { id: CODE_CLIENT.id, redirect: "http://localhost.evil.example/callback" },
    ]) {
      const response = await fetch(authorizeUrl(bad).url, { headers: { cookie }, redirect: "manual" });
      assert.equal(response.status, 200);
      assert.ok((await response.text()).includes("Cannot connect"));
    }
  });

  await check("a request without PKCE is sent back with an error", async () => {
    const { url } = authorizeUrl(CLAUDE, { code_challenge_method: "plain" });
    const response = await fetch(url, { headers: { cookie }, redirect: "manual" });
    const location = response.headers.get("location") ?? (await response.text());
    assert.ok(location.includes("invalid_request"), "expected invalid_request");
  });

  await check("a signed-out visitor is sent to the sign-in page", async () => {
    const response = await fetch(authorizeUrl(CLAUDE).url, { redirect: "manual" });
    const target = response.headers.get("location") ?? (await response.text());
    assert.ok(target.includes("/admin/login?next="), "expected a redirect to the login page");
  });

  await check("the consent screen cannot be framed", async () => {
    const response = await fetch(authorizeUrl(CLAUDE).url, { headers: { cookie } });
    assert.equal(response.headers.get("x-frame-options"), "DENY");
    assert.match(response.headers.get("content-security-policy"), /frame-ancestors 'none'/);
  });

  await check("a consent form posted from another website does nothing", async () => {
    const response = await consent(authorizeUrl(CLAUDE).url, { origin: "https://evil.example" });
    assert.ok(!(response.headers.get("location") ?? "").includes("code="));
    const [grants] = await db.query("SELECT id FROM oauth_grants WHERE admin_id = ?", [adminId]);
    assert.equal(grants.length, 0);
  });

  await check("Cancel returns access_denied", async () => {
    const response = await consent(authorizeUrl(CLAUDE).url, { decision: "deny" });
    const back = new URL(response.headers.get("location"));
    assert.equal(back.searchParams.get("error"), "access_denied");
    assert.equal(back.searchParams.get("code"), null);
  });

  let tokens;
  await check("Allow returns a code with state and issuer, and it needs the right verifier", async () => {
    const { back, exchange } = await connect();
    assert.equal(back.origin + back.pathname, CLAUDE.redirect);
    assert.equal(back.searchParams.get("state"), `state-${run}`);
    assert.equal(back.searchParams.get("iss"), BASE);
    assert.equal((await token({ ...exchange, code_verifier: "x".repeat(43) })).body.error, "invalid_grant");
    assert.equal((await token({ ...exchange, client_id: CODE_CLIENT.id })).body.error, "invalid_grant");
    const response = await token(exchange);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.body.expires_in, 3600);
    tokens = response.body;
  });

  await check("a code used twice cancels the connection", async () => {
    const { exchange } = await connect();
    const first = (await token(exchange)).body;
    assert.equal((await token(exchange)).body.error, "invalid_grant");
    assert.equal((await post(PING, { Authorization: `Bearer ${first.access_token}` })).status, 401);
  });

  await check("Claude Code may use any port on this computer", async () => {
    const own = await signIn(CODE_CLIENT);
    assert.ok(own.access_token);
  });

  await check("tokens are stored only as hashes", async () => {
    const [found] = await db.query("SELECT 1 FROM oauth_tokens WHERE token_hash IN (?, ?)", [tokens.access_token, tokens.refresh_token]);
    assert.equal(found.length, 0);
  });

  console.log("Tools");

  const claude = await mcpClient(tokens.access_token);
  const slug = `mcp-test-${run}`;
  let id;

  await check("the current protocol and the 2025 one both list six tools", async () => {
    const legacy = await mcpClient(tokens.access_token, "legacy");
    for (const client of [claude, legacy]) {
      const names = (await client.listTools()).tools.map((t) => t.name).sort();
      assert.deepEqual(names, ["create_post", "get_post", "list_posts", "publish_post", "unpublish_post", "update_post"]);
    }
    assert.equal(claude.getProtocolEra(), "modern");
    assert.equal(legacy.getProtocolEra(), "legacy");
    await legacy.close();
  });

  await check("a new post is a draft, cleaned, and not on the website", async () => {
    const { data, error } = await call(claude, "create_post", {
      title: `MCP test ${run}`,
      content: '<h2>Hello</h2><p onclick="steal()">Body text.</p><script>alert(1)</script><a href="javascript:alert(2)">bad</a>',
      answer: "A short answer.",
      tags: ["SEO Basics"],
    });
    assert.equal(error, null);
    id = data.id;
    posts.push(id);
    assert.equal(data.state, "draft");
    assert.equal(data.url, null);
    const stored = (await call(claude, "get_post", { id })).data;
    assert.ok(!/script|onclick|javascript:/i.test(stored.content), stored.content);
    assert.equal(stored.author, "MCP Test");
    assert.deepEqual(stored.tags, ["seo-basics"]);
    assert.equal((await fetch(`${BASE}/blog/${slug}`)).status, 404);
  });

  await check("outside images are refused", async () => {
    const { error } = await call(claude, "update_post", { id, content: '<p>x</p><img src="https://tracker.example/p.png" alt="">' });
    assert.match(error, /media/);
    const protocolRelative = await call(claude, "update_post", { id, content: '<img src="//tracker.example/p.png" alt="">' });
    assert.match(protocolRelative.error, /media/);
    const disguised = await call(claude, "update_post", { id, content: `<img alt='> src="/media/a.webp"' src="https://tracker.example/p.png">` });
    assert.match(disguised.error, /media/);
  });

  await check("bad input is refused", async () => {
    const result = await claude.callTool({ name: "create_post", arguments: { title: "", content: "<p>x</p>" } });
    assert.equal(result.isError, true);
    const taken = await call(claude, "create_post", { title: "Other", slug, content: "<p>x</p>" });
    assert.match(taken.error, /already uses/);
  });

  await check("publishing puts it on the website", async () => {
    const { data, error } = await call(claude, "publish_post", { id });
    assert.equal(error, null);
    assert.equal(data.state, "published");
    assert.equal(data.url, `${BASE}/blog/${slug}`);
    const page = await fetch(data.url);
    assert.equal(page.status, 200);
    assert.ok((await page.text()).includes(`MCP test ${run}`));
  });

  await check("editing keeps the address and the other fields", async () => {
    const { data } = await call(claude, "update_post", { id, title: `MCP test ${run} edited` });
    assert.equal(data.slug, slug);
    const stored = (await call(claude, "get_post", { id })).data;
    assert.equal(stored.answer, "A short answer.");
    assert.ok((await (await fetch(data.url)).text()).includes("edited"));
  });

  await check("unpublishing takes it down, and scheduling keeps it hidden", async () => {
    assert.equal((await call(claude, "unpublish_post", { id })).data.state, "draft");
    assert.equal((await fetch(`${BASE}/blog/${slug}`)).status, 404);
    const later = new Date(Date.now() + 86_400_000).toISOString();
    assert.equal((await call(claude, "publish_post", { id, publish_at: later })).data.state, "scheduled");
    assert.equal((await fetch(`${BASE}/blog/${slug}`)).status, 404);
  });

  await check("publishing a scheduled post without a date puts it live now", async () => {
    const { data } = await call(claude, "publish_post", { id });
    assert.equal(data.state, "published");
    assert.equal((await fetch(`${BASE}/blog/${slug}`)).status, 200);
  });

  await check("changes are logged", async () => {
    const [entries] = await db.query("SELECT action FROM mcp_log WHERE post_id = ? ORDER BY id", [id]);
    assert.deepEqual(
      entries.map((e) => e.action),
      ["created draft", "published", "edited live post", "unpublished", "scheduled", "published"],
    );
  });

  await check("a drafts-only connection cannot publish or touch a live post", async () => {
    const limited = await signIn(CLAUDE, { grant: ["posts:write"] });
    assert.equal(limited.scope, "posts:read posts:write");
    const client = await mcpClient(limited.access_token);
    const names = (await client.listTools()).tools.map((t) => t.name);
    assert.ok(!names.includes("publish_post") && !names.includes("unpublish_post"));
    await assert.rejects(async () => {
      const result = await client.callTool({ name: "publish_post", arguments: { id } });
      if (result.isError) throw new Error(result.content[0].text);
    });
    assert.match((await call(client, "update_post", { id, title: "no" })).error, /only edit drafts/);
  });

  await check("a connection cannot be given more than it asked for", async () => {
    const narrow = await signIn(CLAUDE, { ask: { scope: "posts:read" }, grant: ["posts:write", "posts:publish"] });
    assert.equal(narrow.scope, "posts:read");
  });

  console.log("Refreshing and disconnecting");

  await check("refreshing gives new tokens, and reusing the old one cancels everything", async () => {
    const refresh = { grant_type: "refresh_token", client_id: CLAUDE.id, refresh_token: tokens.refresh_token, resource: MCP };
    const next = (await token(refresh)).body;
    assert.ok(next.access_token && next.refresh_token !== tokens.refresh_token);
    assert.equal((await post(PING, { Authorization: `Bearer ${tokens.refresh_token}` })).status, 401);
    assert.equal((await token(refresh)).body.error, "invalid_grant");
    assert.equal((await post(PING, { Authorization: `Bearer ${next.access_token}` })).status, 401);
    assert.equal((await token({ ...refresh, refresh_token: next.refresh_token })).body.error, "invalid_grant");
  });

  await check("an expired or disconnected token stops working at once", async () => {
    const fresh = await signIn(CLAUDE);
    const auth = { Authorization: `Bearer ${fresh.access_token}` };
    await db.query("UPDATE oauth_tokens SET expires_at = UTC_TIMESTAMP() - INTERVAL 1 MINUTE WHERE token_hash = ?", [sha(fresh.access_token)]);
    assert.equal((await post(PING, auth)).status, 401);
    const other = await signIn(CLAUDE);
    await db.query("UPDATE oauth_grants SET revoked_at = UTC_TIMESTAMP() WHERE admin_id = ?", [adminId]);
    assert.equal((await post(PING, { Authorization: `Bearer ${other.access_token}` })).status, 401);
  });

  await check("publishing is limited per day", async () => {
    const fresh = await signIn(CLAUDE);
    const client = await mcpClient(fresh.access_token);
    let refused = null;
    for (let i = 0; i < 12 && !refused; i++) {
      refused = (await call(client, i % 2 ? "unpublish_post" : "publish_post", { id })).error;
    }
    assert.match(refused ?? "", /limit/);
  });

  console.log(`\nAll ${passed} checks passed.`);
} finally {
  if (posts.length) await db.query("DELETE FROM posts WHERE id IN (?)", [posts]);
  if (adminId) {
    const [grants] = await db.query("SELECT id FROM oauth_grants WHERE admin_id = ?", [adminId]);
    for (const { id } of grants) await db.query("DELETE FROM rate_hits WHERE bucket LIKE ?", [`mcp:%:${id}`]);
    await db.query("DELETE FROM admins WHERE id = ?", [adminId]); // removes sessions, connections and log too
  }
  await db.query("DELETE FROM rate_hits WHERE bucket LIKE 'oauth:token:%'");
  await db.end();
}
