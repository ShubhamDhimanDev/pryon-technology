"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSession, endOtherSessions, endSession, requireAdmin } from "@/lib/server/auth";
import { rows, run } from "@/lib/server/db";
import { revokeAllGrants } from "@/lib/server/oauth/store";
import { hashPassword, MIN_PASSWORD, verifyPassword } from "@/lib/server/password.mjs";
import { addHit, clearHits, countHits } from "@/lib/server/rate-limit";
import { clientIp } from "@/lib/server/request";

export type FormState = { error?: string; ok?: string } | null;

export async function login(_state: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 190);
  const password = String(form.get("password") ?? "").slice(0, 200);
  const ip = clientIp(await headers());
  const buckets = [`login:ip:${ip}`, `login:email:${email}`.slice(0, 160)];

  for (const bucket of buckets) {
    if ((await countHits(bucket, 900)) >= 8) return { error: "Too many attempts. Please wait 15 minutes and try again." };
  }

  const [admin] = await rows<{ id: number; password_hash: string }>("SELECT id, password_hash FROM admins WHERE email = ?", [email]);
  // hash something even for an unknown email, so response time does not reveal which emails exist
  const ok = admin ? await verifyPassword(password, admin.password_hash) : (await hashPassword(password), false);
  if (!admin || !ok) {
    await Promise.all(buckets.map(addHit));
    return { error: "That email and password do not match." };
  }

  await clearHits(buckets[1]);
  await createSession(admin.id);
  // only the consent screen may be returned to, so this cannot send anyone elsewhere
  const next = String(form.get("next") ?? "");
  redirect(next.startsWith("/oauth/authorize?") ? next : "/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function changePassword(_state: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "").slice(0, 200);
  if (next.length < MIN_PASSWORD) return { error: `Use at least ${MIN_PASSWORD} characters.` };
  if (next !== String(form.get("repeat") ?? "")) return { error: "The two new passwords do not match." };

  const [row] = await rows<{ password_hash: string }>("SELECT password_hash FROM admins WHERE id = ?", [admin.id]);
  if (!row || !(await verifyPassword(current, row.password_hash))) return { error: "Your current password is not correct." };

  await run("UPDATE admins SET password_hash = ? WHERE id = ?", [await hashPassword(next), admin.id]);
  await endOtherSessions(admin.id);
  await revokeAllGrants(admin.id);
  return { ok: "Password changed. Other devices and Claude connections have been signed out." };
}
