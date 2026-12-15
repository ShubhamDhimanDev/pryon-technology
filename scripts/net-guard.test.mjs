// Unit tests for the address rules behind "upload an image from a link".
//   npm run test:unit        (needs Node 22.18 or newer, which can run the .ts file directly)
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkUrl, GuardError, guardedLookup, isPublicAddress } from "../lib/server/net-guard.ts";

test("public addresses are allowed", () => {
  for (const ok of ["8.8.8.8", "1.1.1.1", "93.184.216.34", "172.15.255.255", "172.32.0.1", "2606:4700:4700::1111", "2a00:1450:4001::200e"]) {
    assert.equal(isPublicAddress(ok), true, ok);
  }
});

test("private, local and reserved addresses are refused", () => {
  const refused = [
    "127.0.0.1", "127.255.255.254", "10.0.0.1", "10.255.255.255", "172.16.0.1", "172.31.255.255", "192.168.1.1",
    "169.254.169.254", "100.64.0.1", "0.0.0.0", "224.0.0.1", "240.0.0.1", "255.255.255.255", "198.18.0.1", "192.0.2.1",
    "::", "::1", "fe80::1", "fc00::1", "fd12:3456::1", "fec0::1", "ff02::1",
    "::ffff:127.0.0.1", "::ffff:10.0.0.1", "::ffff:8.8.8.8", "64:ff9b::7f00:1", "2002:7f00:1::", "2001:db8::1", "2001::1", "100::1",
    "", "abc", "999.1.1.1", "127.1", "2130706433", "0x7f.0.0.1",
  ];
  for (const bad of refused) assert.equal(isPublicAddress(bad), false, bad);
});

test("web addresses: only plain https names are accepted", () => {
  assert.equal(checkUrl("https://example.com/a.png?x=1#y").hostname, "example.com");
  assert.equal(checkUrl("https://images.example.co.uk:443/a.png").port, "");
  const refused = [
    "http://example.com/a.png", "ftp://example.com/a.png", "file:///etc/passwd", "javascript:alert(1)", "data:image/png;base64,AAAA",
    "//example.com/a.png", "example.com/a.png", "", "https://", "not a url",
    "https://user:pass@example.com/a.png", "https://example.com:8443/a.png", "https://example.com:80/a.png",
    "https://127.0.0.1/a.png", "https://127.1/a.png", "https://2130706433/a.png", "https://0x7f.1/a.png", "https://017700000001/a.png",
    "https://[::1]/a.png", "https://[::ffff:127.0.0.1]/a.png", "https://[2606:4700:4700::1111]/a.png", "https://8.8.8.8/a.png",
    "https://localhost/a.png", "https://intranet/a.png", `https://${"a".repeat(260)}.com/`, `https://example.com/${"a".repeat(2000)}`,
  ];
  for (const bad of refused) assert.throws(() => checkUrl(bad), GuardError, bad);
});

test("a name that points at this computer is refused when connecting", async () => {
  for (const name of ["localhost", "localhost.", "127.0.0.1", "::1"]) {
    const [error, address] = await new Promise((resolve) => guardedLookup(name, { all: false }, (e, a) => resolve([e, a])));
    assert.ok(error, `${name} should be refused`);
    assert.ok(!address, `${name} should give no address`);
  }
});
