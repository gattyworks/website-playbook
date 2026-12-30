// node checks.test.mjs. Serves small pages with known faults and checks what the tools say about them. Needs Chrome.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, after } from "node:test";

const page = (body, css = "", head = "") => `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Test</title>${head}<style>body{margin:40px;background:#fff;color:#111;font:18px sans-serif}a,button{display:inline-block;margin:20px;padding:14px 22px;border:0;font:inherit;color:#111;text-decoration:none}:focus-visible{outline:4px solid #2457d6}${css}</style></head><body><main><h1>Test</h1>${body}</main></body></html>`;
const art = (color) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="480"><path fill="${color}" d="M0 0h1200v480H0z"/></svg>`)}`;
const pages = {
  "/hover": page(`<button class="grey">Goes grey</button><button class="dim">Goes dim</button><button class="dull">Goes dull</button>
    <button class="deep">Goes deep</button><button class="brand">Goes blue</button><button class="ghost">Gets a tint</button><button class="turn">Turns round</button><button class="ring">Gets a ring</button><a class="lit" href="/a">Lights up</a>
    <nav><ul><li><a class="menu" href="/b">Menu fades</a></li></ul></nav>`,
    `.grey{background:#111;color:#fff}.grey:hover{background:#777}.dim{background:#111;color:#fff}.dim:hover{opacity:.6}.dull{background:#2457d6;color:#fff}.dull:hover{background:#6b7280}
     .deep{background:#2457d6;color:#fff}.deep:hover{background:#173a94}.brand{background:#111;color:#fff}.brand:hover{background:#2457d6}.ghost{background:none}.ghost:hover{background:#e4e4e4}
     .turn{background:#fff;box-shadow:inset 0 0 0 2px #111}.turn:hover{background:#111;color:#fff}.ring{background:#111;color:#fff}.ring:hover{box-shadow:0 0 0 4px #2457d6}.lit:hover{color:#2457d6}nav a{display:inline;padding:0}.menu:hover{color:#999}`),
  // The first button is taken away while the tool looks at it..
  "/moving": page(`<div id="a"><button class="one">Goes away</button></div><button class="two">Stays here</button>`, ".two:hover{background:#2457d6;color:#fff}",
    `<script>addEventListener("DOMContentLoaded",()=>new MutationObserver(()=>{const b=document.querySelector(".one");if(b?.dataset.playbookState)setTimeout(()=>b.remove(),350)}).observe(document,{subtree:true,attributes:true}))</script>`),
  "/preview": page("<p>Words</p>", "", `<meta property="og:image" content="/art.png">`),
  "/switch": page(`<div class="seg"><i></i><button class="on">Chosen</button><button>Other</button></div><p class="pale">Too faint to read</p>`,
    ".seg{position:relative;display:inline-block;background:#eee}.seg i{position:absolute;inset:0 50% 0 0;background:#111}.seg button{position:relative;width:140px;margin:0;background:none}.seg .on{color:#fff}.pale{color:#ccc}"),
  "/blog": page(`<article><a href="/blog/one"><h2>One</h2></a></article><article><a href="/blog/two"><h2>Two</h2></a></article>`),
  "/blog/one": page(`<a href="/blog">Back</a><article><p>Words</p></article>`), "/blog/two": page("<p>Words</p>"),
  "/notes": page(`<article><a href="/notes/one"><img alt="" src="${art("red")}"><h2>One</h2></a></article><article><a href="/notes/two"><img alt="" src="${art("red")}"><h2>Two</h2></a></article>`),
  "/notes/one": page("<p>Words</p>", "", `<meta property="og:image" content="https://example.com/art.png">`), "/notes/two": page("<p>Words</p>", "", `<meta property="og:image" content="https://example.com/art.png">`),
  "/full": page(`<article><a href="/full/one"><img alt="" src="${art("red")}"><h2>One</h2></a></article><article><a href="/full/two"><img alt="" src="${art("blue")}"><h2>Two</h2></a></article>`),
  "/full/one": page("<p>Words</p>", "", `<meta property="og:image" content="https://example.com/art.png">`), "/full/two": page("<p>Words</p>", "", `<meta property="og:image" content="https://example.com/two.png">`),
};
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const server = createServer(({ url }, answer) => {
  const picture = url.endsWith(".png"), body = picture ? png : pages[url];
  answer.writeHead(body ? 200 : 404, { "content-type": picture ? "image/png" : "text/html" }).end(body ?? "Nothing here");
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const site = "http://127.0.0.1:" + server.address().port, folder = mkdtempSync(join(tmpdir(), "playbook-checks-"));
after(() => { server.close(); rmSync(folder, { recursive: true, force: true, maxRetries: 5 }); });
const run = (tool, ...rest) => new Promise((done) => {
  const child = spawn(process.execPath, [join(import.meta.dirname, tool), ...rest]), r = { out: "", err: "" };
  child.stdout.on("data", (d) => r.out += d);
  child.stderr.on("data", (d) => r.err += d);
  child.on("close", (status) => done({ ...r, status }));
});
// The lines under one finding.
const under = (out, title) => out.split(/\n(?=\[|\n)/).find((part) => part.includes(title)) ?? "";

test("states.mjs reports a hover that fades, and leaves a livelier one alone", async () => {
  const r = await run("states.mjs", site + "/hover", "--out", folder, "--strict");
  const faded = under(r.out, "Hover looks weaker than rest");
  for (const words of ["Goes grey", "Goes dim", "Goes dull", "Menu fades"]) assert.ok(faded.includes(words), `should report ${words}\n${r.out}${r.err}`);
  for (const words of ["Goes deep", "Goes blue", "Gets a tint", "Turns round", "Gets a ring", "Lights up"]) assert.ok(!faded.includes(words), `should accept ${words}\n${r.out}`);
  assert.equal(r.status, 1);
});
test("states.mjs skips a control that the page took away", async () => {
  const r = await run("states.mjs", site + "/moving", "--out", folder);
  assert.equal(r.status, 0, r.err);
  assert.match(r.out, /SKIPPED.*\n.*Goes away/);
  assert.match(r.out, /^1 kinds of controls/m);
});
test("audit.mjs reports a preview address that is not full, and still checks the file", async () => {
  const r = await run("audit.mjs", site + "/preview", "--pages", "1", "--strict");
  assert.equal(r.err, "");
  assert.match(under(r.out, "not a full address"), /\[high\] step 6[^]*\/art\.png/);
  assert.ok(!r.out.includes("does not load as a picture"), r.out);
});
test("audit.mjs does not guess the contrast on a part that moves behind the words", async () => {
  const { out } = await run("audit.mjs", site + "/switch", "--pages", "1");
  const faint = under(out, "Text contrast is too low");
  assert.ok(faint.includes("Too faint to read"), out);
  assert.ok(!faint.includes("Chosen"), out);
  assert.match(out, /Contrast was skipped for 1 piece.*separate part/s);
});
test("blog.mjs fails when parts of the blog are missing", async () => {
  const r = await run("blog.mjs", site + "/blog");
  for (const part of ["search field", "List and Blocks", "On this page at 390px", "art for each story", "a link preview for each story"]) assert.match(r.out, new RegExp("MISSING +" + part), r.out);
  assert.equal(r.status, 1);
  const shared = (await run("blog.mjs", site + "/notes")).out;
  assert.match(shared, /FAIL +each story has its own art/);
  assert.match(shared, /FAIL +each story has its own link preview/);
  const full = (await run("blog.mjs", site + "/full")).out;
  assert.match(full, /pass +each story has its own art/);
  assert.match(full, /pass +each story has its own link preview/);
});
test("colors.mjs measures every pair, also as color blind people see it", async () => {
  const bad = await run("colors.mjs", "#d62728", "#2ca02c", "#1f4fd8");
  assert.equal(bad.status, 1);
  assert.match(bad.out, /too close +#d62728 #2ca02c .*(protan|deutan)/);
  assert.ok(!bad.out.includes("#d62728 #1f4fd8"), bad.out);
  assert.equal((await run("colors.mjs", "#0b2a6f", "#e8590c", "#f5d547")).status, 0);
  assert.equal((await run("colors.mjs", "red", "#fff")).status, 2);
});
