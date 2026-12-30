{
  const views = document.querySelector(".views");
  if (views) {
    const stories = document.querySelector(".stories");
    const search = document.querySelector("#blog-search");
    const count = document.querySelector(".note-count");
    const plain = (text) => text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const cards = [...stories.querySelectorAll(".story")].map((card) => [card, plain(card.textContent)]);
    const filter = () => {
      const words = plain(search.value).split(/\s+/).filter(Boolean);
      let shown = 0;
      for (const [card, text] of cards) {
        card.hidden = !words.every((word) => text.includes(word));
        if (!card.hidden) shown++;
      }
      count.textContent = !words.length ? "" : shown ? `${shown} of ${cards.length} articles` : `No articles match “${search.value.trim()}”.`;
    };
    // Kept with this entry in the browser's history, so Back finds it. Nothing is stored on the device.
    const remember = () => history.replaceState({ ...history.state, blog: [search.value, stories.dataset.layout] }, "");
    const show = (layout) => {
      stories.dataset.layout = layout;
      for (const item of views.querySelectorAll("button")) item.setAttribute("aria-pressed", String(item.dataset.view === layout));
    };
    if (history.state?.blog) {
      search.value = history.state.blog[0];
      show(history.state.blog[1]);
    }
    filter();
    search.oninput = () => { filter(); remember(); };
    search.onkeydown = (event) => {
      if (event.key !== "Escape" || !search.value) return;
      event.preventDefault();
      search.value = "";
      filter();
      remember();
    };
    const moves = matchMedia("(prefers-reduced-motion: no-preference)");
    // The page changes a moment after the press, so compare with the last press and not with the page.
    let transition, wanted = stories.dataset.layout;
    for (const button of views.querySelectorAll("button"))
      button.onclick = () => {
        if (wanted === button.dataset.view) return;
        wanted = button.dataset.view;
        const apply = () => {
          show(button.dataset.view);
          remember();
        };
        transition?.skipTransition();
        if (!moves.matches || !document.startViewTransition) return apply();
        // Leave the page itself live, so the switch slides while the cards move.
        document.documentElement.classList.add("switching");
        const change = (transition = document.startViewTransition(apply));
        change.ready.catch(() => {});
        change.finished.finally(() => {
          if (transition === change) document.documentElement.classList.remove("switching");
        });
      };
    document.querySelector(".blog-tools").hidden = false;
  }

  // Back returns to the list as the reader left it, search and layout included.
  const back = document.querySelector(".go-back");
  if (back) back.addEventListener("click", (event) => {
    const before = window.navigation?.entries()[window.navigation.currentEntry.index - 1]?.url;
    if (event.ctrlKey || event.metaKey || event.shiftKey || !before || new URL(before).pathname !== back.pathname) return;
    event.preventDefault();
    history.back();
  });

  const tiles = [...document.querySelectorAll(".tiles span")];
  for (const tile of tiles) tile.onclick = () => tile.classList.toggle("moved");
  // On this page stays open beside wide text and folds above narrow text.
  const index = document.querySelector(".page-index");
  if (index) {
    const wide = matchMedia("(min-width: 1200px)");
    const fit = () => (index.open = wide.matches);
    fit();
    wide.onchange = fit;
    const links = [...index.querySelectorAll("a")];
    const sections = links.map((link) => document.getElementById(link.hash.slice(1)));
    index.addEventListener("click", (event) => {
      if (!wide.matches && event.target.closest("a")) index.open = false;
    });
    let reached = -1;
    const track = () => {
      const end = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.querySelector(".site-footer").offsetTop + 60;
      const now = end ? sections.length - 1 : sections.findLastIndex((s) => s.getBoundingClientRect().top < window.innerHeight * .45);
      if (now === reached) return;
      // Each section you reach works one shape.
      for (let i = Math.min(now, reached) + 1; i <= Math.max(now, reached); i++) tiles[i % tiles.length].classList.toggle("moved");
      reached = now;
      links.forEach((link, i) => i === now ? link.setAttribute("aria-current", "location") : link.removeAttribute("aria-current"));
    };
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("resize", track);
    track();
  }
}
