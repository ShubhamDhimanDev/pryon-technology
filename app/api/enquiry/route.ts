import { after } from "next/server";
import { z } from "zod";
import { createLead, setDelivery } from "@/lib/server/leads";
import { notifyNewLead, reason } from "@/lib/server/mail";
import { addHit, countHits } from "@/lib/server/rate-limit";
import { clientIp, sameOrigin } from "@/lib/server/request";

/* The website enquiry form. Responds { ok, message }. */

const clean = (max: number) =>
  z
    .string()
    .transform((v) => v.replace(/\s+/g, " ").trim())
    .pipe(z.string().max(max));

const schema = z.object({
  name: clean(120).pipe(z.string().min(1)),
  company: clean(160).default(""),
  phone: clean(40).pipe(z.string().min(1)),
  email: z.string().trim().max(190).pipe(z.email()),
  budget: clean(80).default(""),
  notes: z.string().trim().min(1).max(3000),
  services: z.array(clean(80)).max(10).default([]),
  source: clean(255).default(""),
});

const reply = (ok: boolean, message: string, status = 200) => Response.json({ ok, message }, { status });

export async function POST(request: Request) {
  if (!sameOrigin(request.headers)) return reply(false, "Request not allowed.", 403);

  const body = await request.text();
  if (body.length > 20_000) return reply(false, "That message is too long.", 413);
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(body);
  } catch {
    return reply(false, "Please check the form and try again.", 400);
  }

  // Honeypot: people never see this field. Pretend success to bots.
  if (typeof data?.website === "string" && data.website.trim()) return reply(true, "Enquiry submitted successfully.");

  const parsed = schema.safeParse(data);
  if (!parsed.success) return reply(false, "Please fill all required fields correctly.", 422);
  const lead = parsed.data;
  const ip = clientIp(request.headers);

  let id: number | null = null;
  try {
    const bucket = `enquiry:${ip}`;
    if ((await countHits(bucket, 600)) >= 5) return reply(false, "Too many requests. Please try again in a few minutes.", 429);
    await addHit(bucket);
    id = await createLead(lead, ip);
  } catch (error) {
    console.error("[enquiry] could not save the lead:", reason(error));
  }

  if (id !== null) {
    const saved = id;
    // answer the visitor first; the email goes out afterwards
    after(async () => setDelivery(saved, await notifyNewLead(lead, saved)));
    return reply(true, "Enquiry submitted successfully.");
  }

  // the database is unavailable: email is the only copy, so wait to be sure it left
  const delivery = await notifyNewLead(lead);
  return delivery.status === "sent"
    ? reply(true, "Enquiry submitted successfully.")
    : reply(false, "Unable to send your enquiry right now. Please try again later.", 500);
}
