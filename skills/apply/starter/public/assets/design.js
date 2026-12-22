{
  const $ = (selector) => document.querySelector(selector), all = (selector) => [...document.querySelectorAll(selector)];
  let timer;
  function say(text) {
    clearTimeout(timer);
    $("#notice").textContent = text;
    timer = setTimeout(() => ($("#notice").textContent = ""), 2500);
  }
  const copy = (text) => navigator.clipboard.writeText(text).then(() => say("Copied"), () => say("Couldn’t copy. Select the text instead."));

  // One section list moves between the side column and the phone sheet.
  const narrow = matchMedia("(max-width: 920px)"), sheet = $("#sections"), links = all("#guide-directory nav a");
  const chapters = links.map((link) => $(link.hash)), find = $("#find-section");
  const place = () => {
    if (sheet.open) sheet.close();
    (narrow.matches ? sheet.querySelector(".sheet") : $(".guide-book aside")).append($("#guide-directory"));
  };
  place();
  narrow.onchange = place;
  find.oninput = () => {
    const query = find.value.trim().toLowerCase();
    links.forEach((link, i) => (link.hidden = !(link.textContent + " " + chapters[i].textContent).toLowerCase().includes(query)));
    $("#no-section").hidden = links.some((link) => !link.hidden);
  };
  links.forEach((link, i) => link.onclick = () => {
    if (sheet.open) sheet.close();
    chapters[i].tabIndex = -1;
    chapters[i].focus({ preventScroll: true });
  });
  const track = () => {
    const end = window.scrollY > 0 && window.scrollY + window.innerHeight >= $(".site-footer").offsetTop + 60;
    const now = end ? links.length - 1 : Math.max(0, chapters.findLastIndex((c) => c.getBoundingClientRect().top <= 200));
    links.forEach((link, i) => i === now ? link.setAttribute("aria-current", "location") : link.removeAttribute("aria-current"));
    $("#guide-now").textContent = links[now].textContent;
  };
  window.addEventListener("scroll", track, { passive: true });
  track();

  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const light = (hex) => rgb(hex).map((v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
    .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
  function contrast() {
    const text = $("#contrast-text").value, back = $("#contrast-back").value;
    const [high, low] = [light(text), light(back)].sort((a, b) => b - a), ratio = (high + .05) / (low + .05);
    Object.assign($("#contrast-sample").style, { color: text, background: back });
    $("#contrast-ratio").textContent = (Math.floor(ratio * 100) / 100).toFixed(2) + " to 1. " + (ratio >= 4.5 ? "Good for any text." : ratio >= 3 ? "Large text and icons only." : "Too close to read.");
  }
  $("#contrast-text").oninput = $("#contrast-back").oninput = contrast;
  contrast();
  const swatches = all("[data-color]");
  for (const swatch of swatches) swatch.onclick = () => {
    const { color, use } = swatch.dataset;
    for (const other of swatches) other.setAttribute("aria-pressed", String(other === swatch));
    $("#tone-name").textContent = swatch.querySelector("b").textContent;
    $("#tone-use").textContent = use;
    $("#tone-values").replaceChildren(...[color.toUpperCase(), `rgb(${rgb(color).join(" ")})`].map((value) =>
      Object.assign(document.createElement("button"), { type: "button", className: "button", textContent: value, onclick: () => copy(value) })));
  };
  swatches[0].click();

  for (const button of all("[data-copy]")) button.onclick = () => copy(button.dataset.copy);
  for (const button of all("[data-svg]")) button.onclick = () => {
    const svg = button.querySelector("svg").cloneNode(true);
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy(svg.outerHTML);
  };
  $("#find-token").oninput = (event) => {
    const query = event.target.value.trim().toLowerCase(), rows = all("[data-copy]");
    for (const row of rows) row.hidden = !(row.dataset.copy + " " + row.dataset.kind).toLowerCase().includes(query);
    $("#no-token").hidden = rows.some((row) => !row.hidden);
  };
  $("#type-size").oninput = (event) => ($("#type-try").style.fontSize = event.target.value + "px");
  const puck = $("#motion-puck"), pick = $("#motion-pick");
  let away = false;
  $("#motion-play").onclick = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return ($("#motion-status").textContent = "Reduced motion is on, so this stays still.");
    const end = puck.parentElement.clientWidth - puck.offsetWidth - 16, at = (there) => ({ transform: `translateX(${there ? end : 0}px)` });
    puck.getAnimations().forEach((animation) => animation.cancel());
    puck.animate([at(away), at(!away)], { duration: Number(pick.value), easing: getComputedStyle(puck).getPropertyValue("--ease-enter"), fill: "forwards" });
    away = !away;
  };
}
