import "server-only";
import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";

const cache = globalThis as unknown as { pryonPool?: Pool };

export const hasDatabase = () => Boolean(process.env.DATABASE_URL);

function pool(): Pool {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  if (!cache.pryonPool) {
    cache.pryonPool = mysql.createPool({
      uri: process.env.DATABASE_URL,
      timezone: "Z",
      charset: "utf8mb4",
      connectionLimit: 8,
      connectTimeout: 5000,
    });
    cache.pryonPool.on("connection", (c) => {
      c.query("SET time_zone = '+00:00'");
    });
  }
  return cache.pryonPool;
}

/** SELECT. Values are always passed separately from the SQL. */
export async function rows<T>(sql: string, values: unknown[] = []): Promise<T[]> {
  const [result] = await pool().query<RowDataPacket[]>(sql, values);
  return result as T[];
}

/** INSERT / UPDATE / DELETE. */
export async function run(sql: string, values: unknown[] = []): Promise<ResultSetHeader> {
  const [result] = await pool().query<ResultSetHeader>(sql, values);
  return result;
}

/** MySQL returns JSON columns parsed, MariaDB returns text. */
export function parseJson<T>(value: unknown, fallback: T): T {
  if (value == null) return fallback;
  if (typeof value !== "string") return value as T;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}
