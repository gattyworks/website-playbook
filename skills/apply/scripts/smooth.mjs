// Is scrolling smooth, and what makes it heavy? Counts the processor time Chrome needs for each frame.
// node smooth.mjs <page address> [<the older version's address>] [--rounds 3] [--width 390] [--strict]
// Give two addresses to compare a change with what it replaces. Two local builds are fairest. The versions take turns, each in a fresh browser.
import { launch } from "./chrome.mjs";
const args = process.argv.slice(2), value = (name, other) => { const i = args.indexOf(name); return i < 0 ? other : Number(args.splice(i, 2)[1]); };
const rounds = value("--rounds", 3), width = value("--width", 390), strict = args.includes("--strict"), urls = args.filter((a) => /^https?:/.test(a)).slice(0, 2);
if (!urls.length || !(rounds > 0) || !(width > 0)) { console.error("Usage: node smooth.mjs <page address> [<older address>] [--rounds 3] [--width 390] [--strict]"); process.exit(2); }
if (urls[1] && rounds < 3) { console.error("One or two rounds can't compare versions. Use --rounds 3 or more."); process.exit(2); }
// A weak phone can be four times slower than this computer, and has 16 milliseconds for each frame.
const limit = 4, kinds = {
  "your scripts": ["FunctionCall", "EvaluateScript", "FireAnimationFrame", "EventDispatch", "TimerFire", "RunMicrotasks", "ParseHTML"],
  "working out styles": ["UpdateLayoutTree"], "working out positions": ["Layout"], "drawing": ["PrePaint", "Paint", "Layerize", "UpdateLayer", "Commit"],
};
const wait = (ms) => new Promise((done) => setTimeout(done, ms)), middle = (list) => [...list].sort((a, b) => a - b)[list.length >> 1];

async function measure(url) {
  const browser = await launch();
  try {
    const page = await browser.newPage(), events = [];
    await page.size(width, 800, width < 500 ? 3 : 1, width < 500);
    await page.goto(url);
    await wait(2500);
    let finish;
    const finished = new Promise((done) => { finish = done; });
    page.on("Tracing.dataCollected", ({ value }) => events.push(...value));
    page.on("Tracing.tracingComplete", () => finish());
    await page.call("Tracing.start", { transferMode: "ReportEvents", categories: "-*,devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.stack" });
    await page.run(async () => {
      document.documentElement.style.scrollBehavior = "auto";
      const end = document.documentElement.scrollHeight - innerHeight, began = performance.now(), time = 8000;
      await new Promise((done) => {
        const step = (now) => { scrollTo(0, end * Math.min(1, (now - began) / time)); now - began < time ? requestAnimationFrame(step) : done(); };
        requestAnimationFrame(step);
      });
    });
    await page.call("Tracing.end");
    await finished;
    const thread = events.find((e) => e.name === "FireAnimationFrame")?.tid;
    const work = events.filter((e) => e.ph === "X" && e.tid === thread && e.tdur >= 0).sort((a, b) => a.ts - b.ts || b.dur - a.dur);
    const frames = work.filter((e) => e.name === "Commit").length, scrolled = work.filter((e) => e.name === "ScrollLayer").length;
    // A page behind another window isn't drawn, and then every number looks wonderful.
    if (frames < 100 || scrolled < frames * .3) return null;
    // Each event's own time, without the events inside it.
    const open = [], own = {}, blame = {};
    for (const e of work) {
      while (open.length && open.at(-1).ts + open.at(-1).dur <= e.ts) open.pop();
      own[e.name] = (own[e.name] ?? 0) + e.tdur;
      if (open.length) own[open.at(-1).name] -= e.tdur;
      if (["UpdateLayoutTree", "Layout"].includes(e.name)) {
        const at = (e.args?.beginData?.stackTrace ?? e.args?.data?.stackTrace)?.find((s) => /^https?:/.test(s.url));
        if (at) { const name = `${at.functionName || "a function"} in ${at.url.split("/").pop().split("?")[0]} line ${at.lineNumber}`, b = blame[name] ??= { time: 0, times: 0 }; b.time += e.tdur; b.times++; }
      }
      open.push(e);
    }
    const each = (n) => n / 1000 / frames;
    return { total: each(Object.values(own).reduce((a, b) => a + b, 0)), parts: Object.fromEntries(Object.entries(kinds).map(([name, list]) => [name, each(list.reduce((n, k) => n + (own[k] ?? 0), 0))])), blame: Object.entries(blame).map(([name, b]) => ({ name, time: each(b.time), often: b.times / frames })) };
  } finally { await browser.close(); }
}

const results = urls.map(() => []);
for (let r = 0; r < rounds; r++) for (const [i, url] of urls.entries()) {
  const one = await measure(url) ?? await measure(url);
  if (one) results[i].push(one);
}
if (results.some((list) => !list.length)) { console.error("The page did not scroll, or Chrome did not draw it. There is nothing to measure."); process.exit(1); }
const totals = results.map((list) => middle(list.map((r) => r.total))), ms = (n) => n.toFixed(2).padStart(6) + " ms";
const spread = Math.max(...results.map((list) => (Math.max(...list.map((r) => r.total)) - Math.min(...list.map((r) => r.total))) / middle(list.map((r) => r.total))));
console.log(`\nWork for each frame while scrolling, at ${width}px\n`);
for (const [i, url] of urls.entries()) {
  console.log(`${i ? "Older" : "This "}  ${ms(totals[i])}  ${i ? "" : totals[i] <= limit ? "ok, the limit is 4 ms" : "LOOK, the limit is 4 ms"}  ${url}`);
  for (const name of Object.keys(kinds)) console.log(`         ${ms(middle(results[i].map((r) => r.parts[name])))}  ${name}`);
}
const change = totals[1] ? Math.round((totals[0] / totals[1] - 1) * 100) : 0, unclear = spread > .33 || Math.abs(change) <= Math.max(5, spread * 50);
if (totals[1]) console.log(`\n${unclear ? "No clear difference from the older version" : change < 0 ? `${-change}% lighter than the older version` : `LOOK  ${change}% heavier than the older version`}. Runs differed by up to ${Math.round(spread * 100)}%.`);
if (spread > .33) console.log("The runs differ a lot, so this computer is busy. Close things and use --rounds 6 before you believe a small change.");
const seen = {};
for (const r of results[0]) for (const b of r.blame) (seen[b.name] ??= []).push(b);
const asks = Object.entries(seen).map(([name, list]) => ({ name, time: middle(list.map((b) => b.time)), often: middle(list.map((b) => b.often)) })).filter((b) => b.often > .3 && b.time > .02).sort((a, b) => b.time - a.time).slice(0, 5);
if (asks.length) {
  console.log("\nThese make the browser stop and measure the page in most frames. Let it tell you instead, with an IntersectionObserver.");
  for (const b of asks) console.log(`  ${ms(b.time)}  ${b.name}`);
}
console.log("\nNOT CHECKED  Real phones, Safari and Firefox, the graphics chip, and heat and battery.");
if (strict && (totals[0] > limit || (totals[1] && !unclear && change > 0))) process.exitCode = 1;
