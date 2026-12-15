import type { Metadata } from "next";
import Link from "next/link";
import { disconnect } from "../../actions/claude";
import { ConfirmButton } from "@/components/admin/forms";
import { Card, danger, dateTime, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { findClient, RESOURCE } from "@/lib/server/oauth/config";
import { connections, recentChanges } from "@/lib/server/oauth/store";

export const metadata: Metadata = { title: "Claude access" };

const WHAT: Record<string, string> = { "posts:read": "read", "posts:write": "write drafts", "posts:publish": "publish" };

export default async function ClaudePage() {
  const admin = await requireAdmin();
  const [active, changes] = await Promise.all([connections(admin.id), recentChanges(admin.id)]);

  return (
    <>
      <PageTitle title="Claude access" />
      <div className="space-y-5">
        <Card title="Connect Claude">
          <p className="text-sm text-slate">
            In Claude, open Settings, then Connectors, choose <strong className="text-navy">Add custom connector</strong> and enter
            this address. Then sign in here when Claude asks.
          </p>
          <p className="mt-3 break-all rounded-xl bg-mist px-4 py-3 font-mono text-sm">{RESOURCE}</p>
        </Card>

        <Card title="Connections">
          {active.length === 0 ? (
            <p className="text-sm text-slate">Nothing is connected.</p>
          ) : (
            <ul className="divide-y divide-line">
              {active.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold">{findClient(c.client_id)?.name ?? c.client_id}</p>
                    <p className="text-xs text-slate">
                      Can {c.scopes.split(" ").map((s) => WHAT[s] ?? s).join(", ")} · Connected {dateTime(c.created_at)} ·{" "}
                      {c.last_used_at ? `Last used ${dateTime(c.last_used_at)}` : "Not used yet"} · Ends {dateTime(c.expires_at)}
                    </p>
                  </div>
                  <ConfirmButton action={disconnect.bind(null, c.id)} confirm="Disconnect Claude from the blog?" className={danger}>
                    Disconnect
                  </ConfirmButton>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent changes by Claude">
          {changes.length === 0 ? (
            <p className="text-sm text-slate">No changes yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {changes.map((l) => (
                <li key={l.id} className="flex flex-wrap justify-between gap-2 py-2.5 text-sm">
                  <span>
                    <span className="font-semibold">{l.action[0].toUpperCase() + l.action.slice(1)}</span>
                    {": "}
                    {l.post_id ? (
                      <Link href={`/admin/posts/${l.post_id}`} className="hover:text-blue hover:underline">
                        {l.title}
                      </Link>
                    ) : (
                      l.title
                    )}
                  </span>
                  <span className="text-xs text-slate">{dateTime(l.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
