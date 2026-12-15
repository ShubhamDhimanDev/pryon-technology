import dns from "node:dns";
import https from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";

/*
 * Fetching an image from an address someone else chose is the riskiest thing this site does
 * (server-side request forgery: tricking it into calling its own network). The rules:
 *   - https only, on the normal port, no logins in the address, no IP addresses
 *   - the name is resolved at the moment of connecting, every answer must be a public address,
 *     and that same answer is the one connected to (no gap for DNS tricks)
 *   - redirects are followed a few times, each one checked from scratch
 *   - small size, short time, nothing is ever sent along (no cookies or keys)
 * Nothing here knows about posts, so it can be tested on its own (scripts/net-guard.test.mjs).
 */

export const MAX_BYTES = 8 * 1024 * 1024;
const MAX_REDIRECTS = 3;

/** A refusal whose message is safe to show to the person asking. */
export class GuardError extends Error {}

const refuse = (message: string) => new GuardError(message);

/* ── which addresses are public ── */

const blocked4 = new BlockList();
for (const [network, bits] of [
  ["0.0.0.0", 8], // "this network"
  ["10.0.0.0", 8],
  ["100.64.0.0", 10], // carrier-grade NAT
  ["127.0.0.0", 8], // this computer
  ["169.254.0.0", 16], // link-local, and cloud metadata services
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4], // multicast
  ["240.0.0.0", 4], // reserved, including the broadcast address
] as const) {
  blocked4.addSubnet(network, bits, "ipv4");
}

// IPv6: only global unicast addresses, minus the ranges inside it that are not for the open internet.
// That leaves out ::1, fc00::/7, fe80::/10, IPv4-mapped (::ffff:...) and NAT64 (64:ff9b::/96) addresses.
const global6 = new BlockList();
global6.addSubnet("2000::", 3, "ipv6");
const reserved6 = new BlockList();
for (const [network, bits] of [
  ["2001::", 23],
  ["2001:db8::", 32],
  ["2002::", 16], // 6to4, carries an IPv4 address
  ["3fff::", 20],
] as const) {
  reserved6.addSubnet(network, bits, "ipv6");
}

export function isPublicAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return !blocked4.check(address, "ipv4");
  if (family === 6) return global6.check(address, "ipv6") && !reserved6.check(address, "ipv6");
  return false;
}

/** Resolves a name and refuses unless every answer is public. Used as the connection's own lookup. */
export const guardedLookup: LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, { all: true, verbatim: true }, (error, addresses) => {
    if (error) return callback(error, "", 0);
    if (!addresses.length || !addresses.every((a) => isPublicAddress(a.address))) {
      return callback(refuse("That address is not allowed."), "", 0);
    }
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
};

/* ── the address itself ── */

export function checkUrl(raw: string): URL {
  let url: URL;
  try {
    if (raw.length > 2000) throw new Error("too long");
    url = new URL(raw);
  } catch {
    throw refuse("Use a full https:// address.");
  }
  if (url.protocol !== "https:") throw refuse("Only https:// addresses are allowed.");
  if (url.username || url.password) throw refuse("Addresses with a login are not allowed.");
  if (url.port && url.port !== "443") throw refuse("Only the normal https port is allowed.");
  // new URL() turns 2130706433 and 0x7f.1 into 127.0.0.1, so this catches those too
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host)) throw refuse("Use a website name, not an IP address.");
  if (!host.includes(".") || host.length > 253) throw refuse("That address is not allowed.");
  return url;
}

/* ── fetching ── */

type Hop = { kind: "image"; body: Buffer } | { kind: "redirect"; location: string };

function fetchOnce(url: URL, signal: AbortSignal): Promise<Hop> {
  const tooBig = () => refuse("The image is larger than 8 MB.");
  return new Promise((resolve, reject) => {
    const request = https.request(
      url,
      {
        method: "GET",
        agent: false, // a new connection each time, never shared with another site
        lookup: guardedLookup,
        signal,
        timeout: 8000,
        headers: {
          "User-Agent": "Pryon-blog-image-fetch/1.0",
          Accept: "image/avif,image/webp,image/png,image/jpeg,image/gif;q=0.9,*/*;q=0.1",
          "Accept-Encoding": "identity",
        },
      },
      (response) => {
        const status = response.statusCode ?? 0;
        if (status >= 300 && status < 400 && response.headers.location) {
          response.resume();
          return resolve({ kind: "redirect", location: response.headers.location });
        }
        if (status !== 200) {
          response.resume();
          return reject(refuse("The website did not return an image."));
        }
        if (Number(response.headers["content-length"] ?? 0) > MAX_BYTES) {
          response.destroy();
          return reject(tooBig());
        }
        const chunks: Buffer[] = [];
        let size = 0;
        response.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > MAX_BYTES) {
            response.destroy();
            reject(tooBig());
          } else {
            chunks.push(chunk);
          }
        });
        response.on("end", () => resolve({ kind: "image", body: Buffer.concat(chunks) }));
        response.on("error", reject);
        response.on("close", () => reject(new Error("closed early"))); // no effect once settled
      },
    );
    request.on("timeout", () => request.destroy(new Error("timed out")));
    request.on("error", reject);
    request.end();
  });
}

/** Downloads an image. Only ever throws a GuardError, whose message is safe to show. */
export async function fetchImage(raw: string): Promise<Buffer> {
  const deadline = AbortSignal.timeout(15_000);
  let url = checkUrl(raw);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const result = await fetchOnce(url, deadline).catch((error: unknown) => {
      throw error instanceof GuardError ? error : refuse("Could not fetch that image.");
    });
    if (result.kind === "image") return result.body;
    let next: string;
    try {
      next = new URL(result.location, url).href;
    } catch {
      throw refuse("Could not fetch that image.");
    }
    url = checkUrl(next);
  }
  throw refuse("The address redirects too many times.");
}
