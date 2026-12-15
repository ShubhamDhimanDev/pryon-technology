// Creates an admin, or resets their password.
//   npm run admin:create -- you@example.com "Your Name"
// The password is asked for, or read from ADMIN_PASSWORD.
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import nextEnv from "@next/env";
import mysql from "mysql2/promise";
import { hashPassword, MIN_PASSWORD } from "../lib/server/password.mjs";

nextEnv.loadEnvConfig(process.cwd());

const [email, name = "Admin"] = process.argv.slice(2);
if (!email?.includes("@")) {
  console.error('Usage: npm run admin:create -- you@example.com "Your Name"');
  process.exit(1);
}

function askHidden(question) {
  let muted = false;
  const output = new Writable({ write: (chunk, _enc, done) => (muted || process.stdout.write(chunk), done()) });
  const rl = createInterface({ input: process.stdin, output, terminal: true });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
    muted = true;
  });
}

const password = process.env.ADMIN_PASSWORD || (await askHidden(`Password for ${email} (at least ${MIN_PASSWORD} characters): `));
if (password.length < MIN_PASSWORD) {
  console.error(`The password needs at least ${MIN_PASSWORD} characters.`);
  process.exit(1);
}

const db = await mysql.createConnection({ uri: process.env.DATABASE_URL });
await db.query(
  `INSERT INTO admins (email, name, password_hash) VALUES (?, ?, ?)
   ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash)`,
  [email.toLowerCase(), name, await hashPassword(password)],
);
// a new password signs out old sessions and disconnects Claude
await db.query(
  "UPDATE oauth_grants g JOIN admins a ON a.id = g.admin_id SET g.revoked_at = UTC_TIMESTAMP() WHERE a.email = ? AND g.revoked_at IS NULL",
  [email.toLowerCase()],
);
await db.query("DELETE s FROM sessions s JOIN admins a ON a.id = s.admin_id WHERE a.email = ?", [email.toLowerCase()]);
await db.end();
console.log(`Admin ${email} is ready. Sign in at /admin.`);
