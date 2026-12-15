import type { Metadata } from "next";
import Link from "next/link";
import { Badge, button, Card, dateTime, ghost, input, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { listLeads } from "@/lib/server/leads";
import { LEAD_STATUSES } from "@/lib/lead";

export const metadata: Metadata = { title: "Leads" };

export default async function LeadsPage({ searchParams }: PageProps<"/admin/leads">) {
  await requireAdmin();
  const query = await searchParams;
  const status = LEAD_STATUSES.includes(query.status as never) ? String(query.status) : "";
  const search = String(query.q ?? "").slice(0, 100);
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const { items, total, pages } = await listLeads({ status, search, page });

  const url = (next: Record<string, string | number>) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries({ status, q: search, ...next })) if (v) params.set(k, String(v));
    return `/admin/leads?${params}`;
  };

  return (
    <>
      <PageTitle title="Leads">
        <a href={`/api/admin/leads/export${status ? `?status=${status}` : ""}`} className={ghost}>
          Export CSV
        </a>
      </PageTitle>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {["", ...LEAD_STATUSES].map((s) => (
          <Link
            key={s || "all"}
            href={url({ status: s, page: 1 })}
            className={"rounded-full px-3.5 py-1.5 text-sm font-medium capitalize " + (s === status ? "bg-navy text-white" : "bg-white text-slate hover:text-navy")}
          >
            {s || "all"}
          </Link>
        ))}
        <form className="ml-auto flex gap-2" role="search">
          {status && <input type="hidden" name="status" value={status} />}
          <label htmlFor="q" className="sr-only">
            Search leads
          </label>
          <input id="q" name="q" defaultValue={search} placeholder="Search name, email, phone" className={input + " w-56"} />
          <button type="submit" className={button}>
            Search
          </button>
        </form>
      </div>

      <Card className="overflow-x-auto !p-0">
        {items.length === 0 ? (
          <p className="p-6 text-sm text-slate">No leads match.</p>
        ) : (
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-slate">
              <tr>
                {["Name", "Contact", "Services", "Received", "Email", "Status"].map((h) => (
                  <th key={h} className="px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((l) => (
                <tr key={l.id} className="align-top hover:bg-mist/60">
                  <td className="px-4 py-3">
                    <Link href={`/admin/leads/${l.id}`} className="font-semibold text-blue hover:underline">
                      {l.name}
                    </Link>
                    <span className="block text-slate">{l.company}</span>
                  </td>
                  <td className="px-4 py-3">
                    {l.email}
                    <span className="block text-slate">{l.phone}</span>
                  </td>
                  <td className="max-w-56 px-4 py-3 text-slate">{l.services.join(", ") || "—"}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate">{dateTime(l.created_at)}</td>
                  <td className="px-4 py-3">
                    <Badge value={l.email_status} />
                  </td>
                  <td className="px-4 py-3">
                    <Badge value={l.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <div className="mt-4 flex items-center justify-between text-sm text-slate">
        <span>
          {total} {total === 1 ? "lead" : "leads"}
        </span>
        <span className="flex gap-3">
          {page > 1 && <Link href={url({ page: page - 1 })}>Previous</Link>}
          <span>
            Page {page} of {pages}
          </span>
          {page < pages && <Link href={url({ page: page + 1 })}>Next</Link>}
        </span>
      </div>
    </>
  );
}
