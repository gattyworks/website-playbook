// A page cover in the brand's colors: calm columns come down, the page changes behind them, and they leave the same way.
// import { covers } from "/cover.js"; covers(["#0f4c4a", "#14615d", "#1b7772"]);   Every normal link to this site then uses it.
// Put  @view-transition { navigation: auto; }  in the CSS of both pages. Browsers without it cover, then simply show the next page.
const less = matchMedia("(prefers-reduced-motion: reduce)");
const enter = "cubic-bezier(.2, .8, .2, 1)", leave = "cubic-bezier(.4, 0, 1, 1)";
let sheet, shades = ["#111"];
const draw = () => {
  sheet?.remove(); sheet = document.createElement("div"); sheet.setAttribute("aria-hidden", "true");
  sheet.style.cssText = "position:fixed;inset:0;z-index:2147483000;display:flex;overflow:hidden;pointer-events:none";
  // Four wide columns on a phone, six on a laptop. Each overlaps the next by a pixel, so no line shows between them.
  for (let i = 0, n = innerWidth < 700 ? 4 : 6; i < n; i++) { const c = document.createElement("i"); c.style.cssText = `flex:1;margin-right:-1px;background:${shades[i % shades.length]}`; sheet.append(c); }
  document.documentElement.append(sheet); return [...sheet.children];
};
const run = (columns, frames, easing) => Promise.all(columns.map((c, i) => c.animate(frames, { duration: 300, delay: (columns.length - 1 - i) * 36, easing, fill: "both" }).finished));

/** Columns come down from the right. Resolves when the whole page is hidden. */
export const cover = () => less.matches ? Promise.resolve() : run(draw(), [{ transform: "translateY(-101%)" }, { transform: "none" }], enter);
/** They fall away, right first. */
export const reveal = async () => { if (!sheet && less.matches) return; const mine = sheet ? [...sheet.children] : draw(); await run(mine, [{ transform: "none" }, { transform: "translateY(101%)" }], leave); if (sheet?.contains(mine[0])) { sheet.remove(); sheet = undefined; } };

export function covers(colors) {
  shades = colors;
  addEventListener("click", (event) => {
    const link = event.target.closest?.("a[href]");
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute("download") || link.origin !== location.origin || (link.pathname === location.pathname && link.search === location.search)) return;
    if (less.matches) return;
    event.preventDefault(); cover().then(() => { location.href = link.href; });
  });
  // The next page starts covered, then opens. Load this from the head with <script type="module" blocking="render">.
  // Without blocking, the page is drawn before this file runs, and the columns are never seen leaving.
  addEventListener("pagereveal", (event) => { if (!event.viewTransition || less.matches || navigation?.activation?.navigationType === "traverse") return; event.viewTransition.ready.catch(() => {}); event.viewTransition.skipTransition(); draw(); reveal(); });
  // Back brings the old page as it was left, which is covered.
  addEventListener("pageshow", (event) => { if (event.persisted) { sheet?.remove(); sheet = undefined; } });
}
