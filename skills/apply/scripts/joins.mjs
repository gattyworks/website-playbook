// Counts the section transitions on a page and warns when they go over the budget in references/section-transitions.md.
// node joins.mjs <page address> [--strict]
import { launch } from "./chrome.mjs";
import { budget, linesOf } from "../components/joins-budget.js";
const url = process.argv.slice(2).find((a) => /^https?:/.test(a));
if (!url) { console.error("Usage: node joins.mjs <page address> [--strict]"); process.exit(2); }
const browser = await launch();
try {
  const page = await browser.newPage();
  await page.size(1280, 800); await page.goto(url); await new Promise((done) => setTimeout(done, 800));
  const lines = await page.run(`() => (${linesOf})()`);
  const said = budget(lines);
  console.log(lines.length ? lines.map((kind, i) => `  line ${i + 1}  ${kind}`).join("\n") : "  No sections found inside <main>.");
  console.log(said.length ? "\nOver the budget:\n" + said.map((s) => "  - " + s).join("\n") : "\nInside the budget.");
  console.log("\nSeen: transitions made with joins.js. Not seen: ones written another way, screen effects and page changes.");
  if (said.length && process.argv.includes("--strict")) process.exitCode = 1;
} finally { await browser.close(); }
