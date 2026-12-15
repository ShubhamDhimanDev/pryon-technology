import "server-only";
import { parseJson, rows, run } from "./db";
import type { Delivery } from "./mail";
import type { LeadInput, LeadStatus } from "@/lib/lead";

export type Lead = {
  id: number;
  name: string;
  company: string;
  phone: string;
  email: string;
  services: string[];
  budget: string;
  message: string;
  source: string;
  status: LeadStatus;
  note: string | null;
  email_status: "pending" | "sent" | "failed" | "off";
  email_error: string;
  ip: string;
  created_at: Date;
};

const read = (lead: Lead): Lead => ({ ...lead, services: parseJson<string[]>(lead.services, []) });

export async function createLead(lead: LeadInput, ip: string): Promise<number> {
  const result = await run(
    "INSERT INTO leads (name, company, phone, email, services, budget, message, source, ip) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [lead.name, lead.company, lead.phone, lead.email, JSON.stringify(lead.services), lead.budget, lead.notes, lead.source, ip],
  );
  return result.insertId;
}

export async function setDelivery(id: number, delivery: Delivery) {
  await run("UPDATE leads SET email_status = ?, email_error = ? WHERE id = ?", [delivery.status, delivery.error, id]);
}

function filter(status?: string, search?: string) {
  const where: string[] = [];
  const values: unknown[] = [];
  if (status) {
    where.push("status = ?");
    values.push(status);
  }
  if (search) {
    const like = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
    where.push("(name LIKE ? OR company LIKE ? OR email LIKE ? OR phone LIKE ?)");
    values.push(like, like, like, like);
  }
  return { sql: where.length ? "WHERE " + where.join(" AND ") : "", values };
}

export async function listLeads({ status, search, page = 1, size = 20 }: { status?: string; search?: string; page?: number; size?: number }) {
  const { sql, values } = filter(status, search);
  const [count] = await rows<{ n: number }>(`SELECT COUNT(*) AS n FROM leads ${sql}`, values);
  const items = await rows<Lead>(`SELECT * FROM leads ${sql} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`, [
    ...values,
    size,
    (page - 1) * size,
  ]);
  return { items: items.map(read), total: Number(count.n), pages: Math.max(1, Math.ceil(Number(count.n) / size)) };
}

export async function allLeads(status?: string) {
  const { sql, values } = filter(status);
  return (await rows<Lead>(`SELECT * FROM leads ${sql} ORDER BY created_at DESC, id DESC`, values)).map(read);
}

export async function getLead(id: number): Promise<Lead | null> {
  const [lead] = await rows<Lead>("SELECT * FROM leads WHERE id = ?", [id]);
  return lead ? read(lead) : null;
}

export async function updateLead(id: number, status: LeadStatus, note: string) {
  await run("UPDATE leads SET status = ?, note = ? WHERE id = ?", [status, note, id]);
}

export async function deleteLead(id: number) {
  await run("DELETE FROM leads WHERE id = ?", [id]);
}

export async function leadStats() {
  const [row] = await rows<{ total: number; fresh: number; week: number; failed: number }>(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(status = 'new'), 0) AS fresh,
            COALESCE(SUM(created_at > UTC_TIMESTAMP() - INTERVAL 7 DAY), 0) AS week,
            COALESCE(SUM(email_status = 'failed'), 0) AS failed
     FROM leads`,
  );
  return { total: Number(row.total), fresh: Number(row.fresh), week: Number(row.week), failed: Number(row.failed) };
}
