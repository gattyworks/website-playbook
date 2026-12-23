// Is the page light and smooth? Loads it like a cheap phone, then scrolls through it.
// node speed.mjs <page address> [--slow 4] [--strict]
// Numbers change with how busy this computer is. Run it twice before you act on a small difference.
import { launch } from "./chrome.mjs";
const args = process.argv.slice(2), strict = args.includes("--strict"), at = args.indexOf("--slow"), slow = at < 0 ? 4 : Number(args[at + 1]);
const url = args.find((a) => /^https?:/.test(a));
if (!url) { console.error("Usage: node speed.mjs <page address> [--slow 4] [--strict]"); process.exit(2); }
// Limits for a page people meet first. A page may break one on purpose. Then write down why.
const limits = { first: 500, all: 1500, script: 100, picture: 200, lcp: 2500, shift: .1, block: 200, frame: 20 };
const browser = await launch();
try {
  const page = await browser.newPage(), files = new Map(), kb = (n) => Math.round(n / 102.4) / 10;
  page.on("Network.responseReceived", ({ requestId, type, response }) => files.set(requestId, { type, url: response.url, size: 0 }));
  page.on("Network.loadingFinished", ({ requestId, encodedDataLength }) => { const f = files.get(requestId); if (f) f.size = encodedDataLength; });
  // An empty page should run smoothly. If it doesn't, the times below say more about this computer than the site.
  const idle = await page.run(async () => { const t = []; let last = performance.now(); for (let i = 0; i < 90; i++) { await new Promise(requestAnimationFrame); const now = performance.now(); t.push(now - last); last = now; } return t.sort((a, b) => a - b)[85]; });
  const busy = idle > 24;
  await page.size(390, 800, 2, true);
  await page.call("Network.setCacheDisabled", { cacheDisabled: true });
  await page.call("Emulation.setCPUThrottlingRate", { rate: slow });
  await page.call("Page.addScriptToEvaluateOnNewDocument", { source: `window.__speed = { lcp: 0, what: "", shift: 0, block: 0 };
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { __speed.lcp = e.startTime; __speed.what = (e.element?.tagName ?? "") + " " + (e.element?.className ?? ""); })).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) __speed.shift += e.value; })).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { __speed.block += Math.max(0, e.duration - 50); })).observe({ type: "longtask", buffered: true });` });
  await page.goto(url);
  await new Promise((done) => setTimeout(done, 1500));
  const total = () => [...files.values()].reduce((sum, f) => sum + f.size, 0);
  const first = total(), start = await page.run(() => ({ ...window.__speed }));
  // Scroll at a steady pace for ten seconds, and time every frame.
  const scroll = await page.run(async () => {
    document.documentElement.style.scrollBehavior = "auto";
    const frames = [], end = document.documentElement.scrollHeight - innerHeight, began = performance.now();
    let last = began;
    while (last - began < 10000 && end > 0) {
      await new Promise(requestAnimationFrame);
      const now = performance.now();
      frames.push(now - last);
      last = now;
      scrollTo(0, end * Math.min(1, (now - began) / 9500));
    }
    frames.sort((a, b) => a - b);
    return { median: frames[frames.length >> 1] ?? 0, slow: frames[Math.floor(frames.length * .95)] ?? 0, count: frames.length };
  });
  const all = [...files.values()], sum = (type) => all.filter((f) => f.type === type).reduce((n, f) => n + f.size, 0), shift = (await page.run(() => window.__speed.shift));
  const picture = all.filter((f) => f.type === "Image").sort((a, b) => b.size - a.size)[0];
  const rows = [
    ["First view", kb(first), limits.first, "KB"], ["Whole page after scrolling", kb(total()), limits.all, "KB"], ["Scripts", kb(sum("Script")), limits.script, "KB"],
    ["Largest picture", kb(picture?.size ?? 0), limits.picture, "KB " + (picture?.url.split("/").pop().split("?")[0] ?? "")],
    ["Main thing shown", Math.round(start.lcp), limits.lcp, "ms " + start.what.trim()], ["Things that jump", Math.round(shift * 1000) / 1000, limits.shift, ""],
    ["Page frozen while loading", Math.round(start.block), limits.block, "ms"], ["Slowest frames while scrolling", Math.round(scroll.slow), limits.frame, `ms (usual ${Math.round(scroll.median)}ms, ${scroll.count} frames)`],
  ];
  console.log(`\nSpeed of ${url}\n390px phone, computer slowed ${slow} times, no saved files\n`);
  for (const [name, value, limit, unit] of rows) console.log(`${value <= limit ? "ok  " : "LOOK"}  ${name.padEnd(32)}${String(value).padStart(8)}  limit ${limit} ${unit}`);
  const twice = all.map((f) => { const u = new URL(f.url); u.searchParams.delete("v"); return u.href; }).filter((u, i, list) => list.indexOf(u) !== i && !/\.(mp4|webm)(\?|$)|favicon/.test(u));
  if (twice.length) console.log("LOOK  Loaded twice                    " + [...new Set(twice)].map((u) => u.split("/").pop().slice(0, 60)).join(", "));
  if (busy) console.log(`\nThis computer is busy: an empty page already drops frames (${Math.round(idle)}ms). Trust the sizes. Measure the times again when it is quiet.`);
  console.log("\nHeaviest files");
  for (const f of all.sort((a, b) => b.size - a.size).slice(0, 6)) console.log(`${String(kb(f.size)).padStart(8)} KB  ${f.url.slice(0, 90)}`);
  console.log("\nNOT CHECKED  Real phones, real mobile networks, heat and battery, and pages nobody asked about.");
  if (strict && (twice.length || rows.some(([, value, limit, unit]) => value > limit && !(busy && unit.startsWith("ms"))))) process.exitCode = 1;
} finally { await browser.close(); }
