// Makes pictures from the real site. Start the site first.
// node shots.mjs shots.config.mjs --site http://localhost:4173 [--only <part of a name>]
// Writes <name>.jpg for previews, and <name>-<size>.jpg, small/ and large/ WebP for the rest.
import { mkdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { launch } from "./chrome.mjs";

const args = process.argv.slice(2);
const option = (name) => { const at = args.indexOf("--" + name); return at < 0 ? undefined : args.splice(at, 2)[1]; };
const base = option("site") ?? "http://localhost:4173", only = option("only") ?? "";
const file = resolve(args[0] ?? "shots.config.mjs"), root = dirname(file);
const config = (await import(pathToFileURL(file).href)).default;
const sizes = { story: [1080, 1920], square: [1080, 1080], wide: [1920, 1080], preview: [1200, 630], ...config.sizes };
const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const browser = await launch();
const problems = [], notes = [], made = [];
try {
  // 1. Photograph each part of the site at three times its size, with nothing behind it.
  const pictures = {};
  await Promise.all(Object.entries(config.capture).map(async ([name, [path, part]]) => {
    const page = await browser.newPage();
    await page.media({ "prefers-reduced-motion": "reduce" });
    await page.size(1440, 900, 3);
    await page.goto(base + path);
    const box = await page.run(async (part) => {
      await document.fonts.ready;
      const el = document.querySelector(part);
      if (!el) return null;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      // Hide everything except the part and what is inside it.
      document.head.append(Object.assign(document.createElement("style"), { textContent: "html, body, body * { background: none !important; box-shadow: none; } body * { visibility: hidden !important; } [data-shot], [data-shot] * { visibility: visible !important; background: revert-layer !important; }" }));
      el.dataset.shot = "";
      await new Promise((r) => setTimeout(r, 200));
      const { x, y, width, height } = el.getBoundingClientRect();
      return { x: x + scrollX, y: y + scrollY, width, height };
    }, part);
    if (!box?.width) throw Error(`${path} has no visible ${part}`);
    await page.call("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
    const { data } = await page.call("Page.captureScreenshot", { format: "png", clip: { ...box, scale: 1 }, captureBeyondViewport: true });
    pictures[name] = "data:image/png;base64," + data;
    await page.close();
  }));

  // 2. Compose each picture, fit the words, then check it before saving.
  const jobs = config.shots.flatMap((shot) => Object.entries(shot.sizes).map(([size, place]) => ({ shot, size, place }))).filter(({ shot, size }) => `${shot.name}-${size}`.includes(only));
  await Promise.all(Array.from({ length: 2 }, async () => {
    const page = await browser.newPage();
    await page.call("Page.setBypassCSP", { enabled: true });
    while (jobs.length) {
      const { shot, size, place } = jobs.shift(), label = `${shot.name} ${size}`, [width, height] = sizes[size], look = config.looks[shot.look];
      const [x, y, w, most] = place.text;
      const html = `<style>* { box-sizing: border-box; margin: 0 } body { position: relative; width: ${width}px; height: ${height}px; overflow: hidden; color: ${look.color}; background: ${look.background} }
        h1, .sub, img { position: absolute } h1 { left: ${x}px; top: ${y}px } h1 span { display: block; width: max-content } .accent { color: ${look.accent} } ${config.css}</style>
        ${place.pictures.map(([name, cx, cy, pw, turn = 0]) => `<img src="${pictures[name] ?? ""}" alt="${name}" style="left:${cx}px;top:${cy}px;width:${pw}px;transform:translate(-50%,-50%) rotate(${turn}deg)">`).join("")}
        <h1>${shot.lines.map((line, i) => `<span${i === shot.accent ? ' class="accent"' : ""}>${escape(line)}</span>`).join("")}</h1>
        <p class="sub" style="left:${place.sub[0]}px;top:${place.sub[1]}px">${escape(shot.sub)}</p>`;
      const compose = async (scale) => {
        await page.size(width, height, scale);
        await page.goto(base + "/robots.txt"); // Any quiet address on the site, so its fonts load.
        return page.run(async (html, w, most) => {
          document.documentElement.innerHTML = html;
          await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
          const h1 = document.querySelector("h1"), lines = [...h1.children];
          h1.style.fontSize = "100px";
          await document.fonts.ready;
          h1.style.fontSize = Math.min(most, 100 * w / Math.max(...lines.map((l) => l.offsetWidth))) + "px";
          await document.fonts.ready;
          const words = [...lines, document.querySelector(".sub")], box = (el) => el.getBoundingClientRect();
          return {
            size: Math.round(parseFloat(h1.style.fontSize)),
            broken: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.alt),
            edge: words.filter((el) => { const b = box(el); return b.left < 40 || b.top < 40 || b.right > innerWidth - 40 || b.bottom > innerHeight - 40; }).map((el) => el.textContent),
            clash: words.filter((el) => { const a = box(el); return box(document.querySelector(".sub")) && lines.includes(el) && (() => { const s = box(document.querySelector(".sub")); return a.left < s.right && s.left < a.right && a.top < s.bottom && s.top < a.bottom; })(); }).map((el) => el.textContent),
            touch: [...document.images].flatMap((i) => words.filter((el) => { const a = box(i), b = box(el); return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; }).map((el) => `${i.alt} meets “${el.textContent}”`)),
          };
        }, html, w, most);
      };
      const check = await compose(1);
      if (check.broken.length) problems.push(`${label}: missing picture ${check.broken.join(", ")}`);
      if (check.edge.length) problems.push(`${label}: too close to the edge: ${check.edge.join(", ")}`);
      if (check.clash.length) problems.push(`${label}: the small line runs into “${check.clash.join(", ")}”`);
      if (check.touch.length && !place.looked) problems.push(`${label}: ${check.touch.join(", ")}. Move it, or add looked: true after a person has seen that every letter reads`);
      if (check.size / width < .055) notes.push(`${label}: the headline is only ${check.size}px. It will be hard to read as a thumbnail`);
      const out = join(root, config.out, shot.name + (size === "preview" ? "" : "-" + size));
      mkdirSync(dirname(out), { recursive: true });
      const picture = await page.shot("jpeg", 90);
      writeFileSync(out + ".jpg", picture);
      made.push([label, picture.toString("base64")]);
      if (size === "preview") continue;
      for (const folder of ["small", "large"]) mkdirSync(join(dirname(out), folder), { recursive: true });
      await compose(600 / Math.min(width, height) / (size === "wide" ? 1.5 : 1));
      writeFileSync(join(dirname(out), "small", basename(out) + ".webp"), await page.shot("webp", 82));
      await compose(2);
      writeFileSync(join(dirname(out), "large", basename(out) + ".webp"), await page.shot("webp", 86));
    }
  }));
  if (!made.length) throw Error("No picture has a name like " + only);

  // 3. One sheet with every picture at thumbnail size. Look at it.
  const sheet = await browser.newPage();
  await sheet.size(1400, 400);
  const tall = await sheet.run(async (made) => {
    document.body.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:20px;padding:20px;align-items:start;background:#888;font:13px system-ui">' + made.map(([label, data]) => `<div><img style="display:block;height:300px" src="data:image/jpeg;base64,${data}">${label}</div>`).join("") + "</div>";
    document.body.style.margin = 0;
    await Promise.all([...document.images].map((i) => i.decode()));
    return document.body.scrollHeight;
  }, made.sort(([a], [b]) => a.localeCompare(b)));
  await sheet.size(1400, tall);
  mkdirSync(join(root, ".build"), { recursive: true });
  writeFileSync(join(root, ".build/shots-sheet.png"), await sheet.shot());
} finally { await browser.close(); }
console.log(`${made.length} pictures. Now look at ${join(root, ".build/shots-sheet.png")}`);
for (const note of notes) console.log("note  " + note);
for (const problem of problems) console.error("fix   " + problem);
process.exitCode = problems.length ? 1 : 0;
