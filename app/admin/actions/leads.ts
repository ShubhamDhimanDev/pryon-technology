"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { deleteLead, getLead, setDelivery, updateLead } from "@/lib/server/leads";
import { notifyNewLead } from "@/lib/server/mail";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/lead";

export async function saveLead(id: number, form: FormData) {
  await requireAdmin();
  const status = String(form.get("status")) as LeadStatus;
  if (!LEAD_STATUSES.includes(status)) return;
  await updateLead(id, status, String(form.get("note") ?? "").slice(0, 3000));
  revalidatePath("/admin", "layout");
}

export async function removeLead(id: number) {
  await requireAdmin();
  await deleteLead(id);
  redirect("/admin/leads");
}

export async function resendLeadEmail(id: number) {
  await requireAdmin();
  const lead = await getLead(id);
  if (!lead) return;
  await setDelivery(id, await notifyNewLead({ ...lead, notes: lead.message }, id));
  revalidatePath("/admin", "layout");
}
