import "server-only";
import nodemailer from "nodemailer";
import { getEmailSettings, smtpPassword, type EmailSettings } from "./settings";
import { SITE } from "@/lib/site";
import type { LeadInput } from "@/lib/lead";

type Message = { to: string | string[]; subject: string; text: string; html?: string; replyTo?: { name: string; address: string } };

async function send(settings: EmailSettings, message: Message) {
  if (!settings.host) throw new Error("No SMTP server is set. Add one under Settings.");
  const transport = nodemailer.createTransport({
    host: settings.host,
    port: settings.port,
    secure: settings.security === "ssl",
    requireTLS: settings.security === "tls",
    ignoreTLS: settings.security === "none",
    auth: settings.user ? { user: settings.user, pass: smtpPassword(settings) } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  await transport.sendMail({ from: { name: settings.fromName, address: settings.fromAddress }, ...message });
}

const escape = (value: string) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const reason = (error: unknown) => (error instanceof Error ? error.message : String(error)).slice(0, 500);

export type Delivery = { status: "sent" | "failed" | "off"; error: string };

/** Emails the team about a new enquiry. Never throws: the lead is already saved. */
export async function notifyNewLead(lead: LeadInput, id?: number): Promise<Delivery> {
  try {
    const settings = await getEmailSettings();
    if (!settings.notify || !settings.recipients.length) return { status: "off", error: "" };

    const fields: [string, string][] = [
      ["Name", lead.name],
      ["Company", lead.company || "Not provided"],
      ["Phone", lead.phone],
      ["Email", lead.email],
      ["Services", lead.services.join(", ") || "None selected"],
      ["Budget", lead.budget || "Not provided"],
      ["Project details", lead.notes],
      ["Came from", lead.source || "Direct"],
    ];
    const link = id ? `${SITE.url}/admin/leads/${id}` : "";
    await send(settings, {
      to: settings.recipients,
      replyTo: { name: lead.name, address: lead.email },
      subject: `New enquiry: ${lead.company || lead.name}`,
      text: fields.map(([k, v]) => `${k}: ${v}`).join("\n") + (link ? `\n\nOpen in admin: ${link}` : ""),
      html:
        `<h2 style="font-family:sans-serif;color:#0b1f3a">New enquiry</h2><table style="font-family:sans-serif;font-size:14px;border-collapse:collapse">` +
        fields
          .map(([k, v]) => `<tr><td style="padding:6px 16px 6px 0;color:#536273;vertical-align:top">${k}</td><td style="padding:6px 0;white-space:pre-wrap">${escape(v)}</td></tr>`)
          .join("") +
        `</table>` +
        (link ? `<p style="font-family:sans-serif"><a href="${link}">Open in admin</a></p>` : ""),
    });

    // The confirmation carries only your own wording, never anything the visitor typed,
    // so the form cannot be used to send someone else a message.
    if (settings.autoReply) {
      await send(settings, { to: lead.email, subject: settings.autoReplySubject, text: settings.autoReplyMessage }).catch((error) =>
        console.error("[mail] auto reply failed:", reason(error)),
      );
    }
    return { status: "sent", error: "" };
  } catch (error) {
    console.error("[mail] lead notification failed:", reason(error));
    return { status: "failed", error: reason(error) };
  }
}

export async function sendTestMail(to: string) {
  await send(await getEmailSettings(), {
    to,
    subject: `Test email from ${SITE.name}`,
    text: "Email is set up correctly. New enquiries from the website will be sent this way.",
  });
}
