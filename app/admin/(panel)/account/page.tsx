import type { Metadata } from "next";
import { changePassword } from "../../actions/auth";
import { ActionForm, Submit } from "@/components/admin/forms";
import { button, Card, Field, input, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Account" };

const FIELDS = [
  ["current", "Current password", "current-password"],
  ["next", "New password", "new-password"],
  ["repeat", "New password again", "new-password"],
] as const;

export default async function AccountPage() {
  const admin = await requireAdmin();
  return (
    <>
      <PageTitle title="Account" />
      <Card title="Change password" className="max-w-md">
        <p className="mb-4 text-sm text-slate">Signed in as {admin.email}.</p>
        <ActionForm action={changePassword} className="space-y-4">
          {FIELDS.map(([name, label, auto]) => (
            <Field key={name} label={label} htmlFor={name}>
              <input id={name} name={name} type="password" required autoComplete={auto} className={input} />
            </Field>
          ))}
          <Submit busy="Saving…" className={button}>
            Change password
          </Submit>
        </ActionForm>
      </Card>
    </>
  );
}
