// Uses a blog the way a reader would. node blog.mjs <blog list address> [article path]
// Works on any site with a search field, [data-view] layout buttons and an "On this page" list.
import { launch } from "./chrome.mjs";
const list = process.argv[2], results = [];
if (!list) { console.error("Usage: node blog.mjs <blog list address> [article path]"); process.exit(2); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const say = (result, what, seen = "") => { const line = `${result.padEnd(8)} ${what}${seen ? "  (" + seen + ")" : ""}`; results.push(line); console.log(line); };
const browser = await launch();
// Runs in each new page, so it can see the page change that brought the reader there.
const watch = `addEventListener("pagereveal", (e) => { window.glide = "no"; e.viewTransition?.ready.then(() => {
  const names = [...document.querySelectorAll("main img, main :has(> img)")].map((i) => getComputedStyle(i).viewTransitionName).filter((n) => n && n !== "none");
  const moving = document.getAnimations().map((a) => a.effect?.pseudoElement ?? ""); window.glide = names.filter((n) => moving.includes("::view-transition-group(" + n + ")")).join(" ") || "page changed but the picture did not travel"; }, () => (window.glide = "skipped")); })`;
const opened = [];
async function open(address, width = 1440, motion = "no-preference") {
  const page = await browser.newPage();
  opened.push(page);
  await page.media({ "prefers-reduced-motion": motion });
  await page.size(width, width < 500 ? 844 : 900, 1, width < 500);
  await page.call("Page.addScriptToEvaluateOnNewDocument", { source: watch });
  await page.goto(address);
  await wait(400);
  return page;
}
const attempt = async (what, run) => { try { await run(); } catch (error) { say("FAIL", what, error.message.split("\n")[0]); }
  await Promise.all(opened.splice(0).map((page) => page.close().catch(() => {}))); }; // Open windows slow the next test.
let article;
await attempt("the list opens", async () => {
  const page = await open(list);
  article = process.argv[3] ? new URL(process.argv[3], list).href : await page.run(() => [...document.querySelectorAll("main a[href]")].find((a) => a.origin === location.origin && a.pathname.startsWith(location.pathname.replace(/\/$/, "") + "/"))?.href);
  if (!article) throw Error("no article link in main");
  // Each story needs its own picture on the list, and its own link preview in the page that apps read.
  const stories = await page.run(async () => {
    const base = location.pathname.replace(/\/$/, "") + "/", seen = new Map(), cards = document.querySelectorAll("main article a[href]");
    // Cards first, so a link to a topic or an older page is not taken for a story.
    for (const a of cards.length ? cards : document.querySelectorAll("main a[href]")) if (a.origin === location.origin && a.pathname.startsWith(base) && !seen.has(a.pathname)) seen.set(a.pathname, a);
    return Promise.all([...seen].map(async ([path, a]) => {
      const picture = (a.closest("article, li") ?? a).querySelector("img, svg, video, canvas");
      const there = await fetch(a.href).then((r) => r.text()).catch(() => ""), sent = new DOMParser().parseFromString(there, "text/html");
      return { path, art: picture ? picture.currentSrc || picture.src || picture.outerHTML : "", preview: sent.querySelector('meta[property="og:image"]')?.content ?? "" };
    }));
  });
  for (const [key, name] of [["art", "art"], ["preview", "a link preview"]]) {
    const without = stories.filter((s) => !s[key]), same = stories.filter((s) => s[key] && stories.some((o) => o !== s && o[key] === s[key]));
    if (without.length) say("MISSING", `${name} for each story`, without.slice(0, 4).map((s) => s.path).join(", "));
    else say(same.length ? "FAIL" : "pass", `each story has its own ${key === "art" ? "art" : "link preview"}`, same.length ? "shared by " + same.slice(0, 4).map((s) => s.path).join(", ") : stories.length + " stories");
  }
  const search = await page.run(() => {
    const field = document.querySelector('main input[type="search"]');
    if (!field) return null;
    const cards = () => [...document.querySelectorAll("main article")].filter((n) => n.checkVisibility()).length;
    const type = (text) => { field.value = text; field.dispatchEvent(new Event("input", { bubbles: true })); return cards(); };
    const all = cards(), none = type("zzqqzz"), words = document.querySelector('main [role="status"]')?.textContent ?? "";
    field.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    return { all, none, words, cleared: field.value === "" && cards() === all };
  });
  if (!search) say("MISSING", "search field");
  else say(search.none === 0 && search.words.includes("zzqqzz") && search.cleared ? "pass" : "FAIL", "search hides stories, repeats the query and clears with Escape", `${search.all} stories, then ${search.none}`);
  const layouts = await page.run(() => document.querySelectorAll("main [data-view]").length);
  if (!layouts) say("MISSING", "List and Blocks");
  else {
    const last = await page.run(async () => {
      const all = [...document.querySelectorAll("main [data-view]")];
      for (const i of [0, 1, 0]) { all[i].click(); await new Promise((r) => setTimeout(r, 60)); }
      await new Promise((r) => setTimeout(r, 2500));
      return { right: all[0].getAttribute("aria-pressed") === "true" && all[1].getAttribute("aria-pressed") === "false", left: document.getAnimations().filter((a) => /view-transition/.test(a.effect?.pseudoElement ?? "")).length };
    });
    say(last.right && !last.left ? "pass" : "FAIL", "three quick layout presses end on the last one");
  }
});
if (article) {
  await attempt("the picture glides", async () => {
    const go = (page) => page.run((href) => [...document.querySelectorAll("main a")].find((a) => a.href === href).click(), article);
    const page = await open(list);
    // Leave a search behind, to see whether going back keeps it.
    const word = await page.run((href) => {
      const field = document.querySelector('main input[type="search"]'), card = [...document.querySelectorAll("main a")].find((a) => a.href === href).closest("article");
      const word = card?.querySelector("h2, h3")?.textContent.trim().split(/\s+/).at(-1).replace(/\W/g, "");
      if (field && word) { field.value = word; field.dispatchEvent(new Event("input", { bubbles: true })); }
      return field ? word : null;
    }, article);
    await go(page);
    await wait(1800);
    const glide = await page.run(() => window.glide ?? "the page did not reload, so watch it yourself");
    if (glide === "no") say("MISSING", "the picture travels from list to article", "nothing moved between the two pages");
    else say(/^(the page|skipped|page changed.*)$/.test(glide) ? "look" : "pass", "the picture travels from list to article", glide === "skipped" ? "skipped here, which can happen on a busy computer. Run again, then watch it in a front tab" : glide);
    const back = await page.run(() => { const link = [...document.querySelectorAll("main a")].find((a) => /^\W*back\b/i.test(a.textContent.trim())); link?.click(); return Boolean(link); });
    if (!back) say("FAIL", "the article has a Back link");
    else if (word) {
      await wait(1500);
      const kept = await page.run(() => document.querySelector('main input[type="search"]')?.value ?? "");
      say(kept === word ? "pass" : "FAIL", "the Back link returns to the search the reader left", kept || "it was empty");
    }
    const still = await open(list, 1440, "reduce");
    await go(still);
    await wait(1200);
    say(await still.run(() => window.glide ?? "no") === "no" ? "pass" : "FAIL", "no glide with reduced motion");
  });
  for (const width of [390, 1440]) await attempt(`the article at ${width}px`, async () => {
    const page = await open(article, width);
    const seen = await page.run(async () => {
      const nav = [...document.querySelectorAll("main nav")].find((n) => /on this page/i.test(n.getAttribute("aria-label") ?? "") || /on this page/i.test(n.closest("details, aside")?.textContent ?? ""));
      const header = [...document.querySelectorAll("header")].find((h) => /fixed|sticky/.test(getComputedStyle(h).position)), wrong = [];
      document.documentElement.style.scrollBehavior = "auto"; // Measuring during a smooth scroll gives false failures.
      const links = [...(nav?.querySelectorAll('a[href^="#"]') ?? [])];
      for (const link of links) {
        const fold = link.closest("details");
        if (fold) fold.open = true;
        link.click();
        await new Promise((r) => setTimeout(r, 250));
        const target = document.getElementById(decodeURIComponent(link.hash.slice(1))), end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
        const top = target?.getBoundingClientRect().top, low = header?.getBoundingClientRect().bottom ?? 0;
        if (!target || top < low - 1 || (top > innerHeight * .5 && !end)) wrong.push(link.textContent.trim() + " at " + Math.round(top));
      }
      // Count real characters on the longest line of a long paragraph.
      const lines = [...document.querySelectorAll("main article p, main .prose p")].filter((p) => p.textContent.trim().length > 200).slice(0, 3).map((p) => {
        const range = document.createRange(), rows = {}, walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
        for (let node; (node = walk.nextNode());) for (let i = 0; i < node.length; i++) {
          range.setStart(node, i); range.setEnd(node, i + 1);
          const box = range.getBoundingClientRect();
          if (box.width) rows[Math.round(box.bottom / 8)] = (rows[Math.round(box.bottom / 8)] ?? 0) + 1;
        }
        return Math.max(...Object.values(rows));
      });
      return { links: links.length, wrong, longest: Math.max(0, ...lines) };
    });
    if (!seen.links) say("MISSING", `On this page at ${width}px`);
    else say(seen.wrong.length ? "FAIL" : "pass", `On this page links land below the header at ${width}px`, seen.wrong.join(", ") || `${seen.links} links`);
    if (width === 1440 && seen.longest) say(seen.longest > 76 ? "FAIL" : "pass", "lines are 76 characters or shorter", "longest " + seen.longest);
  });
}
await browser.close();
console.log("Not checked: how the glide looks, scheduled posts (npm test in the starter covers its own), Safari, real phones.");
const missing = results.some((line) => line.startsWith("MISSING"));
if (missing) console.log("This blog is not done. Build each missing part, or write the owner's reason for leaving it out in docs/playbook.md.");
process.exitCode = missing || results.some((line) => line.startsWith("FAIL")) ? 1 : 0;
