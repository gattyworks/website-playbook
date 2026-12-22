// Measures real content and saves its outline, so a loading placeholder has exactly the same shape.
// node bones.mjs <page address> <selector> [--name story] [--widths 390,768,1280] [--out bones.json]
// Load the page with good sample content first. Run it again after the layout changes.
// The idea of measuring the page comes from boneyard by 0xGF (MIT). This code is our own.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { launch } from "./chrome.mjs";
const args = process.argv.slice(2), option = (name, other) => { const at = args.indexOf("--" + name); return at < 0 ? other : args.splice(at, 2)[1]; };
const out = option("out", "bones.json"), widths = option("widths", "390,768,1280").split(",").map(Number), name = option("name", "content");
const [url, selector] = args;
if (!url || !selector) { console.error("Usage: node bones.mjs <page address> <selector> [--name story] [--widths 390,768,1280] [--out bones.json]"); process.exit(2); }

function measure(selector) {
  const root = document.querySelector(selector);
  if (!root) return null;
  const all = root.getBoundingClientRect(), bones = [], round = (n) => Math.round(n * 10) / 10;
  const add = (box, radius, line = 0) => {
    if (box.width < 4 || box.height < 4) return;
    bones.push([round((box.left - all.left) / all.width * 100), round(box.top - all.top), round(box.width / all.width * 100), round(box.height), Math.round(radius), line]);
  };
  const walk = (el) => {
    const style = getComputedStyle(el), box = el.getBoundingClientRect();
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || el.closest("[data-no-bone]")) return;
    const radius = Math.min(parseFloat(style.borderTopLeftRadius) * (style.borderTopLeftRadius.endsWith("%") ? box.width / 100 : 1) || 0, box.height / 2);
    // Pictures, fields and buttons are one block. A button's words are inside it already.
    if (el.matches("img, video, canvas, svg, iframe, input, textarea, select, button, [role=button], [data-bone]")) return add(box, el.matches("svg") ? 6 : radius);
    for (const node of el.childNodes) {
      if (node.nodeType === 1) walk(node);
      else if (node.nodeType === 3 && node.data.trim()) {
        // One bone for each line of words, a little thinner than the line, as ink is.
        const range = document.createRange(), rows = new Map();
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) {
          const row = [...rows.values()].find((o) => Math.abs(o.top - r.top) < 4);
          if (row) { row.left = Math.min(row.left, r.left); row.right = Math.max(row.right, r.right); } else rows.set(r.top, { left: r.left, right: r.right, top: r.top, height: r.height });
        }
        const size = parseFloat(style.fontSize), ink = size * .72;
        for (const o of rows.values()) add({ left: o.left, top: o.top + (o.height - ink) / 2, width: o.right - o.left, height: ink }, Math.min(6, ink / 2), 1);
      }
    }
  };
  walk(root);
  // Words split over several elements on one line become one bone.
  const joined = [];
  for (const b of bones) {
    const last = joined.at(-1);
    if (last && last[5] && b[5] && Math.abs(last[1] - b[1]) < 3 && b[0] - (last[0] + last[2]) < 2.5) last[2] = round(b[0] + b[2] - last[0]);
    else joined.push(b);
  }
  return { width: Math.round(all.width), height: round(all.height), bones: joined.map((b) => b.slice(0, 5)) };
}
const browser = await launch();
try {
  const page = await browser.newPage(), sizes = [];
  for (const width of widths) {
    await page.size(width, 900, 1, width < 500);
    await page.goto(url);
    await page.run(() => document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 400))));
    const found = await page.run(measure, selector);
    if (!found) throw Error(`Nothing matches ${selector} at ${width}px`);
    if (!found.bones.length) throw Error(`${selector} is empty at ${width}px. Load it with sample content first`);
    sizes.push(found);
    console.log(`${name} at ${width}px: ${found.bones.length} bones, ${found.width} by ${found.height}`);
  }
  const file = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : {};
  file[name] = sizes.sort((a, b) => a.width - b.width);
  // One line for each set keeps the file small and easy to compare.
  writeFileSync(out, "{\n" + Object.entries(file).map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)}`).join(",\n") + "\n}\n");
  console.log("Saved " + out);
} finally { await browser.close(); }
