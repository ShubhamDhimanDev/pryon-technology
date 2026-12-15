import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { login } from "../actions/auth";
import { ActionForm, Submit } from "@/components/admin/forms";
import { button, Field, input, Notice } from "@/components/admin/ui";
import { getAdmin } from "@/lib/server/auth";
import { hasDatabase } from "@/lib/server/db";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const { next: asked } = await searchParams;
  const next = typeof asked === "string" && asked.startsWith("/oauth/authorize?") ? asked : "";
  if (hasDatabase() && (await getAdmin())) redirect(next || "/admin");

  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-sm rounded-tile border border-line bg-white p-7">
        <Image src="/brand/pryon-logo.png" alt="Pryon Technologies" width={1770} height={580} sizes="160px" className="h-12 w-auto" />
        <h1 className="mt-6 text-xl font-semibold">Sign in to the admin panel</h1>
        {!hasDatabase() ? (
          <div className="mt-4">
            <Notice tone="error">The database is not set up. Add DATABASE_URL, then see docs/ADMIN.md.</Notice>
          </div>
        ) : (
          <ActionForm action={login} className="mt-5 space-y-4">
            <input type="hidden" name="next" value={next} />
            <Field label="Email" htmlFor="email">
              <input id="email" name="email" type="email" required autoComplete="username" className={input} />
            </Field>
            <Field label="Password" htmlFor="password">
              <input id="password" name="password" type="password" required autoComplete="current-password" className={input} />
            </Field>
            <Submit busy="Signing in…" className={button + " w-full"}>
              Sign in
            </Submit>
          </ActionForm>
        )}
      </div>
    </main>
  );
}
