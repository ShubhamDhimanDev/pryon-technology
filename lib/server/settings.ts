import "server-only";
import { parseJson, rows, run } from "./db";
import { decrypt, encrypt } from "./secrets";
import { SITE } from "@/lib/site";

export type Security = "tls" | "ssl" | "none";

export type EmailSettings = {
  notify: boolean;
  recipients: string[];
  autoReply: boolean;
  autoReplySubject: string;
  autoReplyMessage: string;
  host: string;
  port: number;
  security: Security;
  user: string;
  /** encrypted; empty means "use SMTP_PASS from the environment" */
  passwordEncrypted: string;
  fromAddress: string;
  fromName: string;
};

/** Values used until something is saved in the admin panel. */
function defaults(): EmailSettings {
  const env = process.env;
  return {
    notify: true,
    recipients: [env.LEADS_TO_ADDRESS || SITE.email],
    autoReply: false,
    autoReplySubject: "We have received your enquiry",
    autoReplyMessage: `Hello,\n\nThank you for contacting ${SITE.name}. We have received your enquiry and will reply within one business day.\n\n${SITE.name}`,
    host: env.SMTP_HOST || "",
    port: Number(env.SMTP_PORT || 587),
    security: (env.SMTP_ENCRYPTION as Security) || "tls",
    user: env.SMTP_USER || "",
    passwordEncrypted: "",
    fromAddress: env.SMTP_FROM_ADDRESS || SITE.email,
    fromName: env.SMTP_FROM_NAME || SITE.name,
  };
}

export async function getEmailSettings(): Promise<EmailSettings> {
  const [row] = await rows<{ value: unknown }>("SELECT value FROM settings WHERE name = 'email'");
  return { ...defaults(), ...parseJson<Partial<EmailSettings>>(row?.value, {}) };
}

export async function saveEmailSettings(next: Omit<EmailSettings, "passwordEncrypted">, password: string | null) {
  const current = await getEmailSettings();
  // an empty password box keeps the saved one; null removes it
  const passwordEncrypted = password === null ? "" : password ? encrypt(password) : current.passwordEncrypted;
  await run("INSERT INTO settings (name, value) VALUES ('email', ?) ON DUPLICATE KEY UPDATE value = VALUES(value)", [
    JSON.stringify({ ...next, passwordEncrypted }),
  ]);
}

export function smtpPassword(settings: EmailSettings): string {
  return settings.passwordEncrypted ? decrypt(settings.passwordEncrypted) : process.env.SMTP_PASS || "";
}
