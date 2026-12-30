// Compares a live site with the same commit running here. Start the local copy first.
// node live.mjs <local address> <live address> [--commit <sha>]
import { execFileSync } from "node:child_process";
const args = process.argv.slice(2);
const at = args.indexOf("--commit"), wanted = at < 0 ? undefined : args.splice(at, 2)[1];
if (args.length !== 2) { console.error("Usage: node live.mjs <local address> <live address> [--commit <sha>]"); process.exit(2); }
const [local, live] = args.map((address) => new URL(address).origin);
const get = (base, path) => fetch(base + path, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(20000) });
// Cloudflare adds a script to HTML and hides email addresses, so the bytes never match. Take both out.
const clean = (html) => html
  .replace(/<script\b[^>]*>(?:(?!<\/script>)[\s\S])*?(?:cdn-cgi|__CF\$cv)[\s\S]*?<\/script>/g, "")
  .replace(/<script\b[^>]*src="[^"]*(?:cdn-cgi|cloudflareinsights)[^"]*"[^>]*><\/script>/g, "")
  .replace(/\s+/g, " ").replace(/> </g, "><").trim();
const problems = [], ok = [];
const check = (good, text) => (good ? ok : problems).push(text);

const version = await get(live, "/version.json").then((r) => r.ok ? r.json() : {}).catch(() => ({}));
let commit = wanted;
try { commit ??= execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch {}
check(version.commit && commit && version.commit.startsWith(commit), `live commit is ${version.commit ?? "unknown"}, expected ${commit ?? "unknown"}`);

const map = await (await get(local, "/sitemap.xml")).text();
const paths = [...map.matchAll(/<loc>\s*(.*?)\s*<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const liveMap = await (await get(live, "/sitemap.xml")).text();
check(clean(map) === clean(liveMap), "the sitemap matches");
const files = new Set(["/robots.txt"]);
const queue = [...paths];
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length) {
    const path = queue.shift();
    try {
      const [here, there] = await Promise.all([get(local, path), get(live, path)]);
      const [a, b] = await Promise.all([here.text(), there.text()]);
      check(there.status === 200, `${path} returns ${there.status}`);
      check(clean(a) === clean(b), `${path} has the same words and markup`);
      for (const [, file] of a.matchAll(/(?:href|src)="(\/[^"]+\.(?:css|m?js|svg|jpg|png|webp|woff2)(?:\?[^"]*)?)"/g)) files.add(file);
      const preview = b.match(/property="og:image" content="([^"]+)"/)?.[1];
      if (preview) files.add(new URL(preview, live).pathname);
    } catch (error) { problems.push(`${path} could not be compared: ${error.message}`); }
  }
}));
const list = [...files];
await Promise.all(Array.from({ length: 6 }, async () => {
  while (list.length) {
    const file = list.shift();
    try {
      const [a, b] = await Promise.all([local, live].map(async (base) => { const r = await get(base, file); return [r.status, Buffer.from(await r.arrayBuffer())]; }));
      // Cloudflare can also put its own rules on top of robots.txt.
      check(b[0] === 200 && (file === "/robots.txt" ? b[1].toString().includes(a[1].toString().trim()) : a[1].equals(b[1])), `${file} is the same file`);
    } catch (error) { problems.push(`${file} could not be compared: ${error.message}`); }
  }
}));
const junk = await get(live, "/playbook-no-such-page");
check(junk.status === 404, `a made up address returns ${junk.status}`);
const plain = await fetch(live.replace("https:", "http:") + "/", { redirect: "manual" }).catch(() => null);
if (live.startsWith("https:")) check(plain && [301, 302, 307, 308].includes(plain.status) && plain.headers.get("location")?.startsWith("https:"), "http moves to https");
console.log(`${ok.length} checks match across ${paths.length} pages and ${files.size} files.`);
for (const problem of problems) console.error("differs  " + problem);
process.exitCode = problems.length ? 1 : 0;
