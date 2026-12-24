// Opens the components page in Chrome and checks what each part does. node test.mjs
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { launch } from "../scripts/chrome.mjs";
import { budget, linesOf } from "./joins-budget.js";
import { moods } from "./demo/moods.js";
const types = { html: "text/html", css: "text/css", js: "text/javascript", json: "application/json", webp: "image/webp", svg: "image/svg+xml" };
const server = createServer(async (request, response) => {
  const path = new URL(request.url, "http://x").pathname;
  try { const body = await readFile(new URL(".." + path, import.meta.url)); response.writeHead(200, { "Content-Type": types[path.split(".").pop()] ?? "text/plain" }).end(body); } catch { response.writeHead(404).end(); }
});
await new Promise((done) => server.listen(0, done));
const browser = await launch();
try {
  const page = await browser.newPage(), rest = (ms) => new Promise((done) => setTimeout(done, ms));
  // Waits for a state, so a slow computer doesn't fail a good component.
  const until = async (check, what, most = 8000) => { for (const end = Date.now() + most; Date.now() < end; await rest(60)) if (await page.run(check)) return; assert.fail("Never happened: " + what); };
  await page.size(390, 800, 1, true);
  await page.goto(`http://localhost:${server.address().port}/components/index.html`);
  await until(() => document.querySelector(".choice.ready") && document.querySelector(".progress"), "the page is ready");
  assert.equal(await page.run(() => document.documentElement.scrollWidth - innerWidth), 0, "too wide at 390px");

  const quick = await page.run(async () => {
    let seen = 0;
    const list = document.getElementById("stories"), watch = new MutationObserver(() => { seen += list.querySelectorAll(".bones").length; });
    watch.observe(list, { childList: true });
    document.querySelector('[data-load="150"]').click();
    while (!list.querySelector("article")) await new Promise((done) => setTimeout(done, 30));
    return seen;
  });
  assert.equal(quick, 0, "quick work showed a placeholder");
  await page.run(() => document.querySelector('[data-load="2500"]').click());
  await until(() => document.querySelectorAll("#stories .bones i").length > 10, "a placeholder for slow work");
  assert.equal(await page.run(() => document.getElementById("stories").getAttribute("aria-busy")), "true");
  await until(() => document.querySelector("#stories article"), "the stories arrive");
  assert.deepEqual(await page.run(() => [document.querySelectorAll(".bones, .wait-words[role=status]").length, document.getElementById("stories").getAttribute("aria-busy")]), [0, null], "something was left behind");

  const width = await page.run(() => document.getElementById("save").offsetWidth);
  await page.run(() => document.getElementById("save").click());
  await until(() => document.querySelector("#save .spinner"), "the button works");
  assert.equal(await page.run(() => document.getElementById("save").offsetWidth), width, "the button changed size");
  await until(() => document.querySelector("#save.done"), "the button finishes");
  await page.run(() => document.getElementById("fail").click());
  await until(() => document.getElementById("said").textContent.includes("Try again"), "a failure is explained");

  await page.run(() => document.querySelectorAll(".choice input")[2].click());
  await until(() => { const mark = document.querySelector(".choice-mark").getBoundingClientRect(), label = document.querySelectorAll(".choice label")[2].getBoundingClientRect(); return Math.abs(mark.left - label.left) < 2 && Math.abs(mark.width - label.width) < 2; }, "the highlight reaches the choice");
  await page.run(() => document.getElementById("undo").click());
  await until(() => document.querySelector(".toast"), "a message");
  await page.run(() => document.querySelector(".toast button").click());
  await until(() => document.querySelector(".toasts").textContent === "It’s backClose", "undo runs");
  // Faults a reviewer found. Each one stays fixed.
  const faults = await page.run(async () => {
    const { wait, busy } = await import("./load.js"), { say, choices, copies } = await import("./parts.js"), out = [], rest = (ms) => new Promise((done) => setTimeout(done, ms));
    const later = (ms) => new Promise((done) => setTimeout(done, ms)), place = document.createElement("div");
    document.querySelector(".wrap").append(place);
    let ended = false;
    const one = wait(place, later(900)), two = wait(place, later(4000)).then(() => { ended = true; });
    await one;
    if (!ended && !place.querySelector(".spinner")) out.push("a second wait lost its loader");
    await two;
    if (place.childElementCount || place.hasAttribute("aria-busy")) out.push("a wait left something behind");
    document.querySelectorAll(".toast button").forEach((b) => b.click());
    await rest(400);
    let runs = 0;
    say("First", { action: "Undo", run: () => runs++ }); say("Second");
    await rest(500);
    const [a, b] = [...document.querySelectorAll(".toast")].map((t) => t.getBoundingClientRect());
    if (a.bottom > b.top) out.push("messages cover each other");
    const undo = document.querySelector(".toast button"); undo.click(); undo.click();
    if (runs !== 1) out.push("undo ran " + runs + " times");
    const button = Object.assign(document.createElement("button"), { className: "button", textContent: "Go" });
    place.append(button);
    const work = busy(button, later(30)), flashed = !!button.querySelector(".spinner");
    await work;
    if (flashed) out.push("quick work flashed a spinner");
    document.documentElement.style.fontSize = "200%";
    await rest(300);
    if (document.documentElement.scrollWidth > innerWidth) out.push("too wide with large text");
    return out;
  });
  assert.deepEqual(faults, []);
  await page.run(() => document.getElementById("send").click());
  await until(() => { const layer = document.querySelector("#send .filling"); return layer && parseFloat(getComputedStyle(layer).clipPath.split(" ")[1]) < 70; }, "the button fills while it sends");
  await until(() => !document.querySelector(".filling") && document.getElementById("send").textContent.includes("Thank you"), "the full button turns into a thank-you");
  // An answer grows step by step, turns around halfway, and closes the one beside it.
  const fold = await page.run(async () => {
    document.documentElement.style.fontSize = "";
    const [one, two] = document.querySelectorAll("details.answer"), rest = (ms) => new Promise((done) => setTimeout(done, ms)), sizes = new Set(), shut = one.offsetHeight;
    one.querySelector("summary").click();
    for (const end = performance.now() + 900; performance.now() < end; await new Promise(requestAnimationFrame)) sizes.add(one.offsetHeight);
    const full = one.offsetHeight;
    two.querySelector("summary").click();
    await rest(1200);
    const swapped = !one.open && two.open;
    two.querySelector("summary").click();
    await rest(30);
    two.querySelector("summary").click();
    await rest(1200);
    return { grew: full > shut + 20, steps: sizes.size, swapped, turned: two.open };
  });
  assert.ok(fold.grew && fold.steps > 3 && fold.swapped && fold.turned, "answers: " + JSON.stringify(fold));
  // Section transitions. Each one must end in the plain finished state, whichever way the browser times it.
  for (const how of ["the browser's own timing", "our small listener", "less motion"]) {
    const page = await browser.newPage(), at = (y) => page.run(async (y) => { scrollTo(0, y); await new Promise((done) => setTimeout(done, 160)); return Math.round(document.documentElement.scrollWidth - innerWidth); }, y);
    await page.size(390, 800, 1, true);
    if (how === "our small listener") await page.call("Page.addScriptToEvaluateOnNewDocument", { source: "delete globalThis.ViewTimeline" });
    if (how === "less motion") await page.call("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await page.goto(`http://localhost:${server.address().port}/components/joins.html`);
    await rest(400);
    if (how === "less motion") assert.equal(await page.run(() => document.getAnimations().length + document.querySelectorAll(".pinned, .join-behind").length), 0, "joins move with less motion asked for");
    else {
      const wide = await page.run(async () => {
        const el = document.querySelector('[data-join="widen"]'), wait = () => new Promise((done) => setTimeout(done, 200)), top = el.getBoundingClientRect().top + scrollY;
        const reaches = async (part) => { scrollTo(0, top - innerHeight * part); await wait(); return el.contains(document.elementFromPoint(3, innerHeight - 4)); };
        return [await reaches(.8), await reaches(.1), await reaches(.8)];
      });
      assert.deepEqual(wide, [false, true, false], "widen does not open and close with " + how);
      const near = await page.run(async () => {
        const el = document.querySelector('[data-join="panel"]'), top = el.getBoundingClientRect().top + scrollY, out = [];
        for (const part of [.04, .3]) { scrollTo(0, top + (el.offsetHeight - innerHeight) * part); await new Promise((done) => setTimeout(done, 250)); const words = el.querySelector(".join-before").getBoundingClientRect(); let y = Math.ceil(words.bottom); while (y < innerHeight && !document.elementsFromPoint(innerWidth / 2, y).includes(el.querySelector(".join-view"))) y++; out.push(y - words.bottom); }
        return out;
      });
      assert.ok(near.every((gap) => gap > 8 && gap < 60), `the message is not close to the tab with ${how}: ${near}`);
      const dot = await page.run(async () => {
        const el = document.querySelector('[data-join="dot"]'), top = el.getBoundingClientRect().top + scrollY; scrollTo(0, top + (el.offsetHeight - innerHeight) * .72); await new Promise((done) => setTimeout(done, 250));
        const r = el.querySelector(".join-dot").getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        return [[0, 0], [innerWidth, 0], [0, innerHeight], [innerWidth, innerHeight]].every(([a, b]) => Math.hypot(a - x, b - y) <= r.width / 2);
      });
      assert.ok(dot, `the dot does not cover every corner with ${how}`);
    }
    if (how !== "less motion") {
      const opened = await page.run(async () => {
        const el = document.querySelector('[data-join="window"]'), top = el.getBoundingClientRect().top + scrollY, view = el.querySelector(".join-view"), seen = [];
        for (const part of [.02, .8]) { scrollTo(0, top + (el.offsetHeight - innerHeight) * part); await new Promise((done) => setTimeout(done, 250)); seen.push(document.elementsFromPoint(4, innerHeight / 2).includes(view)); }
        return seen;
      });
      assert.deepEqual(opened, [false, true], `the window does not start small and end full with ${how}`);
    }
    const height = await page.run(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 500) assert.ok(await at(y) <= 0, `joins make the page wider than the screen at ${y} with ${how}`);
    // A press must still land after everything has moved. A clip on a parent once stopped this.
    assert.equal(await page.run(() => { const last = document.getElementById("last"), r = last.getBoundingClientRect(); document.elementFromPoint(r.left + 5, r.top + 5)?.click(); return last.dataset.pressed; }), "yes", "the last button is dead with " + how);
  }
  // The sample page: every mood is inside the budget, the page really has those lines, and two photos swap and leave nothing behind.
  for (const [name, { lines }] of Object.entries(moods)) assert.deepEqual(budget(lines), [], name + " is over the budget");
  assert.ok(budget(["dot", "takeover", "push", "curve"]).length >= 3, "the budget misses a page that is far too loud");
  const sample = await browser.newPage();
  await sample.size(390, 800, 1, true);
  await sample.goto(`http://localhost:${server.address().port}/components/demo/page.html?mood=calm`);
  await rest(400);
  assert.deepEqual(await sample.run(`() => (${linesOf})()`), moods.calm.lines);
  // The brand's own shape on an edge is a picture. A wrong address shows no edge at all, and nobody notices.
  await sample.goto(`http://localhost:${server.address().port}/components/demo/page.html?mood=play`);
  await rest(400);
  assert.equal(await sample.run(async () => { const hill = document.querySelector("[data-edge] > .join-hill"); document.querySelector("[data-edge]").scrollIntoView(); await new Promise((done) => setTimeout(done, 300)); return (await fetch(getComputedStyle(document.querySelector("[data-edge] > .join-hill") ?? hill, "::before").maskImage.slice(5, -2))).headers.get("content-type"); }), "image/svg+xml", "the edge picture was not found");
  const swapped = await sample.run(async () => {
    const frame = document.querySelector(".luma"), button = document.getElementById("swap"), rest = (ms) => new Promise((done) => setTimeout(done, ms)), shown = () => [...frame.querySelectorAll("img")].map((img) => !img.hidden);
    button.click(); await rest(1600); const one = shown(); button.click(); await rest(250); button.click(); button.click(); await rest(1600);
    return { one, two: shown(), left: frame.querySelectorAll("canvas").length };
  });
  assert.deepEqual(swapped, { one: [false, true], two: [true, false], left: 0 });
  console.log("Components: all checks pass");
} finally { await browser.close(); server.close(); }
