// Creates the database tables. Run: npm run db:migrate
import { readFile } from "node:fs/promises";
import nextEnv from "@next/env";
import mysql from "mysql2/promise";

nextEnv.loadEnvConfig(process.cwd());
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set (see .env.example)");

const db = await mysql.createConnection({ uri: process.env.DATABASE_URL, multipleStatements: true });
await db.query(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));
await db.end();
console.log("Database is up to date.");
