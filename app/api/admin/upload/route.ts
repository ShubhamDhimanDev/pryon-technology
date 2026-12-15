import { getAdmin } from "@/lib/server/auth";
import { sameOrigin } from "@/lib/server/request";
import { saveImage } from "@/lib/server/uploads";

const MAX = 8 * 1024 * 1024;

const fail = (message: string, status: number) => Response.json({ message }, { status });

export async function POST(request: Request) {
  if (!(await getAdmin())) return fail("Please sign in again.", 401);
  if (!sameOrigin(request.headers)) return fail("Request not allowed.", 403);
  if (Number(request.headers.get("content-length") ?? 0) > MAX + 10_000) return fail("Images must be 8 MB or smaller.", 413);

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return fail("Choose an image.", 400);
  if (file.size > MAX) return fail("Images must be 8 MB or smaller.", 413);

  try {
    return Response.json(await saveImage(Buffer.from(await file.arrayBuffer()), form.get("kind") === "cover"));
  } catch (error) {
    console.error("[upload]", error);
    return fail("That file could not be read as an image. Use JPG, PNG or WebP.", 415);
  }
}
