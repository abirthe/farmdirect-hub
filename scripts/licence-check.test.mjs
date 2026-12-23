import test from "node:test";
import assert from "node:assert/strict";
import { checkLicence, seatCode } from "./licence-check.mjs";

const KEY = "85DB562A-C11D4B06-A2335A6B-8C079166";
const env = { VITE_SUPABASE_URL: "https://abc.supabase.co", FARMDIRECT_LICENCE_KEY: KEY };
const cfg = { enforce: true, seat_url: "https://seat.test/api/seat" };
const mem = () => { let s = {}; return { read: () => { if (!s.ok) throw new Error("none"); return s; }, write: (x) => { s = x; } }; };
const reply = (code, body) => async () => ({ status: code, json: async () => ({ seat: 1, ...body }) });
const down = async () => { throw new Error("offline"); };

test("not enforced: always fine", async () => assert.equal((await checkLicence({ cfg: { enforce: false } })).ok, true));
test("seat code is a hashed XXXX-XXXX-XXXX-XXXX", () => assert.match(seatCode("https://abc.supabase.co"), /^[0-9A-F]{4}(-[0-9A-F]{4}){3}$/));
test("missing key stops the build", async () => assert.equal((await checkLicence({ cfg, env: { VITE_SUPABASE_URL: env.VITE_SUPABASE_URL } })).ok, false));
test("first activation passes and hands back the token to keep", async () => {
  const r = await checkLicence({ cfg, env, files: mem(), fetchImpl: reply(200, { license_key: { status: "granted" }, token: "T1" }) });
  assert.deepEqual([r.ok, r.token], [true, "T1"]);
});
test("a later build with the token validates and gets no new token to keep", async () => {
  let sent;
  const r = await checkLicence({ cfg, env: { ...env, FARMDIRECT_LICENCE_TOKEN: "T1" }, files: mem(),
    fetchImpl: async (u, o) => { sent = JSON.parse(o.body); return reply(200, { license_key: { status: "granted" }, token: "T2" })(); } });
  assert.equal(r.ok, true); assert.equal(r.token, undefined);
  assert.deepEqual([sent.action, sent.product, sent.token], ["validate", "farmdirect", "T1"]);
});
test("a key held elsewhere is refused with a hint", async () => {
  const r = await checkLicence({ cfg, env, files: mem(), fetchImpl: reply(403, { detail: "License key activation limit reached" }) });
  assert.equal(r.ok, false); assert.match(r.reason, /FARMDIRECT_LICENCE_TOKEN/);
});
test("a refunded key stops the build", async () => {
  const r = await checkLicence({ cfg, env: { ...env, FARMDIRECT_LICENCE_TOKEN: "T1" }, files: mem(), fetchImpl: reply(200, { license_key: { status: "revoked" } }) });
  assert.equal(r.ok, false); assert.match(r.reason, /refunded/);
});
test("server down: grace for 14 days after a good check, then stop", async () => {
  const files = mem(), t0 = Date.now();
  await checkLicence({ cfg, env, files, now: t0, fetchImpl: reply(200, { license_key: { status: "granted" }, token: "T1" }) });
  assert.equal((await checkLicence({ cfg, env, files, now: t0 + 5 * 86400000, fetchImpl: down })).ok, true);
  assert.equal((await checkLicence({ cfg, env, files, now: t0 + 20 * 86400000, fetchImpl: down })).ok, false);
});
test("server down with no earlier good check: stop", async () =>
  assert.equal((await checkLicence({ cfg, env, files: mem(), fetchImpl: down })).ok, false));
