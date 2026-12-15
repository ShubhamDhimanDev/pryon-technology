# MCP server: security research and plan

Goal: the site owner tells Claude, on any device, to write and publish a blog post on the Pryon site.

## 1. What has to be true for Claude on a phone

Claude reaches a custom connector from Anthropic's servers, so the MCP server must be **remote**: a public HTTPS address speaking Streamable HTTP. A local (stdio) server would only work on one computer. A connector added once to a Claude account is available on web, desktop and mobile.

## 2. Security research

Sources, read in December 2026:

- MCP specification 2026-07-28: [authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), [security considerations](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/security-considerations), [client registration](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/client-registration), [Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [MCP security best practices](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices)
- Claude: [connector authentication](https://claude.com/docs/connectors/building/authentication), [adding a custom connector](https://claude.com/docs/connectors/custom/add-unlisted)

| Risk | What goes wrong | How this server handles it |
|---|---|---|
| No or weak authentication | Anyone who finds the URL can post | OAuth 2.1 on every request. The only way to get a token is to sign in as an admin and approve. |
| Token passthrough, wrong audience | A token meant for another service is accepted | Tokens are random strings issued by this site, stored as hashes, bound to `<site>/mcp`, and checked on every call. |
| Token theft | A leaked token gives lasting access | Access tokens last 1 hour. Refresh tokens rotate; reusing an old one cancels the connection. Every connection ends after 90 days. |
| Code interception | Someone else redeems the sign-in code | PKCE (S256) required. Codes last 5 minutes and work once. |
| Malicious client, open redirect, confused deputy | The code is sent to an attacker | Only Claude's two published client IDs are accepted, with exact redirect addresses. No open registration. Consent is asked every time. |
| SSRF | The server is tricked into calling internal addresses | Client IDs are pinned in code, so sign-in fetches nothing. The one tool that fetches a link, `upload_image`, goes through `lib/server/net-guard.ts`: https and port 443 only, no IP addresses or logins, every DNS answer must be a public address and is the one connected to, each redirect is re-checked, 8 MB and 15 s caps, nothing sent along, and no detail returned. |
| Prompt injection with publish rights | Text Claude reads talks it into publishing something | No tool reads enquiries, settings or anything written by the public. Publishing is a separate permission and separate tools. No delete tool. |
| Stored XSS | A post carries a script | The same server-side sanitiser as the editor. Images must be ones uploaded to this site. |
| Runaway agent | Hundreds of posts | Per-connection limits on calls, writes and publishes. |
| Clickjacking, CSRF on consent | A hidden frame clicks "Allow" | The sign-in pages cannot be framed; consent is a same-origin form protected by the framework's origin check. |
| DNS rebinding, browser-based abuse | A web page calls the endpoint | `Origin` is validated; no cookies are accepted by `/mcp`. |
| Vulnerable or malicious packages | Supply chain | One runtime dependency, the official `@modelcontextprotocol/server`, pinned to an exact version. |
| No trace after an incident | Cannot tell what happened | Every change made through MCP is logged and shown in the admin panel. |

Left to the person using it: keep Claude's approval prompt on for publishing, and read a post before approving it.

## 3. Choices

| Question | Choice | Why |
|---|---|---|
| Separate service or part of the site? | Part of the Next.js app | One deployment, same database and publishing code, no API between two services. |
| Static API key or OAuth? | OAuth | Claude accepts both. A static key is long-lived, shared and pasted by hand. |
| Client registration | Client ID Metadata Documents, pinned | The current spec deprecates Dynamic Client Registration. Pinning Claude's IDs avoids fetching anything. |
| SDK | `@modelcontextprotocol/server` 2.x | Serves the 2026-07-28 protocol and the 2025 one, without sessions. |

## 4. Design

```
Claude ──HTTPS──▶ /mcp                                      (bearer token required)
   │                └─▶ tools ─▶ the same save/publish code as the admin panel
   ├─▶ /.well-known/oauth-protected-resource[/mcp]          (where to sign in)
   ├─▶ /.well-known/oauth-authorization-server              (how to sign in)
   ├─▶ /oauth/authorize   (your browser: admin sign-in, then Allow or Cancel)
   └─▶ /oauth/token       (code or refresh token for new tokens)
```

Permissions: `posts:read`, `posts:write` (create and edit drafts), `posts:publish` (publish, unpublish, edit live posts). The owner can untick the last two when approving.

Tools: `list_posts`, `get_post`, `upload_image`, `create_post` (always a draft), `update_post`, `publish_post` (now or scheduled), `unpublish_post`.

Pictures: `upload_image` takes a public https link or small base64 data and runs it through the same re-encoding as the admin uploader (WebP, metadata removed, pixel cap, no SVG). Posts may only contain pictures that exist on this site, so a post cannot hotlink or carry a tracking pixel.

## 5. Steps

1. Database tables for connections, codes, tokens and the activity log.
2. Move post validation out of the admin form action so both entry points share it.
3. OAuth endpoints and the consent screen; return to it after sign-in.
4. The `/mcp` endpoint and tools.
5. Admin page "Claude access": connector address, connections, disconnect, activity.
6. End-to-end test against a local server, including the refusals.
7. Setup guide ([MCP.md](MCP.md)).

## 6. Not in this version

- **Passing on a photo attached in the chat.** Claude cannot read an attachment's bytes. Use a link, or add it in the admin panel.
- **Deleting posts**, and any access to leads or email settings. Deliberate.
- **Other MCP clients.** Only Claude is accepted; adding one is a short change in `lib/server/oauth/config.ts`.
