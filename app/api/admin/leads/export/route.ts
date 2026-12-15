import { getAdmin } from "@/lib/server/auth";
import { allLeads } from "@/lib/server/leads";
import { LEAD_STATUSES } from "@/lib/lead";

/** Quotes a CSV cell, and stops spreadsheets from running a cell that starts like a formula. */
const cell = (value: unknown) => {
  let text = String(value ?? "");
  // a plain phone number such as "+91 98765 43210" is safe and should stay as typed
  if (/^[=+\-@\t\r]/.test(text) && !/^\+[\d\s()-]+$/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

export async function GET(request: Request) {
  if (!(await getAdmin())) return new Response("Please sign in.", { status: 401 });

  const status = new URL(request.url).searchParams.get("status") ?? "";
  const leads = await allLeads(LEAD_STATUSES.includes(status as never) ? status : undefined);
  const header = ["Received (UTC)", "Name", "Company", "Phone", "Email", "Services", "Budget", "Message", "Status", "Note", "Came from"];
  const lines = leads.map((l) =>
    [l.created_at.toISOString(), l.name, l.company, l.phone, l.email, l.services.join("; "), l.budget, l.message, l.status, l.note, l.source]
      .map(cell)
      .join(","),
  );

  return new Response("﻿" + [header.map(cell).join(","), ...lines].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pryon-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
