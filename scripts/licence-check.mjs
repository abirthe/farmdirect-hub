/**
 * Licence check for sold copies (docs/PAYMENT-AND-LICENCE-SYSTEM.md). Runs before every build
 * (`prebuild`), because a static storefront has no server of its own. One Gumroad key = one
 * deployment (one Supabase project). Off unless licence.json says enforce.
 *
 *   FARMDIRECT_LICENCE_KEY    your key (Gumroad receipt)
 *   FARMDIRECT_LICENCE_TOKEN  printed by the first build: add it to the build environment, because
 *                             hosted builds start empty each time
 * `npm run licence` shows the state; `npm run licence -- --release` gives the seat back.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const PRODUCT = "farmdirect";
const KEY_VAR = "FARMDIRECT_LICENCE_KEY";
const TOKEN_VAR = "FARMDIRECT_LICENCE_TOKEN";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STATE = path.join(ROOT, ".licence-state.json");
const DAY = 86400000, GRACE_DAYS = 14;

export function seatCode(url) {
  const h = createHash("sha256").update(`${PRODUCT}:${url}`).digest("hex").slice(0, 16).toUpperCase();
  return h.match(/.{4}/g).join("-");
}

class NoAnswer extends Error {}

async function call(action, { seatUrl, key, machine, token }, fetchImpl) {
  let r, body;
  try {
    r = await fetchImpl(seatUrl, { method: "POST", signal: AbortSignal.timeout(20000), headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product: PRODUCT, action, key, machine, token: token || "" }) });
    body = await r.json();
  } catch (err) { throw new NoAnswer(err.name); }
  if (r.status >= 500 || [408, 429].includes(r.status) || body?.seat !== 1) throw new NoAnswer(String(r.status));
  return { code: r.status, body };
}

/** { ok, reason, token? } for this build. `files` lets tests swap the disk. */
export async function checkLicence({ env = process.env, cfg, fetchImpl = fetch, now = Date.now(), files = { read: () => JSON.parse(readFileSync(STATE, "utf8")), write: (s) => writeFileSync(STATE, JSON.stringify(s)) } } = {}) {
  cfg = cfg || JSON.parse(readFileSync(path.join(ROOT, "licence.json"), "utf8"));
  if (!cfg.enforce) return { ok: true, reason: "no licence needed" };
  const url = env.VITE_SUPABASE_URL;
  if (!url) return { ok: false, reason: "VITE_SUPABASE_URL is not set, so this build has no deployment to license." };
  const key = (env[KEY_VAR] || "").trim().toUpperCase();
  if (!key) return { ok: false, reason: `No licence key: set ${KEY_VAR} (from your Gumroad receipt).` };
  if (!cfg.seat_url) return { ok: false, reason: "licence.json has no seat_url." };
  const st = { seatUrl: cfg.seat_url, key, machine: seatCode(url), token: (env[TOKEN_VAR] || "").trim() };
  try {
    const { code, body } = await call(st.token ? "validate" : "activate", st, fetchImpl);
    const status = body.license_key?.status || body.status;
    if (code === 200 && status === "granted") {
      try { files.write({ ok: true, checked: now }); } catch { /* read-only disk */ }
      // First activation: the server's secret must be kept for the next build.
      return body.token && !st.token
        ? { ok: true, reason: "licensed", token: body.token }
        : { ok: true, reason: "licensed" };
    }
    if (code === 403 && !st.token) return { ok: false, reason: `This key is already in use. If this is the same deployment, set ${TOKEN_VAR} (printed by its first build).` };
    return { ok: false, reason: status === "revoked" ? "This licence was refunded or disabled." : `The licence server said: ${body.detail || code}` };
  } catch (err) {
    if (!(err instanceof NoAnswer)) throw err;
    let last = {};
    try { last = files.read(); } catch { /* none yet */ }
    if (last.ok && now - (last.checked || 0) < GRACE_DAYS * DAY) return { ok: true, reason: "licence server not reached; within the grace period" };
    return { ok: false, reason: "The licence server couldn't be reached, and there is no recent good check." };
  }
}

export async function releaseLicence({ env = process.env, fetchImpl = fetch } = {}) {
  const cfg = JSON.parse(readFileSync(path.join(ROOT, "licence.json"), "utf8"));
  const key = (env[KEY_VAR] || "").trim().toUpperCase(), token = (env[TOKEN_VAR] || "").trim();
  if (!key || !token || !env.VITE_SUPABASE_URL) return "Set the key, the token and VITE_SUPABASE_URL first.";
  const { code } = await call("deactivate", { seatUrl: cfg.seat_url, key, machine: seatCode(env.VITE_SUPABASE_URL), token }, fetchImpl);
  return code === 200 ? "Released: the key can now be used for another deployment." : "The seat server refused: this install doesn't hold the key.";
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { (await import("node:process")).loadEnvFile?.(path.join(ROOT, ".env")); } catch { /* no .env */ }
  if (process.argv.includes("--release")) console.log(await releaseLicence());
  else {
    const r = await checkLicence();
    if (r.token) console.log(`\nFirst activation done. Add this to your build environment so later builds are recognised:\n  ${TOKEN_VAR}=${r.token}\n`);
    if (!r.ok) { console.error(`Licence: ${r.reason}`); process.exit(1); }
    console.log(`Licence: ${r.reason}`);
  }
}
