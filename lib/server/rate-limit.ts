import "server-only";
import { rows, run } from "./db";

export async function countHits(bucket: string, windowSeconds: number): Promise<number> {
  const [row] = await rows<{ n: number }>(
    "SELECT COUNT(*) AS n FROM rate_hits WHERE bucket = ? AND created_at > UTC_TIMESTAMP() - INTERVAL ? SECOND",
    [bucket, windowSeconds],
  );
  return Number(row?.n ?? 0);
}

export async function addHit(bucket: string): Promise<void> {
  await run("INSERT INTO rate_hits (bucket) VALUES (?)", [bucket]);
  // tidy up now and then rather than running a scheduled job
  if (Math.random() < 0.02) await run("DELETE FROM rate_hits WHERE created_at < UTC_TIMESTAMP() - INTERVAL 1 DAY");
}

export async function clearHits(bucket: string): Promise<void> {
  await run("DELETE FROM rate_hits WHERE bucket = ?", [bucket]);
}
