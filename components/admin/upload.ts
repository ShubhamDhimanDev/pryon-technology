/** Sends an image to the server and returns where it now lives. */
export async function uploadImage(file: File, cover = false): Promise<{ url: string; width: number; height: number }> {
  const form = new FormData();
  form.set("file", file);
  if (cover) form.set("kind", "cover");
  const res = await fetch("/api/admin/upload", { method: "POST", body: form });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.url) throw new Error(data?.message || "The upload failed. Please try again.");
  return data;
}
