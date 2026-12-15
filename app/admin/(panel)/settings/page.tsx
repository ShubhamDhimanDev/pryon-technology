import type { Metadata } from "next";
import { saveEmail, sendTest } from "../../actions/settings";
import { ActionForm, Submit } from "@/components/admin/forms";
import { button, Card, Field, ghost, input, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { getEmailSettings } from "@/lib/server/settings";

export const metadata: Metadata = { title: "Email settings" };

const check = "mt-0.5 h-4 w-4 accent-blue";

export default async function SettingsPage() {
  const admin = await requireAdmin();
  const s = await getEmailSettings();

  return (
    <>
      <PageTitle title="Email settings" />

      <ActionForm action={saveEmail} className="space-y-4">
        <Card title="Lead notifications">
          <div className="space-y-4">
            <label className="flex gap-3 text-sm font-medium">
              <input type="checkbox" name="notify" defaultChecked={s.notify} className={check} />
              Email us when someone sends an enquiry
            </label>
            <Field label="Send to" htmlFor="recipients" hint="One or more email addresses, separated by commas.">
              <input id="recipients" name="recipients" defaultValue={s.recipients.join(", ")} className={input} />
            </Field>
          </div>
        </Card>

        <Card title="Confirmation to the visitor">
          <div className="space-y-4">
            <label className="flex gap-3 text-sm font-medium">
              <input type="checkbox" name="autoReply" defaultChecked={s.autoReply} className={check} />
              Send the visitor a confirmation email
            </label>
            <Field label="Subject" htmlFor="autoReplySubject">
              <input id="autoReplySubject" name="autoReplySubject" defaultValue={s.autoReplySubject} className={input} />
            </Field>
            <Field label="Message" htmlFor="autoReplyMessage" hint="Sent exactly as written. Nothing the visitor typed is included.">
              <textarea id="autoReplyMessage" name="autoReplyMessage" rows={6} defaultValue={s.autoReplyMessage} className={input} />
            </Field>
          </div>
        </Card>

        <Card title="Outgoing mail server (SMTP)">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Server" htmlFor="host" hint="For example smtp.zoho.in or smtp.gmail.com">
              <input id="host" name="host" defaultValue={s.host} className={input} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Port" htmlFor="port">
                <input id="port" name="port" type="number" defaultValue={s.port} className={input} />
              </Field>
              <Field label="Security" htmlFor="security">
                <select key={s.security} id="security" name="security" defaultValue={s.security} className={input}>
                  <option value="tls">STARTTLS (587)</option>
                  <option value="ssl">SSL (465)</option>
                  <option value="none">None</option>
                </select>
              </Field>
            </div>
            <Field label="Username" htmlFor="user">
              <input id="user" name="user" defaultValue={s.user} autoComplete="off" className={input} />
            </Field>
            <Field
              label="Password"
              htmlFor="password"
              hint={s.passwordEncrypted ? "A password is saved. Leave empty to keep it." : "Stored encrypted. Leave empty to use SMTP_PASS from the server."}
            >
              <input id="password" name="password" type="password" autoComplete="new-password" className={input} />
            </Field>
            <Field label="From address" htmlFor="fromAddress" hint="Usually the same mailbox as the username.">
              <input id="fromAddress" name="fromAddress" type="email" defaultValue={s.fromAddress} className={input} />
            </Field>
            <Field label="From name" htmlFor="fromName">
              <input id="fromName" name="fromName" defaultValue={s.fromName} className={input} />
            </Field>
            {s.passwordEncrypted && (
              <label className="flex gap-3 text-sm sm:col-span-2">
                <input type="checkbox" name="removePassword" className={check} />
                Remove the saved password
              </label>
            )}
          </div>
        </Card>

        <Submit busy="Saving…" className={button}>
          Save settings
        </Submit>
      </ActionForm>

      <Card title="Send a test email" className="mt-6">
        <p className="mb-3 text-sm text-slate">Uses the settings as last saved.</p>
        <ActionForm action={sendTest} className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <label htmlFor="to" className="sr-only">
                Send the test to
              </label>
              <input id="to" name="to" type="email" defaultValue={admin.email} className={input + " max-w-xs"} />
              <Submit busy="Sending…" className={ghost}>
                Send test
              </Submit>
            </div>
        </ActionForm>
      </Card>
    </>
  );
}
