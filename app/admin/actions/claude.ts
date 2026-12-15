"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/server/auth";
import { connections, revokeGrant } from "@/lib/server/oauth/store";

export async function disconnect(id: number) {
  const admin = await requireAdmin();
  // only your own connections
  if ((await connections(admin.id)).some((c) => c.id === id)) await revokeGrant(id);
  revalidatePath("/admin/claude");
}
