"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/server/auth";
import { reason, sendTestMail } from "@/lib/server/mail";
import { saveEmailSettings } from "@/lib/server/settings";
import type { FormState } from "./auth";

const email = z.email();
const oneLine = (max: number) => z.string().trim().max(max).transform((v) => v.replace(/[\r\n]+/g, " "));

const schema = z.object({
  notify: z.boolean(),
  recipients: z.array(email).max(10),
  autoReply: z.boolean(),
  autoReplySubject: oneLine(200),
  autoReplyMessage: z.string().trim().max(3000),
  host: oneLine(190),
  port: z.coerce.number().int().min(1).max(65535),
  security: z.enum(["tls", "ssl", "none"]),
  user: oneLine(190),
  fromAddress: email,
  fromName: oneLine(120),
});

export async function saveEmail(_state: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const text = (name: string) => String(form.get(name) ?? "");
  const parsed = schema.safeParse({
    notify: form.get("notify") === "on",
    recipients: text("recipients").split(/[\s,;]+/).filter(Boolean),
    autoReply: form.get("autoReply") === "on",
    autoReplySubject: text("autoReplySubject"),
    autoReplyMessage: text("autoReplyMessage"),
    host: text("host"),
    port: text("port"),
    security: text("security"),
    user: text("user"),
    fromAddress: text("fromAddress").trim(),
    fromName: text("fromName"),
  });
  if (!parsed.success) {
    const field = String(parsed.error.issues[0].path[0]);
    return { error: field === "recipients" ? "Check the recipient email addresses." : `Check the “${field}” field.` };
  }
  if (parsed.data.notify && !parsed.data.recipients.length) return { error: "Add at least one recipient, or switch notifications off." };

  try {
    await saveEmailSettings(parsed.data, form.get("removePassword") === "on" ? null : text("password"));
  } catch (error) {
    return { error: reason(error) };
  }
  revalidatePath("/admin", "layout");
  return { ok: "Settings saved." };
}

export async function sendTest(_state: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const to = String(form.get("to") || admin.email).trim();
  if (!email.safeParse(to).success) return { error: "Enter a valid email address." };
  try {
    await sendTestMail(to);
    return { ok: `Test email sent to ${to}.` };
  } catch (error) {
    return { error: `The test failed: ${reason(error)}` };
  }
}
