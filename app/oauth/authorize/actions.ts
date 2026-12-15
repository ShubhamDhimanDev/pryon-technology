"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { callbackUrl, checkAuthorizeRequest } from "@/lib/server/oauth/authorize";
import { normalizeScopes } from "@/lib/server/oauth/config";
import { createGrantWithCode } from "@/lib/server/oauth/store";

/** Allow or Cancel on the consent screen. Everything in the form is checked again here. */
export async function decide(form: FormData) {
  const admin = await requireAdmin();
  const checked = checkAuthorizeRequest((name) => {
    const value = form.get(name);
    return typeof value === "string" ? value : null;
  });
  if (checked.kind === "refuse") redirect("/admin");
  if (checked.kind === "redirect") redirect(checked.to);

  const { request } = checked;
  if (form.get("decision") !== "allow") {
    redirect(callbackUrl(request.redirectUri, request.state, { error: "access_denied" }));
  }

  // never more than was asked for
  const ticked = new Set(form.getAll("grant").map(String));
  const code = await createGrantWithCode({
    adminId: admin.id,
    clientId: request.clientId,
    scopes: normalizeScopes(request.scopes.filter((s) => ticked.has(s))),
    resource: request.resource,
    redirectUri: request.redirectUri,
    codeChallenge: request.codeChallenge,
  });
  redirect(callbackUrl(request.redirectUri, request.state, { code }));
}
