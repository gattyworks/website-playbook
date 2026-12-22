// Draws the README banner in light and dark. node design/make.mjs
import { writeFileSync } from "node:fs";
import { launch } from "../skills/apply/scripts/chrome.mjs";
const browser = await launch(), page = await browser.newPage();
await page.size(1280, 440, 2);
await page.goto(new URL("banner.html", import.meta.url).href);
for (const look of ["light", "dark"]) {
  await page.run((look) => { document.documentElement.className = look; }, look);
  writeFileSync(new URL(`banner-${look}.png`, import.meta.url), await page.shot());
}
await browser.close();
