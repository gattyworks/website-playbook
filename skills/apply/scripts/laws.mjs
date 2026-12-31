// Measures the interface laws a script can measure. node laws.mjs <page address> [more addresses] [--strict]
// Every line is a warning for a person to look at, because a good design can break a law on purpose.
// It loads each page three times. It never presses a button, types or sends a form.
import { launch } from "./chrome.mjs";

const args = process.argv.slice(2), strict = args.includes("--strict"), urls = args.filter((a) => /^https?:/.test(a));
if (!urls.length) { console.error("Usage: node laws.mjs <page address> [more addresses] [--strict]"); process.exit(2); }
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

// This runs inside the page.
function look() {
  const shown = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && el.getBoundingClientRect().width > 1;
  const words = (el) => (el.innerText ?? el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40), found = [];
  const fields = [...document.querySelectorAll("input, select, textarea")].filter((el) => shown(el) && !/^(hidden|checkbox|radio|range|color|submit|button|image|reset|file)$/.test(el.type));

  // Proximity. A label above its field should be much closer to it than to the field before.
  for (const field of fields) {
    const label = [...(field.labels ?? [])].find(shown);
    if (!label) continue;
    // A label that wraps its field is as tall as both, so measure the words.
    const range = document.createRange(), text = [...label.childNodes].filter((n) => !n.contains(field) && n.textContent.trim());
    if (!text.length) continue;
    range.setStartBefore(text[0]); range.setEndAfter(text.at(-1));
    const name = range.getBoundingClientRect(), box = field.getBoundingClientRect(), own = box.top - name.bottom;
    if (own < -2 || own > 120) continue; // Beside the field, inside it or far away.
    const above = fields.map((f) => f.getBoundingClientRect()).filter((b) => b.bottom <= name.top + 1 && b.left < name.right && b.right > name.left).map((b) => name.top - b.bottom);
    if (!above.length) continue;
    const other = Math.min(...above), ratio = other / Math.max(own, 1);
    if (own > 3 && ratio < 1.5) found.push(["Proximity", "A label is almost as close to the field above as to its own", `“${words(label)}” ${Math.round(own)}px to its own, ${Math.round(other)}px to the one above`]);
  }

  // Fitts. WCAG 2.5.8: 24 by 24, or a 24px circle around the middle that touches no other target.
  const targets = [...document.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=switch]")].filter(shown)
    .filter((el) => !(el.matches("a") && getComputedStyle(el).display === "inline" && el.closest("p, li, dd, td, small, figcaption, blockquote")) && !(el.matches("input") && el.closest("label")));
  const boxes = targets.map((el) => el.getBoundingClientRect());
  boxes.forEach((b, i) => {
    if (b.width >= 24 && b.height >= 24) return;
    const x = b.left + b.width / 2, y = b.top + b.height / 2;
    const near = boxes.findIndex((o, k) => {
      if (k === i || targets[i].contains(targets[k]) || targets[k].contains(targets[i])) return false;
      const small = o.width < 24 || o.height < 24, dx = Math.max(o.left - x, 0, x - o.right), dy = Math.max(o.top - y, 0, y - o.bottom);
      return small ? Math.hypot(o.left + o.width / 2 - x, o.top + o.height / 2 - y) < 24 : Math.hypot(dx, dy) < 12;
    });
    if (near >= 0) found.push(["Fitts’s law", "A small target sits too close to another one", `“${words(targets[i]) || targets[i].getAttribute("aria-label") || targets[i].tagName.toLowerCase()}” ${Math.round(b.width)}×${Math.round(b.height)}px`]);
  });

  // Closure. A row that scrolls sideways and ends neatly looks finished.
  for (const row of document.querySelectorAll("body *")) {
    if (row.scrollWidth <= row.clientWidth + 8 || row.clientWidth < 120 || !/^(auto|scroll)$/.test(getComputedStyle(row).overflowX) || !shown(row) || row.matches("pre, code, textarea, table") || row.querySelector("table")) continue;
    // Look through wrappers for the cards themselves.
    let cards = [...row.children].filter(shown);
    while (cards.length === 1 && cards[0].children.length) cards = [...cards[0].children].filter(shown);
    if (cards.length < 2) continue;
    const edge = row.getBoundingClientRect().left + row.clientLeft + row.clientWidth;
    const cut = cards.map((c) => c.getBoundingClientRect()).find((c) => c.left < edge - 1 && c.right > edge + 1), share = cut ? (edge - cut.left) / cut.width : 0;
    const arrows = [...(row.parentElement?.querySelectorAll("button") ?? [])].some((b) => !row.contains(b) && shown(b));
    if (!arrows && (share < 0.1 || share > 0.9)) found.push(["Closure", "A row that scrolls looks finished at the edge", `${row.tagName.toLowerCase()}${row.id ? "#" + row.id : row.classList[0] ? "." + row.classList[0] : ""} shows ${Math.round(share * 100)}% of the next item, and has no arrows`]);
  }

  // Defaults. Something is chosen before the visitor chose it.
  for (const box of document.querySelectorAll("input[type=checkbox]")) {
    const text = [...(box.labels ?? [])].map(words).join(" ") || box.getAttribute("aria-label") || box.name;
    if (box.defaultChecked && !box.disabled && !/necessary|essential|required|remember me|keep me/i.test(text)) found.push(["Defaults", "A box is ticked when the page opens", `“${text}”`]);
  }
  return found;
}
// Every clock on the page, in seconds.
function clocks() {
  return [...document.querySelectorAll("body *")].filter((el) => !el.closest("video, audio, time[datetime]") && el.checkVisibility() && /\d/.test(el.textContent) && el.textContent.length < 40 && ![...el.children].some((c) => /\d.*:.*\d/s.test(c.textContent)))
    .map((el) => el.textContent.replace(/\s/g, "").match(/(?:(\d{1,3}):)?(\d{1,2}):(\d{2})(?!\d)/)).filter(Boolean).map(([, h = 0, m, s]) => h * 3600 + m * 60 + Number(s));
}

const browser = await launch(), all = [];
try {
  for (const url of urls) {
    const rows = new Map(), add = ([law, what, detail], at) => { const key = law + what; if (!rows.has(key)) rows.set(key, { law, what, details: new Set() }); rows.get(key).details.add(detail + (at ? " at " + at : "")); };
    const page = await browser.newPage();
    for (const [width, height] of [[390, 844], [1440, 900]]) {
      await page.size(width, height, 1, width < 500);
      await page.goto(url);
      await page.run(() => document.fonts.ready.then(() => {}));
      await wait(400);
      for (const one of await page.run(look)) add(one, width + "px");
    }
    // Scarcity. A real deadline stays where it is when a new visitor opens the page.
    const read = async () => { const first = await page.run(clocks); await wait(2100); const second = await page.run(clocks), now = Date.now() / 1000; return second.map((s, i) => first[i] - s >= 1 && first[i] - s <= 4 ? now + s : null); };
    const before = await read();
    if (before.some(Boolean)) {
      await wait(3000);
      await page.call("Network.clearBrowserCookies");
      await page.call("Storage.clearDataForOrigin", { origin: new URL(url).origin, storageTypes: "all" });
      await page.goto(url);
      await wait(400);
      const after = await read();
      before.forEach((end, i) => { if (end && after[i] && after[i] - end > 3) add(["Scarcity", "A countdown starts again for each new visitor", `the deadline moved by ${Math.round(after[i] - end)} seconds`]); });
    }
    await page.close();
    console.log(`\n${url}`);
    if (!rows.size) console.log("Nothing found that a script can measure.");
    for (const { law, what, details } of rows.values()) { all.push(what); console.log(`[look] ${law}: ${what}`); for (const d of [...details].slice(0, 6)) console.log("       " + d); if (details.size > 6) console.log(`       and ${details.size - 6} more`); }
  }
} finally { await browser.close(); }
console.log(`\n${all.length} thing${all.length === 1 ? "" : "s"} to look at. The other laws need a person: see references/laws.md.`);
process.exit(strict && all.length ? 1 : 0);
