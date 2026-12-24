// Joins: what happens on the line between two sections. No library. Read references/section-transitions.md first.
// Add data-join="widen", "grow", "curve", "slant", "tilt", "push", "travel", "takeover", "window", "journey" or "dot" to the section that arrives.
// joins.css draws the finished state, so without this file, or with less motion asked for, every section is simply there.
//
// The move is tied to where the line is on the screen: 0 at the bottom edge, 1 at the top.
// Browsers with ViewTimeline do the timing themselves. Others get one small scroll listener.
const less = matchMedia("(prefers-reduced-motion: reduce)");
const native = "ViewTimeline" in globalThis;
const slow = new Set();
let asked = 0;
const between = (n) => Math.max(0, Math.min(1, n));

/** How far a line has climbed the screen, or how far a pinned section has run. */
export function progress(box, screen, pinned) {
  return between(pinned ? -box.top / Math.max(1, box.height - screen) : (screen - box.top) / screen);
}
const step = () => {
  asked = 0;
  const places = [...slow].map((s) => progress(s.subject.getBoundingClientRect(), innerHeight, s.pinned));
  [...slow].forEach((s, i) => { s.move.currentTime = between((places[i] - s.from) / (s.to - s.from)) * 1000; });
};
const ask = () => { asked ||= requestAnimationFrame(step); };

/** Tie keyframes to the scroll. Returns a function that lets go. */
export function tie(target, frames, { subject, from = 0, to = 1, pinned = false }) {
  if (native) {
    const range = pinned ? "contain" : "cover";
    const move = target.animate(frames, { fill: "both", timeline: new ViewTimeline({ subject, axis: "block" }), rangeStart: `${range} ${from * 100}%`, rangeEnd: `${range} ${to * 100}%` });
    return () => move.cancel();
  }
  const move = target.animate(frames, { fill: "both", duration: 1000 }), one = { move, subject, from, to, pinned };
  move.pause(); slow.add(one); if (slow.size === 1) addEventListener("scroll", ask, { passive: true }); ask();
  return () => { slow.delete(one); move.cancel(); if (!slow.size) removeEventListener("scroll", ask); };
}
const add = (section, name, tag = "i") => { const el = section.querySelector(`:scope > .${name}`) ?? document.createElement(tag); if (!el.isConnected) { el.className = name; el.setAttribute("aria-hidden", "true"); section.prepend(el); } return el; };

// The line itself. It sits before a section that scales, so its own place never moves.
const lineOf = (section) => {
  if (section.dataset.join !== "grow") return add(section, "join-line");
  if (section.previousElementSibling?.matches(".join-line")) return section.previousElementSibling;
  const line = Object.assign(document.createElement("i"), { className: "join-line" }); line.setAttribute("aria-hidden", "true"); section.before(line); return line;
};

const kinds = {
  // The next color starts as a sheet as wide as the text, and opens to both edges.
  widen(section) {
    const sheet = add(section, "join-sheet"), line = lineOf(section);
    const start = getComputedStyle(section).getPropertyValue("--join-start").trim() || ".8";
    return [tie(sheet, [{ transform: `scaleX(${start})`, borderRadius: getComputedStyle(section).getPropertyValue("--join-round").trim() || "2.5rem 2.5rem 0 0" }, { transform: "scaleX(1)", borderRadius: "0" }], { subject: line, from: .12, to: .78 })];
  },
  // The whole next section starts a little small and grows until it fills the screen. Words grow with it.
  grow(section) {
    const line = lineOf(section);
    const start = getComputedStyle(section).getPropertyValue("--join-start").trim() || ".86";
    return [tie(section, [{ transform: `scale(${start})`, borderRadius: "3rem" }, { transform: "none", borderRadius: "0" }], { subject: line, from: .08, to: .72 })];
  },
  // The next color arrives as one wide curve, like a hill, and is flat by the time you read it.
  curve(section) {
    const hill = add(section, "join-hill"), line = lineOf(section);
    return [tie(hill, [{ transform: "scaleY(1)" }, { transform: "scaleY(0)" }], { subject: line, from: .1, to: .85 })];
  },
  // The same, with one straight diagonal.
  slant: (section) => kinds.curve(section),
  // Starts flat and leans as it climbs, then stays leaning. The end of the section above needs free space.
  tilt(section) {
    return [tie(add(section, "join-hill"), [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { subject: lineOf(section), from: .02, to: .9 })];
  },
  // The section before stays behind, a little smaller and darker, while this one slides over it.
  push(section) {
    const line = lineOf(section); let last = section.previousElementSibling; while (last && last.matches(".join-line")) last = last.previousElementSibling;
    if (!last) return [];
    last.classList.add("join-behind"); last.style.top = Math.min(0, innerHeight - last.offsetHeight) + "px";
    const shade = add(last, "join-shade");
    return [tie(last, [{ transform: "none" }, { transform: "scale(.87)" }], { subject: line, from: 0, to: 1 }), tie(shade, [{ opacity: 0 }, { opacity: .85 }], { subject: line, from: 0, to: 1 }), () => { last.classList.remove("join-behind"); last.style.top = ""; }];
  },
  // One thing leaves its seat in the section before and lands in its place here.
  // Mark the empty seat with data-join-seat="name" and the thing with data-join-lands="name".
  travel(section) {
    const thing = section.querySelector("[data-join-lands]"), seat = document.querySelector(`[data-join-seat="${thing?.dataset.joinLands}"]`);
    if (!seat) return [];
    const a = seat.getBoundingClientRect(), b = thing.getBoundingClientRect(), size = a.width / b.width;
    const start = `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${size})`;
    return [tie(thing, [{ transform: start }, { transform: "none" }], { subject: lineOf(section), from: .15, to: .85 })];
  },
  // A picture grows until it is the whole screen. Words come only after it has stopped.
  takeover(section) {
    const frame = section.querySelector(".join-frame"), after = section.querySelector(".join-after"); section.classList.add("pinned");
    const done = [tie(frame, [{ transform: `scale(${getComputedStyle(section).getPropertyValue("--join-start").trim() || ".45"})`, borderRadius: "3rem" }, { transform: "none", borderRadius: "0" }], { subject: section, from: 0, to: .7, pinned: true })];
    if (after) done.push(tie(after, [{ opacity: 0 }, { opacity: 1 }], { subject: section, from: .74, to: .88, pinned: true }));
    return [...done, () => section.classList.remove("pinned")];
  },
  // A shape from the brand is a window. It opens until the view behind it is the whole screen. The view itself stays still.
  window(section) {
    const view = section.querySelector(".join-view"), before = section.querySelector(".join-before"), after = section.querySelector(".join-after"); section.classList.add("pinned");
    const small = getComputedStyle(section).getPropertyValue("--join-window").trim(), over = { subject: section, pinned: true };
    const done = [tie(view, [{ clipPath: small }, { clipPath: "inset(0% 0% 0% 0% round 0vmax 0vmax 0vmax 0vmax)" }], { ...over, from: .04, to: .7 })];
    if (before) done.push(tie(before, [{ opacity: 1 }, { opacity: 0 }], { ...over, from: 0, to: .22 }));
    if (after) done.push(tie(after, [{ opacity: 0 }, { opacity: 1 }], { ...over, from: .74, to: .88 }));
    return [...done, () => section.classList.remove("pinned")];
  },
  // One object stays in view through a few steps. Each step gives it one more detail.
  // Steps are the children of .join-steps. The detail for step 2 has data-gains="2".
  journey(section) {
    section.classList.add("moving");
    const steps = [...section.querySelectorAll(".join-steps > *")];
    const done = [...section.querySelectorAll("[data-gains]")].map((detail) => tie(detail, [{ opacity: 0, transform: "translateY(-12%)" }, { opacity: 1, transform: "none" }], { subject: add(steps[detail.dataset.gains - 1], "join-line"), from: .22, to: .5 }));
    return [...done, () => section.classList.remove("moving")];
  },
  // A sentence ends. Its full stop grows until it is the next background.
  dot(section) {
    const dot = section.querySelector(".join-dot"), after = section.querySelector(".join-after"), stage = section.querySelector(".join-stage"), seat = section.querySelector(".join-seat");
    section.classList.add("pinned");
    const s = stage.getBoundingClientRect(), t = seat.getBoundingClientRect(), d = dot.offsetWidth, x = t.left + t.width / 2 - s.left, y = t.top + t.height / 2 - s.top;
    const far = Math.max(Math.hypot(x, y), Math.hypot(s.width - x, y), Math.hypot(x, s.height - y), Math.hypot(s.width - x, s.height - y)), small = t.width / d, full = (far * 2.05) / d;
    dot.style.left = x - d / 2 + "px"; dot.style.top = y - d / 2 + "px"; seat.style.visibility = "hidden";
    // Each step grows by the same share, so it feels like one steady push and not a jump at the end.
    const grow = Array.from({ length: 9 }, (_, i) => ({ transform: `scale(${small * (full / small) ** (i / 8)})` }));
    const done = [tie(dot, grow, { subject: section, from: .06, to: .68, pinned: true })];
    if (after) done.push(tie(after, [{ opacity: 0, transform: "translateY(2rem)" }, { opacity: 1, transform: "none" }], { subject: section, from: .7, to: .88, pinned: true }));
    return [...done, () => { dot.style.cssText = ""; seat.style.visibility = ""; section.classList.remove("pinned"); }];
  },
};

const tall = (el) => ["dot", "takeover", "window", "journey"].includes(el.dataset.join);

/** Start every join on the page. Only the ones near the screen do any work. */
export function joins(root = document) {
  const live = new Map();
  const stop = (el) => { live.get(el)?.forEach((end) => end()); live.delete(el); };
  const begin = (el) => { if (!live.has(el) && !less.matches) live.set(el, kinds[el.dataset.join](el)); };
  const all = [...root.querySelectorAll("[data-join]")].filter((el) => kinds[el.dataset.join]);
  // Work starts as the line nears the screen and stops once it has left. A pinned join is tall and stays set up,
  // because changing its height later would move what people are reading.
  const owner = new Map(all.filter((el) => !tall(el)).map((el) => [lineOf(el), el]));
  const near = new IntersectionObserver((rows) => { for (const r of rows) r.isIntersecting ? begin(owner.get(r.target)) : stop(owner.get(r.target)); }, { rootMargin: "12% 0px" });
  const watch = () => { for (const el of all) if (tall(el)) begin(el); for (const line of owner.keys()) near.observe(line); };
  const drop = () => { near.disconnect(); all.forEach(stop); };
  watch();
  let wide = innerWidth, later;
  addEventListener("resize", () => { if (innerWidth === wide) return; wide = innerWidth; clearTimeout(later); later = setTimeout(() => { drop(); watch(); }, 150); }, { passive: true });
  less.addEventListener("change", () => { drop(); watch(); });
  document.fonts?.ready.then(() => { for (const el of all) if (live.has(el) && (tall(el) || el.dataset.join === "travel")) { stop(el); begin(el); } });
}
