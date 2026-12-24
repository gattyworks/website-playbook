// The same made-up shop in several moods. Each mood uses one family of transitions, inside the budget.
import { joins } from "../joins.js"; import { luma } from "../luma.js"; import { covers } from "../cover.js";
import { moods } from "./moods.js";
const asked = new URLSearchParams(location.search), mood = moods[asked.get("mood")] ? asked.get("mood") : "bold", look = { ...moods[mood], ...(asked.get("lines") && { lines: asked.get("lines").split(",") }), ...(asked.get("edge") && { edge: asked.get("edge") === "none" ? undefined : asked.get("edge").split("|") }) };
document.documentElement.dataset.mood = mood;
covers(look.cover);

const c = { paper: "var(--paper)", pale: "var(--pale)", deep: "var(--deep)", warm: "var(--warm)" };
const steps = [["Pick", "Hold the card against your wall in the evening, not only at noon."], ["Test", "Paint a square as big as a door. Live with it for two days."], ["Paint", "Two thin coats beat one thick one. Leave four hours between them."]];

// What each section can be. kind is how it arrives.
const open = (kind, color, from, cls, extra = "") => `<section class="part ${cls}" ${extra} ${kind === "plain" || kind === "blend" ? `style="background:${color}"` : `data-join="${kind}" ${kind === "curve" && look.edge ? "data-edge" : ""} style="--join:${color};--join-from:${from}${look.edge && kind === "curve" ? `;--join-edge:url(${new URL(`edge-${look.edge[0]}.svg`, import.meta.url)});--join-tile:${look.edge[1]};--join-rise:clamp(2.5rem,6vw,6rem)` : ""}${asked.get("open") ? ";--join-open:" + asked.get("open") : ""}"`}>`;
const big = {
  dot: (from) => `<section data-join="dot" style="--join:${c.deep}"><div class="join-stage" style="background:${from}"><h2 class="huge">Good color takes time<i class="join-seat"></i></h2><i class="join-dot" aria-hidden="true"></i><p class="join-after huge">Take two days.</p></div></section>`,
  takeover: (from) => `<section data-join="takeover" style="background:${from}"><div class="join-stage"><div class="join-frame"><img src="wall.webp" alt="A hand painting a wall in warm terracotta"></div><p class="join-after huge">Take two days.</p></div></section>`,
  panel: (from) => `<section data-join="panel" style="--join:${c.deep};--join-from:${from}"><div class="join-stage"><h2 class="join-before">One more thing</h2><div class="join-view"></div><p class="join-after huge">Take two days.</p></div></section>`,
  window: (from) => `<section data-join="window" style="--join-from:${from}"><div class="join-stage"><h2 class="join-before">Come in.</h2><div class="join-view"><img src="room-after.webp" alt="A living room with a deep teal wall"></div><p class="join-after huge">Stay a while.</p></div></section>`,
};
const section = {
  rooms: (kind, from) => open(kind, c.pale, from, "", 'id="rooms"') + `<div class="two"><div><h2>See it before you paint it</h2><p>The same room, the same window, one new wall.</p><button class="button" type="button" id="swap">Paint the wall</button></div><figure class="luma"><img src="room-before.webp" alt="A living room with a tired beige wall"><img src="room-after.webp" alt="The same room with a deep teal wall" hidden></figure></div></section>`,
  moment: (kind, from) => big[kind]?.(from) ?? open(kind, c.deep, from, "on-dark big") + `<h2 class="huge">Good color takes time</h2><p>So take two days before you decide.</p></section>`,
  steps: (kind, from) => open(kind, c.paper, from, "") + `<h2>Three small steps</h2><div class="steps">${steps.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join("")}</div></section>`,
  colors: (kind, from) => open(kind, c.pale, from, "", 'id="colors"') + `<h2>Four to start with</h2><ul class="shelf">${[["Old Bottle", "#124c4a"], ["Clay Pot", "#cf5c36"], ["Egg", "#ece3cf"], ["Late Sun", "#f0b63f"]].map(([n, k]) => `<li><i style="background:${k}"></i>${n}</li>`).join("")}</ul></section>`,
  sample: (kind, from) => open(kind, c.pale, from, "", 'id="sample"') + `<h2>Try one at home</h2><p>This shop is made up, so nothing is sent. The button is here to show that a press still lands.</p><button class="button" id="last" type="button" style="margin-top:1.75rem">Get a sample pot</button></section>`,
};
const after = { rooms: c.pale, moment: c.deep, steps: c.paper, colors: c.pale, sample: c.pale };
let last = c.paper, html = `<section class="part hero two"><div><h1>Paint that still looks right at night</h1><p>Colors made for the rooms you live in, not for the shop.</p></div><figure><img src="wall.webp" alt="A hand painting a wall in warm terracotta"></figure></section>`;
Object.keys(section).forEach((name, i) => {
  const kind = look.lines[i];
  if (kind === "blend") html += `<div class="join-blend" style="--join-from:${last};--join:${after[name]}"></div>`;
  html += section[name](kind, last); last = kind === "takeover" || kind === "window" ? "#23302f" : after[name];
});
document.querySelector("main").innerHTML = html;
document.querySelector("main").insertAdjacentHTML("afterend", `<footer class="foot" style="background:${c.pale}"><p>A sample page from the website playbook. The shop and its colors are made up. The photos are made with AI.</p></footer>`);
document.querySelector(".logo").href = "?mood=" + mood;

const button = document.getElementById("swap"), swap = luma(document.querySelector(".luma"));
button.onclick = () => { button.textContent = swap() ? "Show it before" : "Paint the wall"; };
document.getElementById("last").onclick = (e) => { e.currentTarget.dataset.pressed = "yes"; e.currentTarget.textContent = "Pressed. Nothing was sent"; };
joins();
