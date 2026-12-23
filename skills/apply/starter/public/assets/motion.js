// Questions that fold smoothly, and parts that arrive as you scroll.
{
  // Opens and closes a <details> smoothly in every browser. Only the height and the answer move.
  // Press again halfway and it turns around from where it is. Without this script, details still open at once.
  function folds(root = document, pick = "details.answer") {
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

  // Things marked .arrive rise once as they come into view. The page is complete without this script.
  // Someone who flings the page never waits: above two screens a second, everything here and one screen ahead shows at once.
  function arrivals(root = document) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    let at = scrollY, when = performance.now(), fast = false;
    const waiting = new Set([...root.querySelectorAll(".arrive")].filter((part) => part.getBoundingClientRect().top > innerHeight * .9));
    const show = (part, moving) => {
      if (!waiting.delete(part)) return;
      watch.unobserve(part);
      part.classList.remove("waiting");
      if (moving) part.animate({ opacity: [0, 1], transform: ["translateY(20px)", "none"] }, { duration: 480, easing: "cubic-bezier(.2, .8, .2, 1)" });
    };
    const watch = new IntersectionObserver((list) => list.forEach((seen) => { if (seen.isIntersecting) show(seen.target, !fast); }), { rootMargin: "0px 0px -8%" });
    for (const part of waiting) { part.classList.add("waiting"); watch.observe(part); }
    addEventListener("scroll", () => {
      const now = performance.now();
      if (now - when >= 100) { fast = Math.abs(scrollY - at) / (now - when) * 1000 > innerHeight * 2; at = scrollY; when = now; }
      for (const part of waiting) { const { top } = part.getBoundingClientRect(); if (top < 0 || (fast && top < innerHeight * 2)) show(part, false); }
    }, { passive: true });
    addEventListener("beforeprint", () => { for (const part of [...waiting]) show(part, false); });
  }
  folds();
  arrivals();
}
