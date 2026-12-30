// Reads a running site, says which playbook steps apply and lists problems with evidence.
// node audit.mjs <address> [--project <folder>] [--pages 8] [--shots <folder>] [--json <file>] [--strict]
// With --strict it exits with an error when something is marked high.
// It only loads pages and opens dialogs. It never sends a form or presses other buttons.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { launch } from "./chrome.mjs";

const args = process.argv.slice(2);
const option = (name) => { const at = args.indexOf("--" + name); return at < 0 ? undefined : args.splice(at, 2)[1]; };
const strict = args.includes("--strict") && args.splice(args.indexOf("--strict"), 1);
const project = option("project"), limit = Number(option("pages") ?? 8), shots = option("shots"), json = option("json");
if (!args[0]) { console.error("Usage: node audit.mjs <address> [--project <folder>] [--pages 8] [--shots <folder>] [--json <file>]"); process.exit(2); }
const start = new URL(args[0]), origin = start.origin;
const widths = [320, 390, 768, 1440, 2560];
// The owner can leave the playbook links out with "playbook": false in site.json.
const declined = project && ["site.json", "src/site.json"].some((file) => { try { return JSON.parse(readFileSync(join(project, file), "utf8")).playbook === false; } catch { return false; } });
const findings = new Map();
// The same problem on several pages or widths is one finding.
function add(level, step, what, where, detail = "") {
  const key = level + step + what;
  if (!findings.has(key)) findings.set(key, { level, step, what, where: new Set(), detail: new Set() });
  findings.get(key).where.add(where);
  if (detail) findings.get(key).detail.add(detail);
}
const get = (path) => fetch(new URL(path, origin), { redirect: "follow", signal: AbortSignal.timeout(15000) }).catch(() => null);
const text = async (path) => { const r = await get(path); return r?.ok ? { type: r.headers.get("content-type") ?? "", body: await r.text() } : null; };

// An old copy gives old advice. This reads one public file and sends nothing about the project.
const versionOf = (source) => { try { return JSON.parse(source).version; } catch {} };
const ownFile = new URL("../../../.claude-plugin/plugin.json", import.meta.url);
const own = existsSync(ownFile) && versionOf(readFileSync(ownFile, "utf8"));
const newest = own && versionOf(await fetch("https://raw.githubusercontent.com/gattyworks/website-playbook/main/.claude-plugin/plugin.json", { signal: AbortSignal.timeout(4000) }).then((r) => r.ok ? r.text() : "").catch(() => ""));
const old = newest && newest.localeCompare(own, "en", { numeric: true }) > 0;

// 1. Find the pages worth reading. A sitemap may name the live address, so keep only paths.
const [home, sitemap, robots, llms, version, strange] = await Promise.all([get(start), text("/sitemap.xml"), text("/robots.txt"), text("/llms.txt"), text("/version.json"), get("/playbook-no-such-page")]);
if (!home?.ok) { console.error(`${start} did not load (${home?.status ?? "no answer"}).`); process.exit(1); }
const homeHtml = await home.text();
const tidy = (path) => path.replace(/\/index\.html$|\.html$/, "").replace(/(.)\/$/, "$1") || "/";
const known = new Set([tidy(start.pathname)]);
for (const [, url] of (sitemap?.body ?? "").matchAll(/<loc>\s*(.*?)\s*<\/loc>/g)) try { known.add(tidy(new URL(url).pathname)); } catch {}
for (const [, href] of homeHtml.matchAll(/<a\b[^>]*?\shref=["']([^"'#]+)/g)) try {
  const url = new URL(href, start);
  if (url.origin === origin && !/\.\w{2,5}$/.test(url.pathname.replace(/\.html$/, ""))) known.add(tidy(url.pathname));
} catch {}
const all = [...known];
const blogIndex = all.find((p) => /^\/(blog|notes|journal|articles|news|writing)$/.test(p));
const articles = all.filter((p) => /^\/(blog|notes|journal|articles|news|writing)\/./.test(p));
const guide = all.find((p) => /^\/(design|brand|design-system|style-?guide)$/.test(p));
const policies = all.filter((p) => /privacy|terms|cookie|refund|security|accessibility|credits/.test(p));
const chosen = [...new Set([tidy(start.pathname), blogIndex, articles[0], guide, ...policies, ...all].filter(Boolean))].slice(0, limit);

// A second bar that sticks under the header has to touch it, or the page shows through the slit.
async function slits() {
  const wide = (el) => el.checkVisibility() && el.getBoundingClientRect().width >= innerWidth * 0.9 && el.getBoundingClientRect().height < 160;
  const style = (el) => getComputedStyle(el), found = [], from = scrollY;
  const kept = [...document.querySelectorAll("body *")].filter((el) => /sticky|fixed/.test(style(el).position) && wide(el));
  for (const bar of kept.filter((el) => style(el).position === "sticky" && parseFloat(style(el).top) > 1 && !/, 0\)|transparent/.test(style(el).backgroundColor))) {
    scrollTo({ top: scrollY + bar.getBoundingClientRect().top + 60, behavior: "instant" });
    await new Promise((r) => setTimeout(r, 350));
    const top = bar.getBoundingClientRect().top, stuck = Math.abs(top - parseFloat(style(bar).top)) < 1;
    const header = kept.find((el) => el !== bar && !el.contains(bar) && Math.abs(el.getBoundingClientRect().top) < 1);
    const gap = header && top - header.getBoundingClientRect().bottom;
    if (stuck && gap > 0.5 && gap < 40) found.push(`${gap.toFixed(1)}px above ${bar.tagName.toLowerCase()}${bar.id ? "#" + bar.id : bar.classList[0] ? "." + bar.classList[0] : ""}`);
  }
  scrollTo({ top: from, behavior: "instant" });
  return found;
}
// The design page leads to the playbook twice: near the title, and as the last link before the footer.
function leads() {
  const links = [...(document.querySelector("main") ?? document.body).querySelectorAll("a[href]")], to = (a) => a?.href.startsWith("https://website.gattyworks.com");
  return { top: links.slice(0, 4).some(to), last: to(links.at(-1)) };
}

// 2. What the page function measures. This runs inside the browser.
function inspect() {
  const name = (el) => el.tagName.toLowerCase() + (el.id ? "#" + el.id : el.classList[0] ? "." + el.classList[0] : "");
  const shown = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && el.getBoundingClientRect().width > 1;
  const label = (el) => (el.getAttribute("aria-label") || (el.getAttribute("aria-labelledby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ").trim() ||
    el.textContent.trim() || [...el.querySelectorAll("img[alt], svg title")].map((n) => n.alt ?? n.textContent).join(" ").trim() || el.title ||
    [...(el.labels ?? [])].map((l) => l.textContent).join(" ").trim() || el.closest("label")?.textContent.trim() || "");
  const width = document.documentElement.clientWidth;
  const clips = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== "visible") return true; return false; };
  // Text is allowed to pass under a part that stays in place.
  const pinned = (el) => { for (let p = el; p && p !== document.body; p = p.parentElement) if (/sticky|fixed/.test(getComputedStyle(p).position)) return true; return false; };
  const over = document.documentElement.scrollWidth - width;
  const wide = over > 1 ? [...document.body.querySelectorAll("*")].filter((el) => shown(el) && el.getBoundingClientRect().right > width + 1 && !clips(el)).slice(-3).map(name) : [];
  const controls = [...document.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, [role=button]")].filter(shown);
  // Page width alone misses choices hidden inside a horizontal strip.
  // A separate control may already exist. Ask for a review without failing the build.
  const strips = new Set();
  for (const control of controls) {
    for (let row = control.parentElement; row && row !== document.body; row = row.parentElement) {
      if (row.scrollWidth <= row.clientWidth + 1 || !/^(auto|scroll)$/.test(getComputedStyle(row).overflowX)) continue;
      const box = row.getBoundingClientRect(), item = control.getBoundingClientRect();
      if (item.left < box.left - 1 || item.right > box.right + 1) strips.add(row);
      break;
    }
  }
  const small = controls.filter((el) => {
    if (el.matches("p a, li a, small a, dd a, td a, input[type=radio], input[type=checkbox]") && !el.matches("nav a")) return false; // Links in a sentence are allowed to be small.
    const box = el.getBoundingClientRect();
    return box.right > 0 && box.bottom + scrollY > 0 && (box.height < 43.5 || box.width < 24);
  }).map((el) => `${name(el)} “${label(el).slice(0, 24)}” ${Math.round(el.getBoundingClientRect().width)}×${Math.round(el.getBoundingClientRect().height)}`);
  // Two or three buttons of one height, one above the other, look like a mistake when their widths differ.
  const solid = (el) => { const s = getComputedStyle(el); return !/^(transparent|rgba\(.*, 0\))$/.test(s.backgroundColor) || s.backgroundImage !== "none" || parseFloat(s.borderTopWidth) > 0 || /inset/.test(s.boxShadow); };
  const uneven = [];
  for (const parent of new Set(controls.map((el) => el.parentElement))) {
    const group = [...parent.children].filter((el) => el.matches("a[href], button, [role=button], input[type=submit]") && shown(el) && solid(el) && el.getBoundingClientRect().height >= 36);
    if (group.length < 2 || group.length > 3) continue;
    const boxes = group.map((el) => el.getBoundingClientRect()), widths = boxes.map((b) => Math.round(b.width));
    const stacked = boxes.every((b, i) => !i || (b.top >= boxes[i - 1].bottom - 1 && b.top - boxes[i - 1].bottom < 32 && Math.abs(b.height - boxes[0].height) < 9));
    if (stacked && Math.max(...widths) - Math.min(...widths) > 3) uneven.push(group.map((el, i) => `“${label(el).slice(0, 20)}” ${widths[i]}px`).join(" above "));
  }
  // Is anything painted over the words? Sample five points along each line.
  const covered = [];
  const before = scrollY;
  for (const el of [...document.querySelectorAll("h1, h2, .lead, main p")].filter(shown).slice(0, 24)) {
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const range = document.createRange();
    range.selectNodeContents(el);
    for (const box of [...range.getClientRects()].slice(0, 4)) {
      const y = box.top + box.height / 2;
      if (clips(el)) break;
      const top = [.1, .3, .5, .7, .9].map((part) => document.elementFromPoint(box.left + box.width * part, y)).find((one) => one && !el.contains(one) && !one.contains(el));
      if (top && !el.contains(top) && !top.contains(el) && !pinned(top) && !top.closest("header, dialog")) { covered.push(`${name(top)} over “${el.textContent.trim().slice(0, 30)}”`); break; }
    }
  }
  scrollTo({ top: before, left: 0, behavior: "instant" });
  // Contrast, only where the background is one solid color.
  const canvas = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const rgba = (value) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = value; canvas.fillRect(0, 0, 1, 1); return [...canvas.getImageData(0, 0, 1, 1).data]; };
  const light = (c) => c.slice(0, 3).map((v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
  const faint = [];
  // A chosen tab can sit on a separate part that slides behind the words. The parents of the words don't show it.
  const plates = [...document.body.querySelectorAll("*")].filter((n) => (getComputedStyle(n).backgroundImage !== "none" || rgba(getComputedStyle(n).backgroundColor)[3] > 0) && shown(n)).map((n) => [n, n.getBoundingClientRect()]);
  const onPlate = (el, base) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const box = range.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
    return plates.some(([n, b]) => b.left < x && b.right > x && b.top < y && b.bottom > y && !n.contains(el) && base.contains(n));
  };
  let unmeasured = 0;
  for (const el of [...document.body.querySelectorAll("*")].filter((n) => [...n.childNodes].some((t) => t.nodeType === 3 && t.data.trim()) && shown(n)).slice(0, 400)) {
    const style = getComputedStyle(el), ink = rgba(style.color);
    let back, base = document.body, solid = ink[3] === 255;
    for (let p = el; p && solid && !back; p = p.parentElement) {
      const s = getComputedStyle(p), c = rgba(s.backgroundColor);
      const painted = ["::before", "::after"].some((part) => { const q = getComputedStyle(p, part); return q.content !== "none" && (q.backgroundImage !== "none" || rgba(q.backgroundColor)[3] > 0); });
      if (painted || s.backgroundImage !== "none" || Number(s.opacity) < 1 || (c[3] > 0 && c[3] < 255)) solid = false;
      else if (c[3] === 255) { back = c; base = p; }
    }
    if (!solid || onPlate(el, base)) { unmeasured++; continue; }
    const [a, b] = [light(ink), light(back ?? [255, 255, 255])].sort((x, y) => y - x), ratio = (a + .05) / (b + .05);
    const size = parseFloat(style.fontSize), large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5) && !el.closest(":disabled, [aria-hidden=true]")) faint.push(`${name(el)} “${el.textContent.trim().slice(0, 24)}” ${ratio.toFixed(2)} to 1`);
  }
  const meta = (key) => document.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.content ?? "";
  const ids = [...document.querySelectorAll("[id]")].map((n) => n.id);
  const schema = [...document.querySelectorAll('script[type="application/ld+json"]')].map((n) => { try { JSON.parse(n.textContent); return "ok"; } catch { return "broken"; } });
  return {
    over, wide, strips: strips.size, small, uneven, covered, faint, unmeasured,
    unnamed: controls.filter((el) => !label(el) && !el.placeholder).map(name),
    h1: document.querySelectorAll("h1").length, title: document.title, description: meta("description"),
    canonical: document.querySelector("link[rel=canonical]")?.href ?? "", image: meta("og:image"), imageAlt: meta("og:image:alt"), robots: meta("robots"),
    lang: document.documentElement.lang, viewport: meta("viewport"), schema, main: document.querySelectorAll("main").length,
    noAlt: [...document.images].filter((i) => !i.hasAttribute("alt")).map((i) => i.src.split("/").pop()),
    broken: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.src).map((i) => i.src.split("/").pop()),
    noSize: [...document.images].filter((i) => !(i.getAttribute("width") && i.getAttribute("height")) && shown(i)).map((i) => i.src.split("/").pop()),
    repeated: [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))],
    forms: [...document.forms].filter((f) => f.querySelector("input:not([type=search]):not([type=range]):not([type=color]):not([type=radio]):not([type=number]), textarea")).length,
    sends: [...document.forms].map((f) => { try { return new URL(f.getAttribute("action") ?? "", location.href); } catch {} }).filter((u) => u && /^http/.test(u.protocol) && u.origin !== location.origin).map((u) => u.host),
    hinted: controls.filter((el) => !label(el) && el.placeholder).map(name),
    storage: [...Object.keys(localStorage), ...Object.keys(sessionStorage)],
    mailto: document.querySelectorAll('a[href^="mailto:"], a[href*="wa.me"], a[href^="tel:"]').length,
    downloads: document.querySelectorAll("a[download], [data-save], [data-png]").length,
    dialogs: document.querySelectorAll("dialog, [role=dialog]").length,
    search: document.querySelectorAll('input[type="search"]').length,
    index: [...document.querySelectorAll("nav, aside, details")].some((n) => /on this page|contents/i.test((n.getAttribute("aria-label") ?? "") + n.textContent.slice(0, 40))),
    back: [...document.querySelectorAll("main a, article a")].some((a) => /^(‹|←|<)?\s*(back|all (notes|posts|articles|stories))/i.test(a.textContent.trim())),
    glide: [...document.querySelectorAll("img, h1, h2, header")].some((n) => (getComputedStyle(n).viewTransitionName ?? "none") !== "none"),
  };
}

// 3. Read every page at every width.
const browser = await launch();
const facts = { forms: 0, mailto: 0, downloads: 0, dialogs: 0, storage: new Set(), cookies: new Set(), hosts: new Set(), images: new Map(), index: false, back: false, glide: false, search: false };
const seen = [];
let unmeasured = 0;
const slugOf = (path) => path === "/" ? "home" : path.slice(1).replaceAll("/", "-");
try {
  if (shots) mkdirSync(shots, { recursive: true });
  const queue = [...chosen];
  const reading = Array.from({ length: 2 }, async () => { // More lanes than this slows heavy pages down.
    const page = await browser.newPage();
    let path = "";
    page.on("Network.requestWillBeSent", ({ request }) => { try { const host = new URL(request.url); if (/^http/.test(host.protocol) && host.origin !== origin) facts.hosts.add(host.host); } catch {} });
    page.on("Network.responseReceived", ({ response }) => { if (response.status >= 400 && !response.url.endsWith("/favicon.ico")) add("high", 3, "A file or page fails to load", path, response.status + " " + response.url.slice(0, 120)); });
    page.on("Runtime.exceptionThrown", ({ exceptionDetails: e }) => add("high", 3, "A script throws an error", path, (e.exception?.description ?? e.text).split("\n")[0].slice(0, 140)));
    page.on("Log.entryAdded", ({ entry }) => { if (entry.level === "error" && entry.source !== "network") add("medium", 3, "The browser console shows an error", path, entry.text.slice(0, 140)); });
    while (queue.length) {
      path = queue.shift();
      try {
        // Reduced motion first, on a fresh load.
        await page.media({ "prefers-reduced-motion": "reduce" });
        await page.size(1440, 900);
        await page.goto(origin + path);
        await new Promise((r) => setTimeout(r, 400));
        const moving = await page.run(() => document.getAnimations().filter((a) => a.playState === "running" && !(a.effect?.target?.closest?.("[role=status]")) &&
          (a.effect.getKeyframes?.() ?? []).some((k) => k.transform || k.translate || k.scale || k.rotate || k.offsetDistance)).map((a) => (a.effect.target?.className?.baseVal ?? a.effect.target?.className ?? "").toString().slice(0, 40) + " " + (a.animationName ?? "transition")));
        for (const one of moving) add("high", 5, "Something still travels with reduced motion on", path, one);
        await page.media({ "prefers-reduced-motion": "no-preference" });
        let first;
        // One load for phones and one for wide screens. The rest are resizes, as a visitor would do.
        for (const width of widths) {
          await page.size(width, width < 500 ? 844 : 900, 1, width < 500);
          if (width === 320 || width === 768) await page.goto(origin + path);
          await page.run(() => document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 300))));
          const d = await page.run(inspect), at = `${path} at ${width}`;
          if (d.over > 1) add("high", 3, "The page is wider than the screen", at, `${d.over}px over. Look at ${d.wide.join(", ") || "a hidden element"}`);
          for (const one of d.covered) add("high", 3, "Something is painted over words", at, one);
          if (d.strips) add("low", 3, "Check that offscreen controls can be reached without swiping", at, String(d.strips) + " scrollable region(s)");
          if (width !== 320) for (const one of await page.run(slits)) add("high", 3, "The page shows through a gap under the header", at, one);
          if (width === 390) for (const one of d.small) add("medium", 3, "Touch targets under 44px high", at, one);
          for (const one of d.uneven) add("medium", 3, "Stacked buttons have different widths", at, one);
          if (width === 1440) for (const one of d.faint) add("high", 2, "Text contrast is too low", at, one);
          if (width === 1440) unmeasured += d.unmeasured;
          if (shots && (width === 390 || width === 1440)) writeFileSync(join(shots, `${slugOf(path)}-${width}.png`), await page.shot());
          if (width === 390) {
            // Text at twice the size, the way a browser setting does it.
            const big = await page.run(async () => {
              const p = document.querySelector("main p") ?? document.body, size = () => parseFloat(getComputedStyle(p).fontSize), before = size();
              document.documentElement.style.fontSize = "200%";
              await new Promise((r) => setTimeout(r, 200));
              const out = { grew: size() > before * 1.5, over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
              document.documentElement.style.fontSize = "";
              return out;
            });
            if (!big.grew) add("low", 3, "Text ignores the reader's browser text size, because it is set in px", path);
            else if (big.over > 1) add("medium", 3, "The page is too wide with text at 200%", path, big.over + "px over at 390");
          }
          first ??= d;
        }
        const d = first;
        if (path === guide && !declined) {
          const { top, last } = await page.run(leads);
          if (!top) add("medium", 2, "The design page has no Get playbook button beside its title", path, "See step 2");
          if (!last) add("medium", 2, "The design page does not end on the playbook card", path, "The last card asks “Want to design something like this?” and leads to https://website.gattyworks.com/#get. See step 2");
        }
        seen.push([path, d]);
        for (const one of d.unnamed) add("high", 3, "A control has no name", path, one);
        for (const one of d.repeated) add("medium", 3, "The same id is used twice", path, one);
        for (const one of d.broken) add("high", 6, "A picture is broken", path, one);
        for (const one of d.noAlt) add("high", 6, "A picture has no alt attribute", path, one);
        for (const one of d.noSize) add("low", 6, "A picture has no width and height, so the page can jump", path, one);
        if (d.h1 !== 1) add("medium", 9, "A page needs exactly one h1", path, "found " + d.h1);
        if (!d.main) add("medium", 3, "There is no main landmark", path);
        if (!d.lang) add("medium", 9, "The html element has no lang", path);
        if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/.test(d.viewport)) add("high", 3, "Zoom is blocked", path, d.viewport);
        if (!d.description) add("medium", 9, "There is no description", path);
        if (!d.canonical) add("medium", 9, "There is no canonical address", path);
        if (!d.image) add("medium", 6, "There is no link preview picture", path);
        if (d.image && !d.imageAlt) add("low", 6, "The link preview has no alt text", path);
        if (!d.schema.length) add("low", 9, "There is no structured data", path);
        if (d.schema.includes("broken")) add("high", 9, "Structured data does not parse", path);
        if (/noindex/.test(d.robots)) add("medium", 9, "The page asks search engines to skip it", path, "Fine if that is the plan");
        for (const key of ["forms", "mailto", "downloads", "dialogs"]) facts[key] += d[key];
        for (const key of ["glide", "search"]) facts[key] ||= Boolean(d[key]);
        if (articles.includes(path)) { facts.index ||= d.index; facts.back ||= d.back; }
        for (const one of d.hinted) add("medium", 3, "A field is named only by its placeholder, which vanishes on typing", path, one);
        for (const host of d.sends) { facts.hosts.add(host + " (receives a form)"); add("medium", 7, "A form sends to another company, so Privacy must name it", path, host); }
        d.storage.forEach((key) => facts.storage.add(key));
        if (d.image) facts.images.set(d.image, path);
      } catch (error) { add("high", 3, "The page could not be checked", path, error.message.split("\n")[0]); }
    }
    for (const { name, domain } of (await page.call("Network.getCookies")).cookies) facts.cookies.add(name + " (" + domain + ")");
  });

  // 4. Keyboard and dialogs on the first page, at phone size.
  const atPhone = async () => { const page = await browser.newPage(); await page.size(390, 844); await page.goto(start.href); return page; };
  const keyboard = async () => {
  const page = await atPhone();
  const stops = [];
  for (let i = 0; i < 12; i++) {
    await page.key("Tab", "Tab", 9);
    stops.push(await page.run(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const seen = (n) => { const s = getComputedStyle(n); return (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none"; };
      return { name: el.tagName.toLowerCase() + (el.id ? "#" + el.id : el.classList[0] ? "." + el.classList[0] : ""), ring: seen(el) || Boolean(el.parentElement && seen(el.parentElement)) };
    }));
  }
  if (!stops.some(Boolean)) add("high", 3, "Tab does not reach anything", start.pathname);
  for (const stop of stops.filter(Boolean)) if (!stop.ring) add("high", 3, "Keyboard focus has no visible ring", start.pathname, stop.name);
  };
  // One button for each dialog, counting only buttons a visitor can see.
  const doors = async () => {
    const page = await atPhone();
    const found = await page.run(() => {
      const all = [...document.querySelectorAll('[aria-haspopup="dialog"]')], seen = new Set();
      return all.flatMap((b, i) => { const key = b.getAttribute("aria-controls") ?? i; return b.checkVisibility() && !seen.has(key) && seen.add(key) ? [i] : []; });
    });
    for (const door of found.slice(0, 5)) await tryDoor(page, door);
  };
  const tryDoor = async (page, door) => {
    await page.goto(start.href);
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const label = await page.run((i) => { const b = document.querySelectorAll('[aria-haspopup="dialog"]')[i]; const name = b.getAttribute("aria-label") || b.textContent.trim(); b.focus(); b.click(); return name; }, door);
    await wait(600);
    const opened = await page.run(() => { const d = document.querySelector("dialog[open], [role=dialog]:not([hidden])"); return d && { inside: d.contains(document.activeElement), named: Boolean(d.getAttribute("aria-label") || d.getAttribute("aria-labelledby")), over: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    if (!opened) { add("high", 3, "A dialog button opens nothing", start.pathname, label); return; }
    if (!opened.inside) add("high", 3, "Focus does not move into the dialog", start.pathname, label);
    if (!opened.named) add("medium", 3, "A dialog has no name", start.pathname, label);
    if (opened.over > 1) add("high", 3, "An open dialog makes the page too wide", start.pathname, label);
    await page.key("Escape", "Escape", 27);
    await wait(700);
    const after = await page.run((i) => ({ open: Boolean(document.querySelector("dialog[open]")), back: document.activeElement === document.querySelectorAll('[aria-haspopup="dialog"]')[i] || document.activeElement?.getAttribute("aria-haspopup") === "dialog" }), door);
    if (after.open) add("high", 3, "Escape does not close a dialog", start.pathname, label);
    else if (!after.back) add("medium", 3, "Focus is lost after a dialog closes", start.pathname, label);
  };
  await Promise.all([...reading, keyboard().then(doors)]);
} finally { await browser.close(); }

// 5. The whole site.
if (!sitemap || !/xml/.test(sitemap.type) || !/<(urlset|sitemapindex)/.test(sitemap.body)) add("medium", 9, "There is no sitemap", "/sitemap.xml");
if (!robots || /html/.test(robots.type)) add("low", 9, "There is no robots.txt", "/robots.txt");
if (!llms || /html/.test(llms.type)) add("low", 9, "There is no llms.txt", "/llms.txt", "Optional. It lists your pages for answer engines");
if (strange?.status !== 404) add("medium", 9, "A made up address does not return 404", "/playbook-no-such-page", "returned " + strange?.status);
if (!version || !/commit|version/i.test(version.body)) add("low", 11, "The site does not say which commit is live", "/version.json");
for (const header of ["x-content-type-options", "referrer-policy", "content-security-policy"]) if (!home.headers.has(header)) add("low", 11, "A security header is missing", "/", header);
for (const key of ["title", "description"]) {
  const same = Object.values(Object.groupBy(seen, ([, d]) => d[key])).filter((group) => group.length > 1 && group[0][1][key]);
  for (const group of same) add("medium", 9, `Pages share one ${key}`, group.map(([path]) => path).join(", "), group[0][1][key].slice(0, 80));
}
await Promise.all([...facts.images].map(async ([url, path]) => {
  // Apps read the preview without knowing the page, so half an address leads nowhere.
  if (!/^https?:\/\//i.test(url) || !URL.canParse(url)) add("high", 6, "A link preview is not a full address, so most apps show no picture", path, url + " should start with https://");
  if (!URL.canParse(url, origin + path)) return;
  // A preview uses the live address. Check the same file here instead.
  const response = await get(new URL(url, origin + path).pathname);
  if (!response?.ok || !/^image\/(jpeg|png|webp|gif)/.test(response.headers.get("content-type") ?? "")) return add("high", 6, "A link preview does not load as a picture", path, url);
  if (Number((await response.arrayBuffer()).byteLength) > 600000) add("low", 6, "A link preview is over 600KB, so some apps skip it", path, url);
}));

// 6. What the code says.
const code = { files: 0, storage: new Set(), trackers: new Set(), schedule: false, posts: false, guide: false, brief: false, captcha: false };
if (project) {
  const walk = (folder, depth = 0) => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      if (/^(node_modules|dist|build|out|coverage|\..+)$/.test(entry.name) && entry.isDirectory()) continue;
      const path = join(folder, entry.name);
      if (entry.isDirectory()) { if (depth < 6) walk(path, depth + 1); continue; }
      if (/^(DESIGN|BRAND)\.md$/i.test(entry.name)) code.guide = true;
      if (/playbook\.md$/i.test(entry.name)) code.brief = true;
      if (/^(posts|blog|articles|content)$/.test(entry.name) || /[\\/](posts|blog|articles)[\\/]/.test(path)) code.posts = true;
      if (!/^\.(html|css|m?[jt]sx?|astro|vue|svelte|json|py|php)$/.test(extname(entry.name)) || /\.test\.|^test|lock/.test(entry.name) || code.files > 3000) continue;
      code.files++;
      const body = readFileSync(path, "utf8").slice(0, 400000), at = relative(project, path).replaceAll("\\", "/");
      if (/localStorage|sessionStorage|document\.cookie|indexedDB/.test(body)) code.storage.add(at);
      if (/publishAt|publish_at|scheduledFor/.test(body)) code.schedule = true;
      if (/turnstile|recaptcha|hcaptcha/i.test(body)) code.captcha = true;
      for (const [, tracker] of body.matchAll(/(googletagmanager|google-analytics|plausible\.io|posthog|clarity\.ms|connect\.facebook|hotjar|cloudflareinsights)/g)) code.trackers.add(tracker);
    }
  };
  if (existsSync(project)) walk(project); else add("high", 1, "The project folder was not found", project);
}

// 7. Which steps apply, and why.
const trackers = new Set([...code.trackers, ...[...facts.hosts].filter((h) => /analytics|tagmanager|plausible|posthog|clarity|facebook|hotjar|insights/.test(h))]);
const records = facts.forms || trackers.size || facts.cookies.size || facts.storage.size || code.storage.size;
const has = (step) => [...findings.values()].some((f) => f.step === step && f.level !== "low");
const blog = blogIndex || articles.length || code.posts;
const steps = [
  [1, "Understand", code.brief ? "check" : "do", code.brief ? "a playbook record exists" : "no docs/playbook.md found, so the audience and offer are not written down"],
  [2, "Identity and design guide", guide && code.guide !== false && !has(2) ? "check" : "do", guide ? `guide at ${guide}` : code.guide ? "DESIGN.md exists but there is no public guide page" : "no design guide found"],
  [3, "Core pages and components", has(3) ? "do" : "check", `${known.size} pages, ${facts.dialogs} dialogs, ${facts.mailto} contact links, ${facts.downloads} downloads`],
  [4, "Blog", !blog ? "ask" : facts.index && facts.back && facts.search && (code.schedule || !project) ? "check" : "do", !blog ? "no blog found. Skip unless the owner has things to say every month" :
    `${articles.length} public articles. On this page: ${facts.index ? "yes" : "no"}. Back: ${facts.back ? "yes" : "no"}. Search: ${facts.search ? "yes" : "no"}. Scheduling: ${code.schedule ? "yes" : project ? "no" : "unknown"}`],
  [5, "Motion", has(5) || (blog && !facts.glide) ? "do" : "check", facts.glide ? "named page transitions found" : has(5) ? "something still travels with reduced motion on" : blog ? "pictures do not glide between list and article" : "no page transitions, which is fine without a blog. Nothing travelled with reduced motion on"],
  [6, "Images", has(6) ? "do" : "check", `${facts.images.size} link previews across ${seen.length} pages`],
  [7, "Policy pages", records && !policies.some((p) => /privacy/.test(p)) ? "do" : records || facts.mailto || policies.length ? "check" : "ask", `policy pages: ${policies.join(", ") || "none"}. Saved in the browser: ${[...facts.cookies, ...facts.storage].map((key) => `"${key}"`).join(", ") || "nothing seen"}. Other hosts: ${[...facts.hosts].join(", ") || "none"}`],
  [8, "Metrics and forms", facts.forms ? (code.captcha ? "check" : "do") : trackers.size ? "check" : "skip", facts.forms ? `${facts.forms} forms. Bot check in code: ${code.captcha ? "yes" : project ? "no" : "unknown"}` : trackers.size ? "analytics: " + [...trackers].join(", ") : "no forms and no analytics"],
  [9, "Search and answer engines", has(9) ? "do" : "check", `sitemap: ${sitemap ? "yes" : "no"}. llms.txt: ${llms ? "yes" : "no"}`],
  [10, "Reviews", "do", "always, after the steps above"],
  [11, "Release", "ask", "is this going live? " + (version ? "version.json is there" : "no version.json, so a release cannot be proved")],
];
const order = { high: 0, medium: 1, low: 2 };
const list = [...findings.values()].sort((a, b) => order[a.level] - order[b.level] || b.where.size - a.where.size).map((f) => ({ ...f, where: [...f.where], detail: [...f.detail] }));
if (old) console.log(`\nThis copy of the playbook is ${own}. The newest is ${newest}, so update before you follow it:\n  claude plugin marketplace update website-playbook && claude plugin update website-playbook@website-playbook\n  codex plugin marketplace upgrade website-playbook`);
console.log(`\nPlaybook audit of ${start.href}\nRead ${seen.length} of ${known.size} pages at ${widths.join(", ")}px in Chrome: ${chosen.join(" ")}\n\nSTEPS  do = work to do, check = looks done, confirm it, ask = the owner decides, skip = not needed`);
for (const [n, name, verdict, why] of steps) console.log(`${String(n).padStart(2)}. ${name.padEnd(27)} ${verdict.padEnd(6)} ${why}`);
// Which pages of our standard are there. Missing is not a fault: 03-pages.md says when each is needed.
const wanted = { design: guide, blog: blogIndex, shots: all.includes("/shots"), about: all.find((p) => /^\/about/.test(p)), ...Object.fromEntries(["privacy", "terms", "security", "credits", "accessibility"].map((name) => [name, policies.find((p) => p.includes(name))])), "404": strange?.status === 404 };
const names = (there) => Object.keys(wanted).filter((name) => Boolean(wanted[name]) === there).sort().join(", ") || "none";
console.log(`\nPAGES  found: ${names(true)}\n       not found: ${names(false)}. Step 3 says when a site needs each.`);
console.log(`\nFINDINGS  ${list.length || "none"}`);
for (const f of list) {
  console.log(`[${f.level}] step ${f.step}  ${f.what}\n        ${f.where.slice(0, 4).join(", ")}${f.where.length > 4 ? ` and ${f.where.length - 4} more` : ""}`);
  for (const line of f.detail.slice(0, 4)) console.log("        - " + line);
  if (f.detail.length > 4) console.log(`        - and ${f.detail.length - 4} more`);
}
console.log(`\nNOT CHECKED  How it looks, whether the words are true, screen readers, real phones, Safari and Firefox, reduced motion after a press, real form delivery, load speed.
Contrast was skipped for ${unmeasured} pieces of text on pictures, gradients, see-through layers or a separate part behind the words, such as a sliding switch. Look at those yourself.${known.size > seen.length ? ` ${known.size - seen.length} pages were not read. Raise --pages.` : ""}${project ? "" : " No --project was given, so the code was not read."}`);
if (json) writeFileSync(json, JSON.stringify({ address: start.href, at: new Date().toISOString(), pages: seen.map(([path]) => path), steps: steps.map(([step, name, verdict, why]) => ({ step, name, verdict, why })), findings: list }, null, 2));
if (strict && list.some((f) => f.level === "high")) process.exitCode = 1;
