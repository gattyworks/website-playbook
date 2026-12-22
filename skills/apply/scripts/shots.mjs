// Makes pictures from the real site. Start the site first.
// node shots.mjs shots.config.mjs --site http://localhost:4173 [--only <part of a name>]
// Writes <name>.jpg for previews, and <name>-<size>.jpg, small/ and large/ WebP for the rest.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { launch } from "./chrome.mjs";

const args = process.argv.slice(2);
const option = (name) => { const at = args.indexOf("--" + name); return at < 0 ? undefined : args.splice(at, 2)[1]; };
const base = option("site") ?? "http://localhost:4173", only = option("only") ?? "";
const file = resolve(args[0] ?? "shots.config.mjs"), root = dirname(file);
const config = (await import(pathToFileURL(file).href)).default;
const sizes = { story: [1080, 1920], square: [1080, 1080], wide: [1920, 1080], preview: [1200, 630], ...config.sizes };
const backdrop = readFileSync(new URL("backdrop.js", import.meta.url), "utf8");
const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const browser = await launch({ software: true });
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
  // A carousel is one wide strip cut into slides, so its line, glow and pictures run from slide to slide.
  const strips = (config.carousels ?? []).flatMap((c) => {
    const [width] = sizes[c.size ?? "square"];
    return c.slides.map((slide, i) => ({ name: `${c.name}-${i + 1}`, look: c.look, lines: slide.lines, accent: slide.accent, sub: slide.sub ?? "",
      strip: { ...c, index: i, width, count: c.slides.length },
      sizes: { [c.size ?? "square"]: { ...slide, sub: slide.subAt ?? [72, 960], pictures: (c.pictures ?? []).map(([name, x, y, w, turn, looked]) => [name, x - i * width, y, w, turn, looked]).filter(([, x, , w]) => x > -w / 2 && x < width + w / 2) } } }));
  });
  const jobs = [...config.shots, ...strips].flatMap((shot) => Object.entries(shot.sizes).map(([size, place]) => ({ shot, size, place }))).filter(({ shot, size }) => `${shot.name}-${size}`.includes(only));
  await Promise.all(Array.from({ length: 2 }, async () => {
    const page = await browser.newPage();
    await page.call("Page.setBypassCSP", { enabled: true });
    while (jobs.length) {
      const { shot, size, place } = jobs.shift(), label = `${shot.name} ${size}`, [width, height] = sizes[size], look = config.looks[shot.look];
      const [x, y, w, most] = place.text;
      const html = `<style>* { box-sizing: border-box; margin: 0 } body { position: relative; width: ${width}px; height: ${height}px; overflow: hidden; color: ${look.color}; background: ${look.background} }
        h1, .sub, img, #glow, #thread { position: absolute } #glow, #thread { inset: 0; width: 100%; height: 100% } h1 { left: ${x}px; top: ${y}px } h1 span { display: block; width: max-content } .accent { color: ${look.accent} } ${config.css}</style>
        ${look.glow ? '<canvas id="glow"></canvas>' : ""}${shot.strip?.thread ? '<svg id="thread"><path fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ""}
        ${place.pictures.map(([name, cx, cy, pw, turn = 0]) => `<img src="${pictures[name] ?? ""}" alt="${name}" style="left:${cx}px;top:${cy}px;width:${pw}px;transform:translate(-50%,-50%) rotate(${turn}deg)">`).join("")}
        <h1>${shot.lines.map((line, i) => `<span${i === shot.accent ? ' class="accent"' : ""}>${escape(line)}</span>`).join("")}</h1>
        <p class="sub" style="left:${place.sub[0]}px;top:${place.sub[1]}px">${escape(shot.sub)}</p>`;
      const compose = async (scale) => {
        await page.size(width, height, scale);
        await page.goto(base + "/robots.txt"); // Any quiet address on the site, so its fonts load.
        return page.run(async (html, w, most, tools, glow, strip, scale) => {
          document.documentElement.innerHTML = html;
          (0, eval)(tools);
          const canvas = document.querySelector("#glow"), path = document.querySelector("#thread path");
          if (canvas) {
            // Draw at one size and let the browser scale it, so every version has the same folds.
            Object.assign(canvas, { width: innerWidth, height: innerHeight });
            drawBackdrop(canvas, { ...glow, ...(strip ? { total: innerWidth * strip.count, offset: innerWidth * strip.index } : {}) });
          }
          if (path) {
            path.setAttribute("d", drawThread({ width: innerWidth, height: innerHeight, slides: strip.count, ...strip.thread }));
            path.setAttribute("stroke", strip.thread.color);
            path.setAttribute("stroke-width", strip.thread.weight ?? 16);
            path.setAttribute("transform", `translate(${-innerWidth * strip.index} 0)`);
          }
          await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
          const h1 = document.querySelector("h1"), lines = [...h1.children];
          h1.style.fontSize = "100px";
          await document.fonts.ready;
          h1.style.fontSize = Math.min(most, 100 * w / Math.max(...lines.map((l) => l.offsetWidth))) + "px";
          await document.fonts.ready;
          const words = [...lines, document.querySelector(".sub")].filter((el) => el.textContent), box = (el) => el.getBoundingClientRect();
          return {
            size: Math.round(parseFloat(h1.style.fontSize)),
            broken: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.alt),
            edge: words.filter((el) => { const b = box(el); return b.left < 40 || b.top < 40 || b.right > innerWidth - 40 || b.bottom > innerHeight - 40; }).map((el) => el.textContent),
            clash: words.filter((el) => { const a = box(el); return box(document.querySelector(".sub")) && lines.includes(el) && (() => { const s = box(document.querySelector(".sub")); return a.left < s.right && s.left < a.right && a.top < s.bottom && s.top < a.bottom; })(); }).map((el) => el.textContent),
            // On a glow, measure the words against the real pixels behind them.
            faint: canvas ? words.flatMap((el) => {
              const b = box(el), pen = Object.assign(document.createElement("canvas"), { width: innerWidth, height: innerHeight }).getContext("2d");
              pen.drawImage(canvas, 0, 0);
              const light = (c) => c.map((v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
              const ink = light(getComputedStyle(el).color.match(/[\d.]+/g).slice(0, 3).map(Number)), need = parseFloat(getComputedStyle(el).fontSize) >= 24 ? 3 : 4.5;
              let worst = 21;
              for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) {
                // The average of a small patch, so one grain of noise does not decide.
                const data = pen.getImageData(b.left + b.width * (i + .5) / 12 - 4, b.top + b.height * (j + .5) / 6 - 4, 8, 8).data, mean = [0, 1, 2].map((n) => { let sum = 0; for (let k = n; k < data.length; k += 4) sum += data[k]; return sum / 64; });
                const back = light(mean), ratio = (Math.max(ink, back) + .05) / (Math.min(ink, back) + .05);
                worst = Math.min(worst, ratio);
              }
              return worst < need ? [`${el.textContent} (${worst.toFixed(1)} to 1)`] : [];
            }) : [],
            crossed: path ? words.filter((el) => {
              const b = box(el), long = path.getTotalLength(), pad = (strip.thread.weight ?? 16) / 2, shift = innerWidth * strip.index;
              for (let at = 0; at < long; at += 8) { const p = path.getPointAtLength(at), px = p.x - shift; if (px > b.left - pad && px < b.right + pad && p.y > b.top - pad && p.y < b.bottom + pad) return true; }
            }).map((el) => el.textContent) : [],
            touch: [...document.images].flatMap((i) => words.filter((el) => { const a = box(i), b = box(el); return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; }).map((el) => `${i.alt} meets “${el.textContent}”`)),
          };
        }, html, w, most, backdrop, look.glow, shot.strip, scale);
      };
      const check = await compose(1);
      if (check.broken.length) problems.push(`${label}: missing picture ${check.broken.join(", ")}`);
      if (check.edge.length) problems.push(`${label}: too close to the edge: ${check.edge.join(", ")}`);
      if (check.clash.length) problems.push(`${label}: the small line runs into “${check.clash.join(", ")}”`);
      if (check.touch.length && !place.looked) problems.push(`${label}: ${check.touch.join(", ")}. Move it, or add looked: true after a person has seen that every letter reads`);
      if (check.faint.length) problems.push(`${label}: too faint on the glow: ${check.faint.join(", ")}. Change the seed, the colors or the place`);
      if (check.crossed.length && !place.looked) problems.push(`${label}: the line runs through “${check.crossed.join(", ")}”. Change level, or add looked: true after a person has seen that it reads`);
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
  // Neighboring slides must meet. Compare the last column of one with the first column of the next.
  for (const c of config.carousels ?? []) {
    const found = c.slides.map((_, i) => made.find(([label]) => label === `${c.name}-${i + 1} ${c.size ?? "square"}`)?.[1]);
    if (found.some((data) => !data)) continue;
    const page = await browser.newPage();
    const gaps = await page.run(async (found) => {
      const edges = await Promise.all(found.map(async (data) => {
        const image = new Image(); image.src = "data:image/jpeg;base64," + data; await image.decode();
        const pen = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height }).getContext("2d");
        pen.drawImage(image, 0, 0);
        return [0, image.width - 1].map((x) => pen.getImageData(x, 0, 1, image.height).data);
      }));
      return edges.slice(1).map(([left], i) => { const right = edges[i][1]; let sum = 0; for (let n = 0; n < left.length; n++) sum += Math.abs(left[n] - right[n]); return sum / left.length; });
    }, found);
    gaps.forEach((gap, i) => { if (gap > 12) problems.push(`${c.name}: slides ${i + 1} and ${i + 2} do not meet (difference ${gap.toFixed(1)})`); });
    await page.close();
  }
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
