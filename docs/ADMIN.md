# Admin panel

Lives at `/admin`. It stores enquiries, sends the notification emails and runs the blog.

## First run on your computer

```bash
docker compose up -d                                   # MySQL and a mail catcher
cp .env.example .env.local                             # then set APP_SECRET
npm run db:migrate                                     # creates the tables
npm run admin:create -- you@example.com "Your Name"    # asks for a password
npm run dev
```

Open <http://localhost:3000/admin>. With the settings above, emails are not delivered to anyone: read them at <http://127.0.0.1:8025> (set the SMTP server to `127.0.0.1`, port `1025`, security `None`).

`npm run admin:create` with an existing email resets that password.

## Leads

Every enquiry is saved before the email is sent, so a mail problem never loses one.

- Open a lead to set its status (new, contacted, qualified, won, lost, spam) and keep a private note.
- **Email** shows whether the notification went out. If it failed, the reason is shown with **Send again**.
- **Export CSV** downloads the list (the status filter applies).

## Email settings

Add your mail provider's SMTP server, choose who receives notifications, save, then **Send test**. The password is stored encrypted with `APP_SECRET`. The optional confirmation to the visitor contains only your own wording.

## Writing a post

| Field | What it does |
|---|---|
| Title, web address | The headline and the URL. Changing the address of a published post redirects the old one. |
| Short answer | Two or three sentences answering the post's main question. Shown first; this is what AI answers tend to quote. |
| Editor | Headings, lists, links and images. Add a description to each image. |
| Key takeaways | One point per line. |
| Questions and answers | Shown at the end and marked up as FAQ data. |
| Summary, search title, meta description | What appears on the blog page and in search results. |
| Cover image | Also used when the post is shared (a 1200×630 copy is made). |
| Publish date | A future date schedules the post. |

The **SEO and AEO check** beside the form is advice; it never blocks publishing. **Save draft** keeps a post private, and **Preview** shows the saved version to signed-in admins only.

## What is done for you on each published post

- Title, description, canonical address, Open Graph and Twitter cards.
- Structured data: `BlogPosting`, `BreadcrumbList`, and `FAQPage` when there are questions.
- One `H1`, heading anchors with a table of contents, author, published and updated dates.
- Added to `sitemap.xml`, the RSS feed (`/blog/rss.xml`) and `llms.txt`.
- Shown on the blog, on its tag pages and in "From the blog" on the home page.

Pages refresh as soon as you save. A scheduled post appears within five minutes of its time.

## Claude access

**Claude access** connects Claude (web, desktop, phone) so it can write and publish posts for you. Setup and limits are in [MCP.md](MCP.md). It lists connections, lets you disconnect them, and shows what Claude changed.

## Security notes

- Passwords are hashed with scrypt; sessions last seven days and can be revoked.
- Repeated wrong passwords are blocked for 15 minutes; enquiries are limited to five per visitor per ten minutes.
- Post content and uploaded images are cleaned on the server. SVG uploads are refused.
- Claude connections use OAuth: short-lived tokens, stored only as hashes, cancelled when you change your password.
