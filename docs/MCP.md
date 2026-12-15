# Posting from Claude

Claude can write, edit and publish blog posts on this site, from the web, the desktop app or the phone app. Why it is built this way, and the security reasoning, is in [MCP-PLAN.md](MCP-PLAN.md).

## Set up (once)

1. Deploy the site as in [DEPLOY.md](DEPLOY.md) and run `npm run db:migrate` (it adds the tables for Claude access).
2. Check `NEXT_PUBLIC_SITE_URL` is the real public address, with `https`. Claude's sign-in is tied to it. Rebuild after changing it.
3. Sign in to `/admin` and open **Claude access**. It shows the address to give Claude, for example `https://pryon.in/mcp`.
4. In Claude on the web or desktop: **Settings, Connectors, Add custom connector**. Enter that address and leave the sign-in options as Claude detects them (OAuth, Claude's own client). Choose **Connect**.
5. A page on your site opens. Sign in as admin, choose what Claude may do, and press **Allow**.

The connector then appears in the phone app on the same Claude account. Team and Enterprise plans need an Owner to add it. The Free plan allows one custom connector.

## Using it

Just ask, in any chat where the connector is switched on (the **+** menu):

- "Write a blog post about why small shops need a fast website, and save it as a draft."
- "Show me the draft." Claude returns the preview address, which works while you are signed in to the admin panel.
- "Looks good, publish it." Or "Schedule it for Monday 10am IST."
- "Change the title of the post about Shopify migrations."

What Claude can do:

| Tool | Needs permission | What it does |
|---|---|---|
| `list_posts`, `get_post` | read | Look at posts, including drafts |
| `create_post` | write | Save a new **draft** |
| `update_post` | write (publish, for a live post) | Edit fields; leave the rest alone |
| `publish_post` | publish | Put a draft live now or at a set time |
| `unpublish_post` | publish | Take a post off the site (it becomes a draft) |

Claude cannot delete posts, upload images, or see enquiries and email settings. Add cover images in the admin panel.

## Staying in control

- On the consent page you can untick **Publish**. Claude then only writes drafts and you publish in the admin panel.
- In Claude, open the connector's page and keep `publish_post` and `update_post` on "needs approval". Do not choose **Always allow** for them. You will see what it is about to publish.
- **Claude access** in the admin panel lists connections (with last use), and what Claude changed. **Disconnect** works at once.
- Changing your password disconnects every Claude connection.
- A connection ends after 90 days; Claude asks you to sign in again.
- Limits per connection: 120 requests a minute, 30 edits an hour, 10 publish actions a day.

## On the server

nginx needs nothing beyond [DEPLOY.md](DEPLOY.md), provided `/` is passed to the app, so `/mcp`, `/oauth/*` and `/.well-known/*` all reach it. If a firewall or bot filter sits in front of the site, allow [Anthropic's outbound addresses](https://platform.claude.com/docs/en/api/ip-addresses): Claude connects from them, and it also reads the two `/.well-known/` pages.

Everything else is in the database; there are no new environment variables.

## Checking it works

Against a copy on your own computer (it uses a local database and removes what it creates):

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3100 npm run build
NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next start -p 3100
npm run mcp:test -- http://localhost:3100
```

## If it does not connect

- **"Couldn't reach the MCP server"**: open `https://<your-site>/.well-known/oauth-protected-resource/mcp` in a browser. It must show JSON whose `resource` is exactly the address you entered. If not, `NEXT_PUBLIC_SITE_URL` is wrong or the site was not rebuilt.
- **"Authorization failed"** after signing in: usually the site address, or a firewall blocking Anthropic.
- **Asked to sign in again and again**: the connection was cancelled, either by you, by a password change, or because a refresh token was used twice. Connect again.
- Check **Claude access** to see whether the connection exists.

## Changing who may connect

Only Claude's two published client IDs are accepted, with their exact redirect addresses (`lib/server/oauth/config.ts`). If Anthropic changes them, update that file from [Claude's connector documentation](https://claude.com/docs/connectors/building/authentication).
