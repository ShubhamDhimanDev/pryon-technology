// Password hashing with scrypt. Plain .mjs so the setup script and the app share it.
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

export const MIN_PASSWORD = 10;

const COST = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

/** @returns {Promise<Buffer>} */
const derive = (/** @type {string} */ password, /** @type {Buffer} */ salt, /** @type {import("node:crypto").ScryptOptions} */ options) =>
  new Promise((resolve, reject) => scrypt(password, salt, 64, options, (err, key) => (err ? reject(err) : resolve(key))));

/** @param {string} password */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, COST);
  return ["scrypt", COST.N, COST.r, COST.p, salt.toString("base64"), key.toString("base64")].join("$");
}

/** @param {string} password @param {string} stored */
export async function verifyPassword(password, stored) {
  const [scheme, N, r, p, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !hash) return false;
  const expected = Buffer.from(hash, "base64");
  const key = await derive(password, Buffer.from(salt, "base64"), { N: +N, r: +r, p: +p, maxmem: COST.maxmem });
  return key.length === expected.length && timingSafeEqual(key, expected);
}
