/**
 * `npm run package -- --seat-url https://YOUR-SALES-SITE/api/seat`: builds the zip buyers download
 * (docs/PAYMENT-AND-LICENCE-SYSTEM.md). Git-tracked files only, without your plans and sales folder,
 * licence check on, and a hard stop if any value from your .env appears in a packaged file.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, rm, cp, readFile, writeFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const NAME = "farmdirect-hub";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ""; };
const seatUrl = arg("--seat-url");
if (!/^https:\/\/[^/]+\/api\/seat$/.test(seatUrl)) {
  console.error(`Give the seat server's address: npm run package -- --seat-url https://YOUR-SALES-SITE/api/seat`);
  process.exit(1);
}
const LEAVE_OUT = [/^sales\//, /^docs\/(PAYMENT|DECISIONS|RUNBOOK)/, /^scripts\/package\.mjs$/, /^\.github\//, /^LICENSE$/, /^CHANGELOG\.md$/];

const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8" });
const version = `${new Date().toISOString().slice(0, 10)}-${git("rev-parse", "--short", "HEAD").trim()}`;
const out = path.join(ROOT, "work", "package");
const dir = path.join(out, NAME);
await rm(out, { recursive: true, force: true });
const files = git("ls-files", "-z", "--cached", "--others", "--exclude-standard").split("\0").filter((f) => f && existsSync(path.join(ROOT, f)) && !LEAVE_OUT.some((re) => re.test(f)));
for (const f of files) {
  await mkdir(path.dirname(path.join(dir, f)), { recursive: true });
  await cp(path.join(ROOT, f), path.join(dir, f));
}
const lic = path.join(dir, "licence.json");
const j = JSON.parse(await readFile(lic, "utf8"));
await writeFile(lic, `${JSON.stringify({ ...j, enforce: true, seat_url: seatUrl }, null, 2)}\n`);
for (const f of ["LICENCE.txt", "START-HERE.md"]) await cp(path.join(ROOT, "sales", f), path.join(dir, f));

// Never ship a key: any .env value of 12+ characters found in a packaged file stops the build.
const secrets = (await readFile(path.join(ROOT, ".env"), "utf8").catch(() => "")).split(/\r?\n/)
  .map((l) => l.match(/^\s*([A-Za-z0-9_]+)\s*=(.*)$/)).filter(Boolean)
  .map(([, n, v]) => [n, v.trim().replace(/^["']|["']$/g, "")]).filter(([, v]) => v.length >= 12);
const walk = async (d) => (await Promise.all((await readdir(d, { withFileTypes: true }))
  .map((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])))).flat();
const found = [];
for (const f of await walk(dir)) {
  const text = await readFile(f, "latin1");
  for (const [n, v] of secrets) if (text.includes(v)) found.push(`${path.relative(dir, f)}: ${n}`);
}
if (found.length) { console.error(`Stopped: these packaged files contain values from your .env:\n  ${found.join("\n  ")}`); process.exit(1); }

// Never ship the seller's own details: names, phone numbers, emails, domains, account IDs.
// List them one per line in sales/private-terms.txt (git-ignored, never packaged); any match stops the build.
const privateTerms = (await readFile(path.join(ROOT, "sales", "private-terms.txt"), "utf8").catch(() => ""))
  .split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#") && l.length >= 4);
if (!privateTerms.length) console.warn("Note: sales/private-terms.txt is empty or missing, so the personal-details check is off.");
const leaks = [];
for (const f of await walk(dir)) {
  const text = (await readFile(f, "latin1")).toLowerCase();
  for (const t of privateTerms) if (text.includes(t.toLowerCase())) leaks.push(`${path.relative(dir, f)}: "${t}"`);
}
if (leaks.length) {
  console.error(`Stopped: these packaged files contain your own details (sales/private-terms.txt):\n  ${leaks.join("\n  ")}`);
  process.exit(1);
}

const zip = path.join(ROOT, "dist-zip", `${NAME}-${version}.zip`);
await mkdir(path.dirname(zip), { recursive: true });
await rm(zip, { force: true });
// Windows' own tar writes zip files; elsewhere (CI runners) use Info-ZIP, since GNU tar cannot.
if (process.platform === "win32") {
  execFileSync(path.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe"), ["-a", "-c", "-f", zip, "-C", out, NAME], { stdio: "inherit" });
} else {
  execFileSync("zip", ["-r", "-q", "-X", zip, NAME], { cwd: out, stdio: "inherit" });
}
console.log(`Built ${path.relative(ROOT, zip)}: ${files.length} files, licence check on (${seatUrl}).`);
