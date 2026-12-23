// Draws the small pictures an email needs, because mail apps don't show SVG. node email-marks.mjs <folder>
// Each network's own color behind a white sign, with a faint light edge for dark panels. Shown at 46 pixels, the heart at 32, the GitHub mark at 26.
import { mkdirSync, writeFileSync } from "node:fs";
import { launch } from "../scripts/chrome.mjs";

const out = process.argv[2];
if (!out) { console.error("Say where to save them: node email-marks.mjs public/email"); process.exit(1); }
const GITHUB = '<path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.3c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.7.3 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3Z"/>';
const signs = {
  github: GITHUB,
  linkedin: '<path fill="currentColor" fill-rule="evenodd" d="M4 2h16q2 0 2 2v16q0 2-2 2H4q-2 0-2-2V4q0-2 2-2M5 9h3v10H5zm1.5-5a1.75 1.75 0 1 0 0 3.5A1.75 1.75 0 0 0 6.5 4M10 9v10h3v-5c0-3 3.5-3.4 3.5 0v5h3v-5.6c0-5.2-4.6-5.6-6.5-3V9Z"/>',
  instagram: '<g fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.5"/></g><circle fill="currentColor" cx="17.9" cy="6.2" r="1.35"/>',
  x: '<path fill="currentColor" d="M18.2 2.3h3.3l-7.2 8.2 8.5 11.2h-6.7l-5.2-6.8-6 6.8H1.6l7.7-8.8L1.2 2.3H8l4.7 6.2zM17 19.8h1.8L7.1 4.1h-2z"/>',
};
const backs = {
  github: "#24292f",
  linkedin: "#0a66c2",
  instagram: "radial-gradient(circle at 30% 107%,#fdf497 0,#fdf497 5%,#fd5949 45%,#d6249f 60%,#285aeb 90%)",
  x: "#000",
};
// heartedge has a white edge, for endings that are light, orange or red.
const heart = (edge) => { const d = "M12 21.4C5.6 16.8 1.6 13.2 1.6 8.5 1.6 5 4.3 2.4 7.5 2.4c1.8 0 3.5.9 4.5 2.3 1-1.4 2.7-2.3 4.5-2.3 3.2 0 5.9 2.6 5.9 6.1 0 4.7-4 8.3-10.4 12.9Z"; return [96, `<svg viewBox="6 6 32 32" width="96" height="96" style="display:block"><filter id="g" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="2.8"/></filter><g transform="translate(10 10.5)" fill="#ff1f45"><path d="${d}" filter="url(#g)"/><path d="${d}" ${edge ? 'stroke="#fff" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"' : ""}/></g></svg>`]; };
const marks = {
  ...Object.fromEntries(Object.entries(signs).map(([id, d]) => [id, [138, `<div style="width:138px;height:138px;border-radius:42px;background:${backs[id]};box-shadow:inset 0 0 0 4px #ffffff40;display:grid;place-items:center;color:#fff"><svg viewBox="0 0 24 24" width="70" height="70">${d}</svg></div>`]])),
  githubmark: [78, `<svg viewBox="0 0 24 24" width="78" height="78" style="display:block;color:#fff">${GITHUB}</svg>`],
  heart: heart(false),
  heartedge: heart(true),
};
mkdirSync(out, { recursive: true });
const browser = await launch();
try {
  const page = await browser.newPage();
  await page.goto("about:blank");
  await page.call("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
  for (const [id, [size, html]] of Object.entries(marks)) {
    await page.size(size, size, 1);
    await page.run((html) => { document.documentElement.innerHTML = `<body style="margin:0">${html}</body>`; }, html);
    writeFileSync(`${out}/${id}.png`, await page.shot("png"));
  }
  console.log(`${Object.keys(marks).length} pictures saved in ${out}`);
} finally { await browser.close(); }
