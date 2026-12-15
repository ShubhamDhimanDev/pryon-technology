import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { decide } from "./actions";
import { button, ghost, Notice } from "@/components/admin/ui";
import { getAdmin } from "@/lib/server/auth";
import { hasDatabase } from "@/lib/server/db";
import { checkAuthorizeRequest, PARAMS } from "@/lib/server/oauth/authorize";

export const metadata: Metadata = { title: "Connect Claude", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const PERMISSIONS = {
  "posts:read": ["Read your blog posts", "Including drafts"],
  "posts:write": ["Write and edit drafts", "Drafts are not visible on the website"],
  "posts:publish": ["Publish to your website", "Publish, unpublish and edit live posts"],
} as const;

function Screen({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-mist px-5 py-10">
      <div className="w-full max-w-md rounded-tile border border-line bg-white p-7">
        <Image src="/brand/pryon-logo.png" alt="Pryon Technologies" width={1770} height={580} sizes="160px" className="h-12 w-auto" />
        {children}
      </div>
    </main>
  );
}

export default async function AuthorizePage({ searchParams }: PageProps<"/oauth/authorize">) {
  const query = await searchParams;
  const get = (name: string) => (typeof query[name] === "string" ? query[name] : null);
  const checked = checkAuthorizeRequest(get);

  if (checked.kind === "refuse" || !hasDatabase()) {
    return (
      <Screen>
        <h1 className="mb-4 mt-6 text-xl font-semibold">Cannot connect</h1>
        <Notice tone="error">{checked.kind === "refuse" ? checked.reason : "The database is not set up."}</Notice>
      </Screen>
    );
  }
  if (checked.kind === "redirect") redirect(checked.to);

  const params = PARAMS.flatMap((name) => {
    const value = get(name);
    return value === null ? [] : [[name, value] as const];
  });
  const admin = await getAdmin();
  if (!admin) {
    const back = `/oauth/authorize?${new URLSearchParams(params.map(([n, v]) => [n, v]))}`;
    redirect(`/admin/login?next=${encodeURIComponent(back)}`);
  }

  const { request } = checked;
  const destination = new URL(request.redirectUri).host;

  return (
    <Screen>
      <h1 className="mt-6 text-xl font-semibold">Let Claude manage your blog?</h1>
      <p className="mt-2 text-sm text-slate">
        <strong className="text-navy">{request.clientName}</strong> is asking for access as {admin.email}. After you choose, you are
        sent to <strong className="text-navy">{destination}</strong>.
      </p>

      <form action={decide} className="mt-5 space-y-4">
        {params.map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <fieldset className="space-y-3">
          <legend className="sr-only">Permissions</legend>
          {request.scopes.map((scope) => (
            <label key={scope} className="flex items-start gap-3 rounded-xl border border-line p-3">
              <input
                type="checkbox"
                name="grant"
                value={scope}
                defaultChecked
                disabled={scope === "posts:read"}
                className="mt-1 size-4 accent-navy"
              />
              <span>
                <span className="block text-sm font-semibold">{PERMISSIONS[scope][0]}</span>
                <span className="block text-xs text-slate">{PERMISSIONS[scope][1]}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <Notice>Only continue if you have just started connecting Claude yourself. Claude cannot see enquiries or email settings.</Notice>
        <div className="flex gap-3">
          <button type="submit" name="decision" value="allow" className={button + " flex-1"}>
            Allow
          </button>
          <button type="submit" name="decision" value="deny" className={ghost + " flex-1"}>
            Cancel
          </button>
        </div>
      </form>
    </Screen>
  );
}
