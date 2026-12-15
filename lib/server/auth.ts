import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { rows, run } from "./db";

export const SESSION_COOKIE = "pryon_admin";
const DAYS = 7;

export type Admin = { id: number; email: string; name: string };

const digest = (token: string) => createHash("sha256").update(token).digest("hex");

/** The signed-in admin, or null. Checked against the database, once per request. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [admin] = await rows<Admin>(
    `SELECT a.id, a.email, a.name FROM sessions s JOIN admins a ON a.id = s.admin_id
     WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP()`,
    [digest(token)],
  );
  return admin ?? null;
});

/** Call at the top of every admin page, action and route. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function createSession(adminId: number) {
  const token = randomBytes(32).toString("base64url");
  await run("DELETE FROM sessions WHERE expires_at < UTC_TIMESTAMP()");
  await run("INSERT INTO sessions (token_hash, admin_id, expires_at) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL ? DAY)", [
    digest(token),
    adminId,
    DAYS,
  ]);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DAYS * 86400,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await run("DELETE FROM sessions WHERE token_hash = ?", [digest(token)]);
  jar.delete(SESSION_COOKIE);
}

/** Signs out every other device, e.g. after a password change. */
export async function endOtherSessions(adminId: number) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  await run("DELETE FROM sessions WHERE admin_id = ? AND token_hash <> ?", [adminId, digest(token)]);
}
