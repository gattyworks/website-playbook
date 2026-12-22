// Behavior for parts.css. No library, and every part still works if this never loads.

// The highlight behind the chosen option. The options are ordinary radio buttons, so arrow keys already work.
export function choices(root = document) {
  for (const group of root.querySelectorAll(".choice")) {
    const mark = Object.assign(document.createElement("i"), { className: "choice-mark" });
    mark.setAttribute("aria-hidden", "true");
    const place = () => {
      const label = group.querySelector("label:has(:checked)");
      mark.hidden = !label;
      if (!label) return;
      mark.style.width = label.offsetWidth + "px";
      mark.style.height = label.offsetHeight + "px";
      mark.style.transform = `translate(${label.offsetLeft}px, ${label.offsetTop}px)`;
    };
    group.prepend(mark);
    place();
    group.classList.add("ready");
    // The first placing is instant. Only a choice made by a person glides.
    group.addEventListener("change", () => { group.classList.add("moved"); place(); });
    group.closest("form")?.addEventListener("reset", () => setTimeout(place));
    new ResizeObserver(place).observe(group);
  }
}

// A short message. It never holds the only copy of something important.
// say("Link removed", { action: "Undo", run: () => putBack() })
export function say(text, { action, run, stay = 5000 } = {}) {
  let place = document.querySelector(".toasts");
  if (!place) {
    place = Object.assign(document.createElement("div"), { className: "toasts" });
    place.setAttribute("role", "status");
    document.body.append(place);
  }
  const toast = document.createElement("div"), words = document.createElement("span"), button = document.createElement("button");
  toast.className = "toast";
  words.textContent = text;
  button.type = "button";
  button.textContent = action ?? "Close";
  toast.append(words, button);
  place.append(toast);
  let timer;
  const leave = () => {
    clearTimeout(timer);
    toast.classList.add("leaving");
    setTimeout(() => toast.remove(), 140);
  };
  // Time stops while someone is reading it or has it in focus.
  const wait = () => { clearTimeout(timer); timer = setTimeout(leave, action ? Math.max(stay, 8000) : stay); };
  for (const name of ["pointerenter", "focusin"]) toast.addEventListener(name, () => clearTimeout(timer));
  for (const name of ["pointerleave", "focusout"]) toast.addEventListener(name, wait);
  // Once, so a double press can't undo twice.
  button.addEventListener("click", () => { leave(); run?.(); }, { once: true });
  wait();
  return leave;
}

// <button class="button copy" data-copy="text"><span aria-hidden="true">icons</span><span><span class="before">Copy</span><span class="after">Copied</span></span></button>
export function copies(root = document) {
  for (const button of root.querySelectorAll("[data-copy]")) {
    let timer;
    const label = button.getAttribute("aria-label");
    button.querySelectorAll(".after").forEach((after) => after.setAttribute("aria-hidden", "true"));
    button.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(button.dataset.copy); } catch { return say("Copying is blocked here. Select the text instead."); }
      button.classList.add("copied");
      button.setAttribute("aria-label", "Copied");
      clearTimeout(timer);
      timer = setTimeout(() => { button.classList.remove("copied"); label === null ? button.removeAttribute("aria-label") : button.setAttribute("aria-label", label); }, 1800);
    });
  }
}

// Counts to a number once, when it is seen. The real number is in the page from the start.
export function counts(root = document) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const seen = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      seen.unobserve(target);
      const final = target.textContent, end = Number(final.replace(/[^\d.]/g, "")), began = performance.now(), places = (final.match(/\.(\d+)/)?.[1] ?? "").length;
      if (!Number.isFinite(end) || !end) continue;
      target.style.minWidth = target.offsetWidth + "px";
      target.setAttribute("aria-label", final);
      target.setAttribute("role", "img");
      const tick = (now) => {
        const part = Math.min(1, (now - began) / 700), eased = 1 - (1 - part) ** 4;
        target.textContent = part === 1 ? final : final.replace(/[\d.,]+/, (end * eased).toLocaleString("en", { minimumFractionDigits: places, maximumFractionDigits: places }));
        if (part < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }, { threshold: .6 });
  root.querySelectorAll(".count-up").forEach((el) => seen.observe(el));
}

// Opens and closes a <details> smoothly in every browser. Only the height and the answer move.
// Press again halfway and it turns around from where it is. Without this script, details still open at once.
export function folds(root = document, pick = "details.answer") {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), all = [...root.querySelectorAll(pick)], going = new Map();
  const ease = "cubic-bezier(.22, .8, .24, 1)";
  // The browser closes the others in a group at once. Here they close smoothly, so the group is kept in data.
  for (const box of all) if (box.name || box.getAttribute("name")) { box.dataset.group = box.getAttribute("name"); box.removeAttribute("name"); }
  function turn(box, open) {
    const head = box.querySelector("summary"), body = head.nextElementSibling, from = box.offsetHeight, was = going.get(box);
    if ((was?.open ?? box.open) === open) return;
    was?.moves.forEach((move) => move.cancel());
    box.classList.toggle("closing", !open);
    if (calm.matches) { box.open = open; return; }
    box.open = true;
    const to = open ? box.offsetHeight : head.offsetHeight, time = open ? 320 : 220;
    const moves = [
      box.animate({ height: [from + "px", to + "px"], overflow: ["clip", "clip"] }, { duration: time, easing: ease }),
      body.animate(open ? { opacity: [was ? .5 : 0, 1], transform: ["translateY(-10px)", "none"] } : { opacity: [1, 0], transform: ["none", "translateY(-6px)"] }, { duration: open ? time : 140, easing: ease, fill: "forwards" }),
    ];
    going.set(box, { open, moves });
    moves[0].onfinish = () => { moves[1].cancel(); box.open = open; box.classList.remove("closing"); going.delete(box); };
  }
  for (const box of all) box.querySelector("summary").addEventListener("click", (event) => {
    event.preventDefault();
    const open = !(going.get(box)?.open ?? box.open);
    if (open && box.dataset.group) all.filter((other) => other !== box && other.dataset.group === box.dataset.group).forEach((other) => turn(other, false));
    turn(box, open);
  });
}
