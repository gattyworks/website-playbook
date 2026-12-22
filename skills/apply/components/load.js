// Loading helpers. No library. Shapes for placeholders come from scripts/bones.mjs.
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const make = (tag, name) => Object.assign(document.createElement(tag), { className: name });

// Placeholders with the shape of the real thing. `sets` is one entry of bones.json.
export function bones(sets) {
  const box = make("div", "bones");
  box.setAttribute("aria-hidden", "true");
  let shown;
  const draw = () => {
    const width = box.clientWidth;
    const set = sets.reduce((a, b) => Math.abs(b.width - width) < Math.abs(a.width - width) ? b : a);
    if (set === shown) return;
    shown = set;
    box.style.height = set.height + "px";
    box.replaceChildren(...set.bones.map(([x, y, w, h, r]) => {
      const bone = document.createElement("i");
      bone.style.cssText = `left:${x}%;top:${y}px;width:${w}%;height:${h}px;border-radius:${r}px;--late:${Math.round(x * 2 + y * .6)}ms`;
      return bone;
    }));
  };
  // It watches its own width, so it is right in any column.
  new ResizeObserver(draw).observe(box);
  return box;
}

// Shows nothing for quick work, then the right placeholder, and never flashes it.
// const stories = await wait(list, load(), { bones: shapes.story, count: 6, label: "Loading stories" });
const showing = new WeakMap();
export async function wait(place, work, { bones: sets, count = 1, label = "Loading", after = 400, least = 500 } = {}) {
  let since = 0, clear;
  const timer = setTimeout(() => {
    // A newer wait takes over from an older one in the same place.
    showing.get(place)?.();
    since = performance.now();
    // Announced only when it takes long enough to notice.
    const words = make("span", "wait-words"), extra = [words];
    words.setAttribute("role", "status");
    place.setAttribute("aria-busy", "true");
    place.before(words);
    requestAnimationFrame(() => { words.textContent = label; });
    // Content that is already there stays there. Never replace it with grey boxes.
    if (place.childElementCount) place.classList.add("refreshing");
    else {
      const add = sets ? Array.from({ length: count }, () => bones(sets)) : [make("span", "spinner accent")];
      place.append(...add);
      extra.push(...add);
    }
    clear = () => {
      extra.forEach((el) => el.remove());
      if (showing.get(place) !== clear) return;
      showing.delete(place);
      place.classList.remove("refreshing");
      place.removeAttribute("aria-busy");
    };
    showing.set(place, clear);
  }, after);
  try { return await work; } finally {
    clearTimeout(timer);
    // Once shown, it stays long enough to be seen, also when the work fails.
    if (since) await pause(Math.max(0, least - (performance.now() - since)));
    clear?.();
  }
}

// A button that is working. It keeps its size and focus, and ignores more presses.
export async function busy(button, work, { label = "Working", done = "Done" } = {}) {
  if (button.getAttribute("aria-busy") === "true") return;
  let inner = button.querySelector(":scope > .busy-label");
  if (!inner) { inner = make("span", "busy-label"); inner.append(...button.childNodes); button.append(inner); }
  button.querySelector(".busy-mark")?.remove();
  button.classList.remove("done");
  const mark = make("span", "busy-mark"), words = make("span", "wait-words");
  mark.setAttribute("aria-hidden", "true");
  mark.append(make("span", "spinner"));
  words.setAttribute("role", "status");
  button.after(words);
  button.setAttribute("aria-busy", "true");
  button.setAttribute("aria-disabled", "true");
  const stop = (event) => { event.preventDefault(); event.stopImmediatePropagation(); };
  button.addEventListener("click", stop, true);
  // Presses stop at once. The spinner waits, so quick work never flashes one.
  const timer = setTimeout(() => { button.append(mark); button.classList.add("spinning"); words.textContent = label; }, 300);
  try {
    const result = await (typeof work === "function" ? work() : work);
    clearTimeout(timer);
    button.append(mark);
    button.classList.add("done");
    words.textContent = done;
    mark.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
    setTimeout(() => { if (mark.isConnected) { mark.remove(); button.classList.remove("done"); } words.remove(); }, 1400);
    return result;
  } catch (error) {
    mark.remove();
    words.remove();
    throw error;
  } finally {
    clearTimeout(timer);
    button.classList.remove("spinning");
    button.removeEventListener("click", stop, true);
    button.removeAttribute("aria-busy");
    button.removeAttribute("aria-disabled");
  }
}

// A bar for work you can count. const bar = progress(place, "Sending photos"); bar.set(2 / 5, "2 of 5 sent");
export function progress(place, label) {
  const box = make("div", "progress"), words = make("span", ""), track = make("div", "progress-track");
  track.append(document.createElement("i"));
  track.setAttribute("role", "progressbar");
  for (const [name, value] of [["aria-label", label], ["aria-valuemin", 0], ["aria-valuemax", 100], ["aria-valuenow", 0]]) track.setAttribute(name, value);
  words.textContent = label;
  box.append(words, track);
  place.append(box);
  return {
    set(part, text) {
      const share = Math.min(1, Math.max(0, part));
      track.style.setProperty("--done", share);
      track.setAttribute("aria-valuenow", Math.round(share * 100));
      if (text) { words.textContent = text; track.setAttribute("aria-valuetext", text); }
    },
    remove: () => box.remove(),
  };
}

// Pictures fade in when they arrive. One that is already here is never hidden.
export function pictures(root = document) {
  for (const box of root.querySelectorAll(".picture")) {
    const img = box.querySelector("img");
    if (!img || img.complete) continue;
    box.classList.add("waiting");
    const show = () => box.classList.remove("waiting");
    img.addEventListener("load", show, { once: true });
    img.addEventListener("error", show, { once: true });
  }
}

// const end = fill(button, "Sending…"); … await end(true) when it worked, or end(false) when it didn't.
// Fills a button from left to right while something is being sent. It moves at the usual pace, waits near the end
// if it takes longer, and only reaches the end when the work is really done.
export function fill(button, words, usual = 2600) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return async () => {};
  const layer = Object.assign(document.createElement("span"), { className: "filling", textContent: words }), at = (left) => ({ clipPath: `inset(0 ${left}% 0 0)` });
  layer.setAttribute("aria-hidden", "true");
  button.append(layer);
  let move = layer.animate([at(100), at(14)], { duration: usual, easing: "cubic-bezier(.3, .45, .45, 1)", fill: "forwards" });
  move.onfinish = () => { move = layer.animate([at(14), at(3)], { duration: usual * 5, easing: "ease-out", fill: "forwards" }); };
  return async (worked) => {
    const now = { clipPath: getComputedStyle(layer).clipPath };
    move.onfinish = null;
    await layer.animate([now, at(worked ? 0 : 100)], { duration: 260, easing: "ease-out", fill: "forwards" }).finished;
    if (worked) await new Promise((done) => setTimeout(done, 140));
    layer.remove();
  };
}
