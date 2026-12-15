"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, ExternalLink, FileText, Inbox, LayoutDashboard, LogOut, Settings, UserRound } from "lucide-react";
import { logout } from "@/app/admin/actions/auth";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/leads", label: "Leads", icon: Inbox },
  { href: "/admin/posts", label: "Blog posts", icon: FileText },
  { href: "/admin/claude", label: "Claude access", icon: Bot },
  { href: "/admin/settings", label: "Email settings", icon: Settings },
  { href: "/admin/account", label: "Account", icon: UserRound },
];

const item = "flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition-colors";

export default function Sidebar({ email }: { email: string }) {
  const path = usePathname();
  return (
    <aside className="border-b border-line bg-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
      <p className="hidden px-5 pb-2 pt-6 text-lg font-bold lg:block">Pryon admin</p>
      <nav aria-label="Admin" className="flex gap-1 overflow-x-auto p-3 lg:flex-col">
        {LINKS.map((l) => {
          const active = l.href === "/admin" ? path === l.href : path.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={item + (active ? " bg-navy text-white" : " text-slate hover:bg-mist hover:text-navy")}
            >
              <l.icon size={17} aria-hidden="true" />
              {l.label}
            </Link>
          );
        })}
      </nav>
      <div className="flex items-center gap-1 overflow-x-auto px-3 pb-3 lg:mt-auto lg:flex-col lg:items-stretch">
        <a href="/" target="_blank" rel="noopener" className={item + " text-slate hover:bg-mist"}>
          <ExternalLink size={17} aria-hidden="true" /> View website
        </a>
        <form action={logout}>
          <button type="submit" className={item + " w-full text-slate hover:bg-mist"}>
            <LogOut size={17} aria-hidden="true" /> Sign out
          </button>
        </form>
        <p className="hidden truncate px-3 pt-2 text-xs text-slate lg:block">{email}</p>
      </div>
    </aside>
  );
}
