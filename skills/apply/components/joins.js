// Joins: what happens on the line between two sections. No library. Read references/section-transitions.md first.
// Add data-join="widen", "curve", "slant", "push", "takeover", "window", "panel" or "dot" to the section that arrives.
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

// The line itself. For widen it sits before the section, and also paints the color that shows beside it.
const lineOf = (section) => {
  if (section.dataset.join !== "widen") return add(section, "join-line");
  if (section.previousElementSibling?.matches(".join-line")) return section.previousElementSibling;
  const line = Object.assign(document.createElement("i"), { className: "join-line" }); line.setAttribute("aria-hidden", "true"); line.style.setProperty("--join-from", getComputedStyle(section).getPropertyValue("--join-from")); section.before(line); return line;
};

const kinds = {
  // The next section opens from the middle to both edges. Its words are uncovered by the opening, and settle upward one after another.
  widen(section) {
    const line = lineOf(section), shape = getComputedStyle(section).getPropertyValue("--join-open").trim();
    let words = [...section.children]; if (words.length === 1) words = [...words[0].children];
    return [tie(section, [{ clipPath: shape }, { clipPath: "inset(0% 0% 0% 0% round 0rem 0rem 0rem 0rem)" }], { subject: line, from: .04, to: .56 }),
      ...words.map((el, i) => tie(el, [{ transform: `translateY(${4 + Math.min(i, 3) * 2}rem)` }, { transform: "none" }], { subject: line, from: .16, to: .66 + Math.min(i, 3) * .05 }))];
  },
  // The next color arrives as one tall hill. It keeps its shape until the middle of the screen, then lies down.
  // With data-edge and --join-edge: url(...) the hill takes the brand's own shape.
  curve(section) {
    const hill = add(section, "join-hill"), line = lineOf(section);
    return [tie(hill, [{ transform: "scaleY(1)" }, { transform: "scaleY(0)" }], { subject: line, from: section.dataset.join === "curve" ? .4 : .1, to: .92 })];
  },
  // One straight diagonal that lies down.
  slant: (section) => kinds.curve(section),
  // The section before stays behind, a little smaller and darker, while this one slides over it.
  push(section) {
    const line = lineOf(section); let last = section.previousElementSibling; while (last && last.matches(".join-line")) last = last.previousElementSibling;
    if (!last) return [];
    last.classList.add("join-behind"); last.style.top = Math.min(0, innerHeight - last.offsetHeight) + "px";
    const shade = add(last, "join-shade");
    return [tie(last, [{ transform: "none" }, { transform: "scale(.87)" }], { subject: line, from: 0, to: 1 }), tie(shade, [{ opacity: 0 }, { opacity: .85 }], { subject: line, from: 0, to: 1 }), () => { last.classList.remove("join-behind"); last.style.top = ""; }];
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
    const [small, middle] = ["--join-window", "--join-window-then"].map((name) => getComputedStyle(section).getPropertyValue(name).trim()), over = { subject: section, pinned: true };
    const done = [tie(view, [{ clipPath: small }, ...(middle ? [{ clipPath: middle, offset: .42 }] : []), { clipPath: "inset(0% 0% 0% 0% round 0vmax 0vmax 0vmax 0vmax)" }], { ...over, from: .04, to: .7 })];
    if (before) done.push(tie(before, [{ opacity: 1 }, { opacity: 0 }], { ...over, from: middle ? .27 : 0, to: middle ? .4 : .22 }));
    if (after) done.push(tie(after, [{ opacity: 0 }, { opacity: 1 }], { ...over, from: .74, to: .88 }));
    return [...done, () => section.classList.remove("pinned")];
  },
  // A tab of the next color climbs from the bottom, then opens to the whole screen.
  // The message rides just above the tab, so the two are read together.
  panel(section) {
    const words = section.querySelector(".join-before"), style = getComputedStyle(section), at = (name) => `translateY(calc(${style.getPropertyValue(name).trim()} * 1svh - 100% - 1.25rem))`, over = { subject: section, pinned: true };
    const done = kinds.window(section);
    if (words) done.push(tie(words, [{ transform: at("--join-low") }, { transform: at("--join-high") }], { ...over, from: .04, to: .04 + .66 * .42 }));
    return done;
  },
  // A sentence ends, and you go into its full stop. The words grow with it and pass you on the way.
  dot(section) {
    const dot = section.querySelector(".join-dot"), after = section.querySelector(".join-after"), stage = section.querySelector(".join-stage"), seat = section.querySelector(".join-seat");
    section.classList.add("pinned");
    const s = stage.getBoundingClientRect(), t = seat.getBoundingClientRect(), d = dot.offsetWidth, x = t.left + t.width / 2 - s.left, y = t.top + t.height / 2 - s.top;
    const far = Math.max(Math.hypot(x, y), Math.hypot(s.width - x, y), Math.hypot(x, s.height - y), Math.hypot(s.width - x, s.height - y)), small = t.width / d, full = (far * 2.05) / d;
    dot.style.left = x - d / 2 + "px"; dot.style.top = y - d / 2 + "px"; seat.style.visibility = "hidden";
    // Each step grows by the same share, so it feels like one steady push and not a jump at the end.
    const grow = Array.from({ length: 9 }, (_, i) => ({ transform: `scale(${small * (full / small) ** (i / 8)})` }));
    // The words are gone when they are 14 times as big. Nobody can read them then, and a giant layer is slow.
    const words = seat.closest("h1, h2, h3, p"), w = words.getBoundingClientRect(), times = full / small;
    words.style.transformOrigin = `${t.left + t.width / 2 - w.left}px ${t.top + t.height / 2 - w.top}px`;
    const end = Math.min(1, Math.log(14) / Math.log(times)), near = Array.from({ length: 7 }, (_, i) => ({ transform: `scale(${times ** (end * i / 6)})`, opacity: i < 4 ? 1 : i < 6 ? .6 : 0 }));
    const done = [tie(dot, grow, { subject: section, from: .06, to: .68, pinned: true }), tie(words, near, { subject: section, from: .06, to: .06 + .62 * end, pinned: true }), () => { words.style.transformOrigin = ""; }];
    if (after) done.push(tie(after, [{ opacity: 0, transform: "translateY(2rem)" }, { opacity: 1, transform: "none" }], { subject: section, from: .7, to: .88, pinned: true }));
    return [...done, () => { dot.style.cssText = ""; seat.style.visibility = ""; section.classList.remove("pinned"); }];
  },
};

const tall = (el) => ["dot", "takeover", "window", "panel"].includes(el.dataset.join);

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
  document.fonts?.ready.then(() => { for (const el of all) if (live.has(el) && tall(el)) { stop(el); begin(el); } });
}
