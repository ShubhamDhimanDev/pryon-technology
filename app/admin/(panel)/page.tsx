import Link from "next/link";
import { Badge, button, Card, dateTime, Notice, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { leadStats, listLeads } from "@/lib/server/leads";
import { postStats } from "@/lib/server/posts";
import { getEmailSettings } from "@/lib/server/settings";

export default async function Dashboard() {
  await requireAdmin();
  const [leads, posts, recent, email] = await Promise.all([leadStats(), postStats(), listLeads({ size: 6 }), getEmailSettings()]);

  const stats = [
    { label: "New leads", value: leads.fresh, href: "/admin/leads?status=new" },
    { label: "Leads this week", value: leads.week, href: "/admin/leads" },
    { label: "All leads", value: leads.total, href: "/admin/leads" },
    { label: "Published posts", value: posts.published, href: "/admin/posts" },
  ];

  return (
    <>
      <PageTitle title="Dashboard">
        <Link href="/admin/posts/new" className={button}>
          Write a post
        </Link>
      </PageTitle>

      <div className="mb-6 space-y-2">
        {email.notify && !email.host && (
          <Notice tone="error">
            Email is not set up, so you are not notified about new leads.{" "}
            <Link href="/admin/settings" className="underline">
              Add your SMTP server
            </Link>
            .
          </Notice>
        )}
        {leads.failed > 0 && (
          <Notice tone="error">
            {leads.failed} notification {leads.failed === 1 ? "email has" : "emails have"} failed. The leads are saved; open one to send it
            again.
          </Notice>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-2xl border border-line bg-white p-5 transition-colors hover:border-navy">
            <p className="text-sm text-slate">{s.label}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{s.value}</p>
          </Link>
        ))}
      </div>

      <Card title="Latest enquiries" className="mt-6">
        {recent.items.length === 0 ? (
          <p className="text-sm text-slate">No enquiries yet. They will appear here as soon as someone uses the form.</p>
        ) : (
          <ul className="divide-y divide-line">
            {recent.items.map((l) => (
              <li key={l.id}>
                <Link href={`/admin/leads/${l.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-sm hover:text-blue">
                  <span className="font-semibold">{l.name}</span>
                  <span className="text-slate">{l.company || l.email}</span>
                  <span className="ml-auto text-xs text-slate">{dateTime(l.created_at)}</span>
                  <Badge value={l.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
