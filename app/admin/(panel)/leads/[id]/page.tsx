import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { removeLead, resendLeadEmail, saveLead } from "../../../actions/leads";
import { ConfirmButton } from "@/components/admin/forms";
import { Badge, button, Card, danger, dateTime, Field, ghost, input, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { getLead } from "@/lib/server/leads";
import { LEAD_STATUSES } from "@/lib/lead";

export const metadata: Metadata = { title: "Lead" };

export default async function LeadPage({ params }: PageProps<"/admin/leads/[id]">) {
  await requireAdmin();
  const lead = await getLead(Number((await params).id) || 0);
  if (!lead) notFound();

  const rows: [string, ReactNode][] = [
    [
      "Email",
      <a key="e" href={`mailto:${lead.email}`} className="text-blue underline">
        {lead.email}
      </a>,
    ],
    [
      "Phone",
      <a key="p" href={`tel:${lead.phone.replace(/[^+\d]/g, "")}`} className="text-blue underline">
        {lead.phone}
      </a>,
    ],
    ["Company", lead.company || "—"],
    ["Services", lead.services.join(", ") || "—"],
    ["Budget", lead.budget || "—"],
    ["Came from", lead.source || "Direct"],
    ["Received", dateTime(lead.created_at)],
  ];

  return (
    <>
      <PageTitle title={lead.name}>
        <Link href="/admin/leads" className={ghost}>
          All leads
        </Link>
        <a href={`mailto:${lead.email}?subject=${encodeURIComponent("Your enquiry to Pryon Technologies")}`} className={button}>
          Reply by email
        </a>
      </PageTitle>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card title="Enquiry">
          <p className="whitespace-pre-wrap leading-relaxed">{lead.message}</p>
          <dl className="mt-5 divide-y divide-line border-t border-line text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7rem_1fr] gap-3 py-2.5">
                <dt className="text-slate">{k}</dt>
                <dd className="break-words">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <div className="space-y-4">
          <Card title="Follow-up">
            <form action={saveLead.bind(null, lead.id)} className="space-y-4">
              <Field label="Status" htmlFor="status">
                <select key={lead.status} id="status" name="status" defaultValue={lead.status} className={input + " capitalize"}>
                  {LEAD_STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
              <Field label="Private note" htmlFor="note">
                <textarea key={lead.note} id="note" name="note" rows={4} defaultValue={lead.note ?? ""} className={input} />
              </Field>
              <button type="submit" className={button}>
                Save
              </button>
            </form>
          </Card>

          <Card title="Notification email">
            <p className="flex items-center gap-2 text-sm">
              <Badge value={lead.email_status} />
              {lead.email_status === "off" && <span className="text-slate">Notifications were switched off.</span>}
            </p>
            {lead.email_error && <p className="mt-2 break-words text-xs text-[#b42318]">{lead.email_error}</p>}
            <form action={resendLeadEmail.bind(null, lead.id)} className="mt-4">
              <button type="submit" className={ghost}>
                Send again
              </button>
            </form>
          </Card>

          <ConfirmButton action={removeLead.bind(null, lead.id)} confirm={`Delete the lead from ${lead.name}? This cannot be undone.`} className={danger}>
            Delete this lead
          </ConfirmButton>
        </div>
      </div>
    </>
  );
}
