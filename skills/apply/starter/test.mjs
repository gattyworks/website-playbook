// npm test. Checks the built site and the clock that holds scheduled posts.
import { score } from "./src/score.mjs";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { assets } from "./serve.mjs";
import { cleanPath, handle, publishTime } from "./worker.mjs";

const site = JSON.parse(readFileSync("site.json", "utf8"));
const file = (path) => readFileSync("dist/" + path, "utf8");
const html = readdirSync("dist", { recursive: true }).map((p) => p.replaceAll("\\", "/")).filter((p) => p.endsWith(".html"));
const due = "2026-06-01T10:00:00+05:30", now = Date.parse(due);
const ask = (path, schedule, at = now, init) => handle(new Request("https://x.test" + path, init), { ASSETS: assets }, { schedule }, at);
const [slug] = readdirSync("src/posts").map((name) => name.slice(0, -5));

test("every page has one title, one h1, a canonical address, data and unique ids", () => {
  for (const path of html) {
    const page = file(path);
    assert.equal(page.match(/<h1[ >]/g)?.length, 1, path);
    assert.equal(page.match(/rel="canonical"/g)?.length, 1, path);
    JSON.parse(page.match(/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.doesNotMatch(page, /\{\{\w+\}\}/, path);
    const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, path + " repeats an id");
    for (const [, id] of page.matchAll(/(?:aria-controls|aria-labelledby|for)="([^"]+)"|href="#([^"]+)"/g)) if (id) assert.ok(ids.includes(id), path + " points to missing #" + id);
  }
});
test("links inside the site lead somewhere", () => {
  for (const path of html)
    for (const [, link] of file(path).matchAll(/(?:href|src)="(\/[^"?#]*)/g))
      assert.ok(["", ".html", "index.html"].some((end) => link + end !== "/" && existsSync("dist" + link + end) && /\.\w+$/.test(link + end)), path + " links to " + link);
});
test("only blog pages glide, and the page itself carries the rule", () => {
  for (const path of html) for (const part of ["/assets/blog.css", "@view-transition"]) assert.equal(file(path).includes(part), path.startsWith("blog"), path + " " + part);
  for (const path of html.filter((p) => p.startsWith("blog"))) assert.ok(file(path).indexOf("@view-transition") < file(path).indexOf("/assets/site.css"), path);
});
test("every article lists its own sections and shares art with its card", () => {
  for (const path of html.filter((p) => p.startsWith("blog/"))) {
    const page = file(path);
    assert.deepEqual([...(page.split('class="page-index"')[1] ?? "").split("</nav>")[0].matchAll(/href="#([^"]+)"/g)].map((m) => m[1]),
      [...page.matchAll(/<h2 id="([\w-]+)">/g)].map((m) => m[1]).filter((id) => !/-title$/.test(id)), path);
    assert.ok(file("blog.html").includes(page.match(/--art:art-[\w-]+/)[0]));
  }
});
test("publish times need a real date, a time and a timezone", () => {
  for (const bad of [undefined, null, "", "2026-06-01", "2026-02-30T00:00:00Z", "2026-06-01T24:00:00Z", "2026-06-01T10:00:00"]) assert.ok(Number.isNaN(publishTime(bad)), String(bad));
  assert.equal(publishTime("2028-02-29T00:00:00Z"), Date.UTC(2028, 1, 29));
});
test("a scheduled post appears on time and not before", async () => {
  const schedule = { [slug]: due };
  assert.equal((await ask("/blog/" + slug, schedule, now - 1)).status, 404);
  assert.equal((await ask("/blog/" + slug, schedule, now)).status, 200);
  for (const path of ["/", "/blog", "/sitemap.xml", "/feed.xml", "/llms.txt"]) {
    assert.ok(!(await (await ask(path, schedule, now - 1)).text()).includes(slug), path + " gives it away early");
    assert.ok((await (await ask(path, schedule, now)).text()).includes(slug), path);
  }
});
test("no spelling of the address gets past the clock", async () => {
  for (const path of [`/blog/${slug}/`, `/blog/${slug}.html`, `/%62log/${slug}`, `/blog%2F${slug}`, `/blog/%25${slug.charCodeAt(0).toString(16)}${slug.slice(1)}`, `//blog//${slug}`, `/blog/${slug}/index.html`, `/blog/${slug}?sh=b`, `/assets%2F..%2Fblog%2F${slug}`, `/assets/..%2fblog/${slug}`, `/x/%2e%2e/blog/${slug}`, `/blog/x/..%2f${slug}`, "/blog/constructor", "/%zz"]) {
    const response = await ask(path, { [slug]: due }, now - 1);
    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
  }
  assert.equal(cleanPath("/blog/a/index.html"), "/blog/a");
});
test("?sh=a shows held posts and drafts, stays out of search and carries through links", async () => {
  const list = await ask("/blog?sh=a", { [slug]: null }, now), body = await list.text();
  assert.ok(body.includes(`href="/blog/${slug}?sh=a"`));
  assert.match(body, /class="held">Draft/);
  const article = await ask(`/blog/${slug}?sh=a`, { [slug]: null }, now);
  assert.equal(article.status, 200);
  assert.equal(article.headers.get("X-Robots-Tag"), "noindex, nofollow");
  assert.equal(article.headers.get("Cache-Control"), "no-store");
  assert.ok((await article.text()).includes('class="go-back" href="/blog?sh=a"'));
  assert.equal((await ask("/blog/nothing?sh=a", {}, now)).status, 404);
  assert.ok(!(await (await ask("/sitemap.xml?sh=a", { [slug]: null }, now)).text()).includes(slug));
});
test("the build names its commit and the kit holds its files", () => {
  assert.ok("commit" in JSON.parse(file("version.json")));
  const kit = readFileSync("dist/assets/brand-kit.zip");
  assert.ok(kit.readUInt16LE(kit.length - 12) >= 3);
});
test("the copying notice reaches machines, and people only when site.json says so", { skip: !site.protect.on && "turned off" }, () => {
  for (const path of html) {
    const page = file(path), visible = page.replace(/<!--[\s\S]*?-->|<script[\s\S]*?<\/script>/g, "").split("<body")[1];
    assert.match(page, /^<!doctype html>\n<!-- This site's design/, path);
    assert.equal(/Please don’t copy this site/.test(visible), site.protect.show, path);
  }
  for (const path of ["llms.txt", "robots.txt", ...(site.protect.show ? ["copying.html"] : [])]) assert.ok(file(path).includes(site.protect.email), path);
  assert.match(file("robots.txt"), /^Content-Signal: .*ai-train=no$/m);
});
// If the site starts storing something, this fails until the privacy page says so.
test("the site stores nothing on the device", () => {
  for (const name of readdirSync("public/assets").filter((n) => n.endsWith(".js")))
    assert.doesNotMatch(file("assets/" + name), /localStorage|sessionStorage|document\.cookie|indexedDB|sendBeacon/, name);
});
test("the design page ends on the playbook card, unless site.json turns it off", () => {
  const page = readFileSync("dist/design.html", "utf8"), card = page.indexOf('class="guide-next"');
  assert.equal(page.split("https://website.gattyworks.com/#get").length - 1, site.playbook ? 2 : 0);
  assert.equal(card > page.indexOf('id="score"'), Boolean(site.playbook));
  assert.ok(!page.slice(card).includes("brand-kit.zip"));
});

test("the request pop-up is off, an email draft or a form, as site.json says", () => {
  const { by, endpoint } = site.request, page = readFileSync("dist/design.html", "utf8");
  assert.equal(page.includes('id="request"'), by !== "off");
  assert.equal(page.includes("/assets/request.js"), by === "form");
  if (by === "form") assert.doesNotMatch(readFileSync("dist/privacy.html", "utf8"), /records nothing/, "Privacy must say what the form records");
  if (by === "form") assert.ok(endpoint.startsWith("https://"), "the form needs a secure address");
});
test("the brand kit opens with its license when protection is on", { skip: !site.protect.on && "turned off" }, () => {
  const kit = readFileSync("dist/assets/brand-kit.zip").toString("utf8");
  assert.ok(kit.slice(30).startsWith("READ-ME-FIRST.md") || kit.indexOf("READ-ME-FIRST.md") < 40);
  assert.ok(kit.includes(`This kit is for ${site.name} only.`));
  assert.ok(readFileSync("dist/design.html", "utf8").includes("not licensed for any other product"));
});
test("the design score is worked out from evidence", () => {
  const { groups } = JSON.parse(readFileSync("src/checks.json", "utf8")), report = JSON.parse(readFileSync("dist/assets/design-score.json", "utf8"));
  assert.equal(groups.reduce((sum, g) => sum + g.weight, 0), 100);
  assert.equal(report.score, score({ groups }).total);
  assert.ok(readFileSync("dist/design.html", "utf8").includes(`<strong>${report.score}<span>`));
  const line = (status, evidence = "seen") => ({ what: status, status, evidence });
  assert.equal(score({ groups: [{ weight: 60, checks: [line("pass"), line("untested")] }, { weight: 40, checks: [line("pass"), line("n/a")] }] }).total, 70);
  assert.throws(() => score({ groups: [{ weight: 100, checks: [line("pass", "")] }] }), /needs evidence/);
});
test("the closing card is a different shade from the page", () => {
  const { primitive, semantic } = JSON.parse(readFileSync("src/tokens.json", "utf8"));
  const value = (name) => { const v = semantic[name].$value; return v.startsWith("{") ? primitive[v.slice(11, -1)].$value : v; };
  assert.notEqual(value("heading").toLowerCase(), value("canvas").toLowerCase());
});
test("the starter was made yours before release", { skip: site.origin === "https://example.com" && "still the starter" }, () => {
  assert.doesNotMatch(html.map(file).join(""), /Sample|hello@example\.com/);
  assert.notEqual(JSON.parse(readFileSync("src/tokens.json", "utf8")).primitive.mark?.$value, "#2457d6", "Choose this brand's own color");
});
test("questions, policies and the security contact are in place", () => {
  const home = file("index.html");
  for (const [q] of site.questions ?? []) assert.ok(home.includes(q), q);
  for (const path of html.filter((p) => p !== "404.html")) for (const [href] of site.policies) assert.ok(file(path).includes(`href="${href}"`), path + " leaves out " + href);
  assert.ok(Date.parse(file(".well-known/security.txt").match(/Expires: (.+)/)[1]) > Date.now());
  // Nothing may start hidden in the page itself, so it still shows without a script.
  for (const path of html) assert.doesNotMatch(file(path), /class="[^"]*\bwaiting\b/, path);
});
test("links to other services open in a new tab", () => {
  const { origin, ours = [] } = JSON.parse(readFileSync("site.json", "utf8")), own = [new URL(origin).hostname, ...ours];
  for (const name of readdirSync("dist", { recursive: true }).filter((n) => n.endsWith(".html")))
    for (const [link, attributes, host] of readFileSync("dist/" + name, "utf8").matchAll(/<a ([^>]*?href="https?:\/\/([^"\/?#]+)[^>]*)>/g))
      if (!own.some((o) => host === o || host.endsWith("." + o)) && !attributes.includes("data-same")) assert.match(attributes, /target="_blank"/, name + " " + link);
});
