import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/*
 * Images uploaded in the admin panel. They are stored outside public/ (files added there
 * after a build are not served) and are re-encoded, which also strips metadata and
 * anything hidden in the original file.
 */

const directory = () => process.env.UPLOAD_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), "storage", "uploads");

export const MEDIA_NAME = /^[a-z0-9-]+\.(webp|jpg)$/;
const ACCEPTED = new Set(["jpeg", "png", "webp", "gif", "avif", "heif"]);

export async function saveImage(input: Buffer, cover: boolean) {
  const image = sharp(input, { limitInputPixels: 40_000_000 }).rotate();
  const { format } = await image.metadata();
  if (!format || !ACCEPTED.has(format)) throw new Error("Please upload a JPG, PNG, WebP, GIF or AVIF image.");

  const dir = directory();
  await mkdir(dir, { recursive: true });
  const name = `${new Date().toISOString().slice(0, 10)}-${randomBytes(6).toString("hex")}`;

  const { data, info } = await image
    .clone()
    .resize({ width: 1600, height: 2400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  await writeFile(path.join(dir, `${name}.webp`), data);

  // social networks want a 1200×630 JPG
  if (cover) await image.clone().resize(1200, 630, { fit: "cover" }).jpeg({ quality: 84 }).toFile(path.join(dir, `${name}-og.jpg`));

  return { url: `/media/${name}.webp`, width: info.width, height: info.height };
}

export async function imageExists(name: string): Promise<boolean> {
  if (!MEDIA_NAME.test(name)) return false;
  try {
    return (await stat(path.join(/* turbopackIgnore: true */ directory(), name))).isFile();
  } catch {
    return false;
  }
}

export async function readImage(name: string): Promise<Buffer | null> {
  if (!MEDIA_NAME.test(name)) return null;
  try {
    return await readFile(path.join(/* turbopackIgnore: true */ directory(), name));
  } catch {
    return null;
  }
}
