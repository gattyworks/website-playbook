// node laws.test.mjs. For each check, one page that breaks the law and one that keeps it. Needs Chrome.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { join } from "node:path";
import { after, test } from "node:test";

const page = (body, css = "") => `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Test</title><style>*{box-sizing:border-box}body{margin:20px;font:18px/1.2 sans-serif}form,.f{display:block}label{display:block}input:not([type=checkbox]){display:block;width:100%;height:44px}${css}</style><main>${body}</main></html>`;
const form = (own, other) => page(`<form>${["Name", "Email", "Phone"].map((w, i) => `<label for="i${i}">${w}</label><input id="i${i}">`).join("")}</form>`, `label{margin:${other}px 0 ${own}px}`);
const row = (width, extra = "") => page(`<div class="wrap"><div class="row">${"<a href='/x'></a>".repeat(6)}</div>${extra}</div>`, `.row{display:flex;gap:10px;overflow-x:auto;width:350px}.row a{flex:0 0 ${width}px;height:120px;background:#ccc}`);
const icons = (gap) => page(`<div class="r"><button aria-label="Edit"></button><button aria-label="Remove"></button></div>`, `.r{display:flex;gap:${gap}px}button{width:18px;height:18px;padding:0;border:0}`);
const clock = (script) => page(`<p>Offer ends in <b id="c">09:59</b></p><script>const end=${script};const draw=()=>{const s=Math.max(0,Math.round((end-Date.now())/1000));c.textContent=String(s/60|0).padStart(2,"0")+":"+String(s%60).padStart(2,"0")};draw();setInterval(draw,250)</script>`);
const box = (label, state = "") => page(`<label class="f"><input type="checkbox" ${state}> ${label}</label>`);
const deadline = Date.now() + 9 * 60000;
const cases = {
  Proximity: [form(12, 14), form(6, 24)],
  "Fitts’s law": [icons(2), icons(30)],
  Closure: [row(170), row(140)],
  Scarcity: [clock("Date.now()+599000"), clock(deadline)],
  Defaults: [box("Add insurance", "checked"), box("Add insurance")],
};
// Pages that look like a fault and are not one.
const fine = {
  "a label that wraps its field": page(`<form>${["Name", "Email"].map((w) => `<label style="margin-bottom:24px">${w}<input></label>`).join("")}</form>`),
  "labels beside their fields": page(`<form>${["Name", "Email"].map((w, i) => `<div style="display:flex;gap:12px;margin:8px 0"><label for="b${i}">${w}</label><input id="b${i}" style="flex:1"></div>`).join("")}</form>`),
  "a row with arrows": row(170, "<button style='height:44px;width:60px'>Next</button>"),
  "links inside a sentence": page("<p>Read <a href='/a'>this</a> <a href='/b'>and this</a> first.</p>"),
  "a clock that shows the time of day": page("<p>We open at 09:30 and close at 18:00.</p>"),
  "cookies the site needs": box("Strictly necessary", "checked"),
};
const pages = new Map();
Object.entries(cases).forEach(([, [bad, good]], i) => { pages.set("/bad" + i, bad); pages.set("/good" + i, good); });
Object.values(fine).forEach((html, i) => pages.set("/fine" + i, html));
const server = createServer(({ url }, answer) => answer.writeHead(pages.has(url) ? 200 : 404, { "content-type": "text/html; charset=utf-8" }).end(pages.get(url) ?? ""));
await new Promise((done) => server.listen(0, "127.0.0.1", done));
after(() => server.close());
const site = "http://127.0.0.1:" + server.address().port;
const run = (...rest) => new Promise((done) => {
  const child = spawn(process.execPath, [join(import.meta.dirname, "laws.mjs"), ...rest]); let out = "";
  child.stdout.on("data", (d) => out += d); child.stderr.on("data", (d) => out += d);
  child.on("close", (status) => done({ out, status }));
});
for (const [i, law] of Object.keys(cases).entries()) test(`${law}: warns about the broken page and stays quiet about the good one`, async () => {
  const bad = await run(site + "/bad" + i, "--strict"), good = await run(site + "/good" + i, "--strict");
  assert.match(bad.out, new RegExp(`\\[look\\] ${law}`), bad.out);
  assert.equal(bad.status, 1);
  assert.doesNotMatch(good.out, /\[look\]/, good.out);
  assert.equal(good.status, 0);
});
test("pages that only look like faults", async () => {
  const names = Object.keys(fine), { out } = await run(...names.map((_, i) => site + "/fine" + i));
  const parts = out.split(/\n(?=http)/).slice(1);
  names.forEach((name, i) => assert.doesNotMatch(parts[i], /\[look\]/, name + "\n" + parts[i]));
});
test("without --strict a warning does not fail the build", async () => assert.equal((await run(site + "/bad0")).status, 0));
