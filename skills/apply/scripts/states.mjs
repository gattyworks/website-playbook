// Does every state look like what it means? Puts each control into its states, takes pictures and compares them.
// node states.mjs <page address> [--out <folder>] [--width 390] [--open <css selector to press first>] [--strict]
// Look at states.png yourself. The tool sees that something changed. It can't see whether it feels like a yes.
// It never sends a form, and it presses only what --open names.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { launch } from "./chrome.mjs";
const args = process.argv.slice(2), take = (name, other) => { const i = args.indexOf(name); return i < 0 ? other : args.splice(i, 2)[1]; };
const out = take("--out", "."), width = Number(take("--width", 390)), open = take("--open", ""), strict = args.includes("--strict"), url = args.find((a) => /^https?:/.test(a));
if (!url || !(width > 0)) { console.error("Usage: node states.mjs <page address> [--out <folder>] [--width 390] [--open <selector>] [--strict]"); process.exit(2); }
const wait = (ms) => new Promise((done) => setTimeout(done, ms)), browser = await launch(), rows = [], found = [];

try {
  const page = await browser.newPage();
  await page.size(width, 800, 2, width < 500);
  // Less movement, so nothing is caught halfway through arriving. Colors and shapes stay.
  await page.media({ "prefers-reduced-motion": "reduce" });
  // Forms can't leave the page while we play with them.
  await page.call("Page.addScriptToEvaluateOnNewDocument", { source: 'addEventListener("submit", (e) => { e.preventDefault(); e.stopImmediatePropagation(); }, true);' });
  await page.goto(url);
  await wait(1200);
  if (open) { if (!await page.run((s) => { const el = document.querySelector(s); el?.click(); return Boolean(el); }, open)) throw Error("Nothing matches " + open); await wait(700); }
  // Scroll through once, so parts that arrive with the scroll are there.
  if (!open) await page.run(async () => {
    document.documentElement.style.scrollBehavior = "auto";
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * .7) { scrollTo(0, y); await new Promise((done) => setTimeout(done, 90)); }
    await new Promise((done) => setTimeout(done, 900));
  });
  await page.call("DOM.enable");
  await page.call("CSS.enable");
  // One of each kind is enough: same tag, same classes, same type.
  const list = await page.run(() => {
    document.documentElement.style.scrollBehavior = "auto";
    const seen = new Set(), pick = [];
    const root = [...document.querySelectorAll("dialog[open]")].at(-1) ?? document;
    for (const el of root.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=switch], [role=tab]")) {
      const box = el.getBoundingClientRect();
      if (box.width < 12 || box.height < 12 || box.bottom + scrollY < 1 || box.right < 1 || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      if (el.matches("a") && getComputedStyle(el).display === "inline" && el.closest("p, li, small, dd")) continue;
      if (/^skip\b/i.test(el.textContent.trim())) continue; // Shown only by the keyboard.
      const key = [el.tagName, el.type ?? "", el.getAttribute("role") ?? "", el.className, el.parentElement.className].join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      el.dataset.playbookState = pick.length;
      const words = (el.getAttribute("aria-label") || el.labels?.[0]?.textContent || el.textContent || el.placeholder || el.name || "").trim().replace(/\s+/g, " ").slice(0, 34);
      pick.push({ words, kind: el.matches("[type=checkbox], [type=radio], [role=switch]") ? "choice" : el.matches("input, textarea, select") ? "field" : el.matches("a") ? "link" : "button", quiet: el.matches('[aria-selected=true], [aria-current], a[href="/"]'), submit: el.matches("form button:not([type=button]), form [type=submit], input, select, textarea"), native: el.matches("[type=checkbox], [type=radio]") && getComputedStyle(el).appearance !== "none" && getComputedStyle(el).accentColor === "auto" });
      if (pick.length === 24) break;
    }
    return pick;
  });
  const { root } = await page.call("DOM.getDocument", { depth: 0 });
  for (const [n, item] of list.entries()) {
    const selector = `[data-playbook-state="${n}"]`, { nodeId } = await page.call("DOM.querySelector", { nodeId: root.nodeId, selector });
    if (!nodeId) continue;
    // A pop-up focuses something by itself, and a fixed bar settles after a scroll.
    await page.run((s) => { document.activeElement?.blur(); const el = document.querySelector(s); let pinned = false; for (let p = el; p && p !== document.body; p = p.parentElement) pinned ||= /sticky|fixed/.test(getComputedStyle(p).position); if (pinned && !el.closest("dialog")) scrollTo(0, 0); else el.scrollIntoView({ block: "center" }); }, selector);
    await wait(250);
    const clip = await page.run((s) => {
      const el = document.querySelector(s), row = el.matches("[type=checkbox], [type=radio]") ? el.labels?.[0] ?? el : el;
      const b = row.getBoundingClientRect(), fixed = scrollY;
      return { x: Math.max(0, b.left - 12), y: b.top + fixed - 12, width: Math.min(innerWidth, b.width + 24), height: Math.min(260, b.height + 24), scale: 1 };
    }, selector);
    const shoot = async () => { await wait(300); const { data } = await page.call("Page.captureScreenshot", { format: "png", clip, captureBeyondViewport: true }); return data; };
    const force = (states) => page.call("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: states });
    const change = (what, on) => page.run(([s, what, on]) => {
      const el = document.querySelector(s);
      if (what === "checked") { if (el.getAttribute("role") === "switch" && !("checked" in el)) el.setAttribute("aria-checked", on); else el.checked = on; }
      if (what === "disabled") el.disabled = on;
      if (what === "invalid") on ? el.setAttribute("aria-invalid", "true") : el.removeAttribute("aria-invalid");
    }, [selector, what, on]);
    const shots = {};
    if (item.kind === "choice") { await change("checked", false); shots.off = await shoot(); await change("checked", true); shots.on = await shoot(); await force(["focus", "focus-visible"]); shots.focus = await shoot(); await force([]); await change("disabled", true); shots.disabled = await shoot(); await change("disabled", false); await change("checked", false); }
    else {
      shots.rest = await shoot();
      await force(["hover"]); shots.hover = await shoot();
      await force(["hover", "active"]); shots.pressed = await shoot();
      await force(["focus", "focus-visible"]); shots.focus = await shoot();
      await force([]);
      if (item.submit) { await change("disabled", true); shots.disabled = await shoot(); await change("disabled", false); }
      if (item.kind === "field") { await change("invalid", true); shots.invalid = await shoot(); await change("invalid", false); }
    }
    rows.push({ ...item, shots });
  }

  // Compare the pictures in an empty page, and draw them side by side.
  const sheet = await browser.newPage();
  await sheet.size(1400, 900);
  await sheet.goto("about:blank");
  const results = [];
  for (const { shots } of rows) results.push(await sheet.run(async (shots) => {
    const pixels = async (data) => { const image = new Image(); image.src = "data:image/png;base64," + data; await image.decode(); const c = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height }).getContext("2d", { willReadFrequently: true }); c.drawImage(image, 0, 0); return c.getImageData(0, 0, image.width, image.height).data; };
    const all = {};
    for (const [name, data] of Object.entries(shots)) all[name] = await pixels(data);
    // Nothing but one color means that the control was not on screen.
    const base = all.rest ?? all.off;
    if (Object.values(all).every((p) => { for (let i = 4; i < p.length; i += 4) if (Math.abs(p[i] - p[0]) + Math.abs(p[i + 1] - p[1]) + Math.abs(p[i + 2] - p[2]) > 24) return false; return true; })) return null;
    // How many points differ, and by how much at the strongest.
    const differ = (a, b) => { let count = 0, most = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (d > 12) count++; if (d > most) most = d; } return { count, most }; };
    // Do the words stay readable? Compare the darkest and the lightest points in the middle of the control.
    const image = new Image();
    image.src = "data:image/png;base64," + Object.values(shots)[0];
    await image.decode();
    const light = (r, g, b) => [r, g, b].map((v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0);
    const range = (p) => {
      const { width: w, height: h } = image, list = [];
      for (let y = Math.floor(h * .36); y < h * .64; y += 2) for (let x = Math.floor(w * .2); x < w * .8; x += 2) { const i = (y * w + x) * 4; list.push(light(p[i], p[i + 1], p[i + 2])); }
      list.sort((a, b) => a - b);
      return (list[Math.floor(list.length * .985)] + .05) / (list[Math.floor(list.length * .015)] + .05);
    };
    const before = range(base);
    return Object.fromEntries(Object.entries(all).filter(([name]) => name !== "rest" && name !== "off").map(([name, p]) => [name, { ...differ(name === "off" || !all.on || name === "on" ? base : all.on, p), before, words: range(p) }]));
  }, shots));
  const add = (level, text, words) => found.push({ level, text, words });
  for (const [i, row] of rows.entries()) {
    const r = results[i];
    if (!r) { row.hidden = true; continue; }
    const weak = (state, count = 40, most = 24) => r[state] && (r[state].count < count || r[state].most < most), name = `${row.kind} “${row.words}”`;
    for (const state of ["hover", "pressed", "focus", "on"]) if (r[state] && r[state].before >= 4 && r[state].words < 3) { add("high", "The words almost vanish", `${name} on ${state}, ${r[state].words.toFixed(1)} to 1`); break; }
    if (weak("focus")) add("high", "Keyboard focus looks the same as before", name);
    if (row.kind === "choice" && weak("on", 120)) add("high", "On and off look almost the same", name);
    if (row.native) add("medium", "On uses the browser's own color, not the site's", name);
    if (row.kind === "field" && weak("invalid")) add("high", "A field with a mistake looks like any other", name);
    if (weak("disabled")) add("medium", "Disabled looks ready to use", name);
    if (["button", "link"].includes(row.kind) && !row.quiet && weak("pressed", 40, 8) && weak("hover", 40, 8)) add("medium", "Nothing answers a pointer or a press", name);
  }
  mkdirSync(out, { recursive: true });
  const order = ["rest", "off", "on", "hover", "pressed", "focus", "disabled", "invalid"];
  await sheet.run((html) => { document.documentElement.innerHTML = html; }, `<style>body{margin:24px;background:#8b8f98;font:600 13px system-ui;color:#111}section{margin-bottom:22px;padding:14px;border-radius:12px;background:#e9ebef}h2{margin:0 0 10px;font-size:14px}div{display:flex;flex-wrap:wrap;gap:14px}figure{margin:0}img{display:block;max-width:300px;border-radius:6px}figcaption{margin-top:4px;font-weight:500}</style>` +
    rows.filter((row) => !row.hidden).map((row) => `<section><h2>${row.kind}: ${row.words.replace(/[<&]/g, "")}</h2><div>${order.filter((s) => row.shots[s]).map((s) => `<figure><img src="data:image/png;base64,${row.shots[s]}"><figcaption>${s}</figcaption></figure>`).join("")}</div></section>`).join(""));
  await wait(500);
  const tall = await sheet.run(() => document.documentElement.scrollHeight);
  const { data } = await sheet.call("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: 1400, height: Math.min(tall, 9000), scale: 1 }, captureBeyondViewport: true });
  writeFileSync(join(out, "states.png"), Buffer.from(data, "base64"));
} finally { await browser.close(); }

console.log(`\n${rows.filter((row) => !row.hidden).length} kinds of controls on ${url} at ${width}px. Pictures: ${join(out, "states.png")}`);
const groups = {};
for (const f of found) (groups[`[${f.level}] ${f.text}`] ??= []).push(f.words);
for (const [text, list] of Object.entries(groups)) { console.log("\n" + text); for (const one of list) console.log("  - " + one); }
if (!found.length) console.log("Every state it tried looks different from the one before.");
console.log("\nNOT CHECKED  Whether a state feels like what it means, loading, empty, success and error messages, touch, and controls that appear later. Use --open for a menu or a pop-up.");
if (strict && found.some((f) => f.level === "high")) process.exitCode = 1;
