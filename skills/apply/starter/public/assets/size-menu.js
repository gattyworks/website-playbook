// A size menu for any picture. Put the facts on the button:
// data-save='{"name","title","url","width","height","max","sizes":[["Large",2160]],"large":"sharper file","vector":true}'
{
  const menu = Object.assign(document.createElement("div"), { className: "size-menu", popover: "auto" });
  menu.setAttribute("role", "menu");
  const custom = Object.assign(document.createElement("dialog"), { className: "sheet-dialog" });
  custom.setAttribute("aria-label", "Custom width");
  custom.innerHTML = `<form class="sheet size-custom"><label>Width in pixels <input class="field" type="number" min="1" step="1" required></label>
    <p role="status"></p><button class="button" type="submit">Download</button><button class="button quiet" type="button">Cancel</button></form>`;
  document.body.append(menu, custom);
  const input = custom.querySelector("input"), size = custom.querySelector("p"), notice = document.querySelector("#notice");
  let trigger, chosen, timer;
  const items = () => [...menu.querySelectorAll("button")];
  const heightAt = (asset, width) => Math.max(1, Math.round(width * asset.height / asset.width));
  const say = (text) => {
    clearTimeout(timer);
    notice.textContent = text;
    timer = setTimeout(() => (notice.textContent = ""), 3000);
  };
  function open(button, asset) {
    trigger = button;
    menu.setAttribute("aria-label", "Sizes for " + asset.title);
    const row = (label, detail, run) => {
      const item = Object.assign(document.createElement("button"), { type: "button", tabIndex: -1, textContent: label });
      item.setAttribute("role", "menuitem");
      item.append(Object.assign(document.createElement("span"), { textContent: detail }));
      item.onclick = () => { menu.hidePopover(); trigger.focus({ preventScroll: true }); run(); };
      return item;
    };
    menu.replaceChildren(...asset.sizes.map(([label, width]) => row(label, `${width} × ${heightAt(asset, width)}`, () => save(asset, width))),
      row("Custom width", "Up to " + asset.max, () => {
        chosen = asset;
        input.max = asset.max;
        input.value = asset.width;
        measure();
        custom.showModal();
        input.select();
      }));
    menu.showPopover();
    // Open below, or above when there is no room.
    const box = button.getBoundingClientRect(), { offsetWidth: w, offsetHeight: h } = menu;
    const up = innerHeight - box.bottom - 16 < h && box.top > innerHeight - box.bottom;
    menu.style.left = Math.max(12, Math.min(box.left, innerWidth - w - 12)) + "px";
    menu.style.top = Math.max(12, Math.min(up ? box.top - h - 8 : box.bottom + 8, innerHeight - h - 12)) + "px";
    menu.style.transformOrigin = up ? "bottom left" : "top left";
    button.setAttribute("aria-expanded", "true");
    items()[0].focus({ preventScroll: true });
  }
  menu.addEventListener("toggle", (event) => {
    if (event.newState !== "closed") return;
    trigger.setAttribute("aria-expanded", "false");
    if (document.activeElement === document.body || menu.contains(document.activeElement)) trigger.focus({ preventScroll: true });
  });
  // A tap outside only closes the menu. It never presses what is underneath.
  let swallow = false;
  window.addEventListener("pointerdown", (event) => {
    swallow = menu.matches(":popover-open") && !menu.contains(event.target) && !trigger.contains(event.target);
  }, true);
  window.addEventListener("click", (event) => {
    if (!swallow) return;
    swallow = false;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  // The pointer and the arrow keys move the same highlight.
  menu.onpointermove = (event) => { if (event.pointerType === "mouse") event.target.closest("button")?.focus({ preventScroll: true }); };
  menu.onkeydown = (event) => {
    const all = items(), at = all.indexOf(document.activeElement);
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[event.key];
    if (event.key === "Tab") return menu.hidePopover();
    if (next !== undefined) {
      event.preventDefault();
      all[(next + all.length) % all.length].focus();
    }
  };
  for (const name of ["scroll", "resize"])
    window.addEventListener(name, () => { if (menu.matches(":popover-open")) menu.hidePopover(); }, { passive: true });

  async function get(url) {
    const response = await fetch(url);
    if (!response.ok) throw Error("Could not load " + url);
    return response.blob();
  }
  async function draw(blob, width, height, type) {
    const url = URL.createObjectURL(blob), canvas = document.createElement("canvas"), picture = new Image();
    try {
      picture.src = url;
      await picture.decode();
      Object.assign(canvas, { width, height });
      const pen = canvas.getContext("2d");
      pen.imageSmoothingQuality = "high";
      pen.drawImage(picture, 0, 0, width, height);
      return await new Promise((done, fail) => canvas.toBlob((out) => out ? done(out) : fail(Error("Empty picture")), type, .92));
    } finally {
      canvas.width = canvas.height = 0;
      URL.revokeObjectURL(url);
    }
  }
  async function save(asset, width) {
    const button = trigger, height = heightAt(asset, width);
    if (button.getAttribute("aria-busy") === "true") return;
    button.setAttribute("aria-busy", "true");
    say("Preparing your picture…");
    try {
      let blob;
      if (asset.vector) {
        // Give the drawing its final size first, so its edges stay sharp.
        const svg = new DOMParser().parseFromString(await (await get(asset.url)).text(), "image/svg+xml").documentElement;
        svg.setAttribute("width", width);
        svg.setAttribute("height", height);
        blob = await draw(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }), width, height, "image/png");
      } else if (width === asset.width) blob = await get(asset.url);
      else blob = await draw(await get(width > asset.width ? asset.large ?? asset.url : asset.url), width, height, "image/jpeg");
      const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `${asset.name}-${width}x${height}.${blob.type === "image/png" ? "png" : "jpg"}` });
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      say("Saved " + asset.title);
    } catch {
      say("Couldn’t save that size. Try a smaller one.");
    } finally {
      button.removeAttribute("aria-busy");
    }
  }
  function measure() {
    size.textContent = input.validity.valid ? `${input.value} × ${heightAt(chosen, input.valueAsNumber)} px` : `Choose a width from 1 to ${chosen.max} px.`;
  }
  input.oninput = measure;
  custom.querySelector('[type="button"]').onclick = () => custom.close();
  custom.onclick = (event) => { if (event.target === custom) custom.close(); };
  custom.querySelector("form").onsubmit = (event) => {
    event.preventDefault();
    custom.close();
    save(chosen, input.valueAsNumber);
  };
  for (const button of document.querySelectorAll("[data-save]")) {
    const asset = JSON.parse(button.dataset.save);
    button.setAttribute("aria-haspopup", "menu");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", `Download ${asset.title}, choose a size`);
    // A second tap closes the menu instead of reopening it.
    let wasOpen = false;
    button.onpointerdown = () => (wasOpen = button.getAttribute("aria-expanded") === "true");
    button.onclick = () => (wasOpen ? (wasOpen = false) : open(button, asset));
  }
}
