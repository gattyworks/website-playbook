// The HTML it needs:
//   <div class="shots">
//     <div class="shape-tabs" role="tablist"><button role="tab" aria-controls="landscape" aria-selected="true">Landscape</button> … </div>
//     <div class="shot-grid landscape on" role="tabpanel" id="landscape"> … <button data-name="file-name" data-title="Words" data-sizes='[["Full HD", 1920, 1080, ["/shots/one-landscape.webp"]]]'>Save</button> … </div>
//     <dialog id="sizes"><p id="sizes-for"></p><div class="size-list"></div><p class="saved" role="status"></p></dialog><template id="save-icon"><svg …></svg></template>
//   </div>
// Give data-sizes several addresses, such as every slide of a carousel, and they arrive as one zip.
// Shape tabs, and a list of sizes. A picture is resized here in the browser, so every size comes from one large drawing.
{
  const tabs = [...document.querySelectorAll(".shape-tabs button")], panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  const pick = (n, focus) => {
    tabs.forEach((tab, i) => { tab.setAttribute("aria-selected", i === n); tab.tabIndex = i === n ? 0 : -1; panels[i].classList.toggle("on", i === n); });
    if (focus) tabs[n].focus();
    history.replaceState(null, "", "#" + panels[n].id);
  };
  tabs.forEach((tab, i) => {
    tab.onclick = () => pick(i);
    tab.onkeydown = ({ key }) => { const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[key]; if (to !== undefined) pick((to + tabs.length) % tabs.length, true); };
  });
  const wanted = panels.findIndex((panel) => "#" + panel.id === location.hash);
  if (wanted > 0) { pick(wanted); addEventListener("load", () => scrollTo({ top: 0, behavior: "instant" })); }

  const box = document.querySelector("#sizes"), list = box.querySelector(".size-list"), said = box.querySelector(".saved");
  // Draws the picture at the size asked for. A different shape is cut evenly from both edges.
  async function resize(url, w, h) {
    const response = await fetch(url);
    if (!response.ok) throw Error(url);
    const picture = await createImageBitmap(await response.blob()), canvas = Object.assign(document.createElement("canvas"), { width: w, height: h }), pen = canvas.getContext("2d");
    const k = Math.max(w / picture.width, h / picture.height), sw = w / k, sh = h / k;
    pen.imageSmoothingQuality = "high";
    pen.drawImage(picture, (picture.width - sw) / 2, (picture.height - sh) / 2, sw, sh, 0, 0, w, h);
    picture.close();
    const blob = await new Promise((done, fail) => canvas.toBlob((out) => out ? done(out) : fail(Error("empty")), "image/jpeg", .93));
    canvas.width = canvas.height = 0;
    return blob;
  }
  // A zip without compression, because pictures are already small. Several slides then arrive as one file.
  const table = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n; });
  const sum = (bytes) => { let c = -1; for (const b of bytes) c = table[(c ^ b) & 255] ^ c >>> 8; return ~c >>> 0; };
  function zip(files) {
    const parts = [], index = [];
    let at = 0;
    for (const [name, bytes] of files) {
      const title = new TextEncoder().encode(name), crc = sum(bytes), head = new DataView(new ArrayBuffer(30)), row = new DataView(new ArrayBuffer(46));
      const facts = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 8, 0x5c21, true); v.setUint32(o + 10, crc, true); v.setUint32(o + 14, bytes.length, true); v.setUint32(o + 18, bytes.length, true); v.setUint16(o + 22, title.length, true); };
      head.setUint32(0, 0x04034b50, true); facts(head, 4);
      row.setUint32(0, 0x02014b50, true); row.setUint16(4, 20, true); facts(row, 6); row.setUint32(42, at, true);
      parts.push(head, title, bytes);
      index.push(row, title);
      at += 30 + title.length + bytes.length;
    }
    const end = new DataView(new ArrayBuffer(22)), size = index.reduce((n, p) => n + p.byteLength, 0);
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, at, true);
    return new Blob([...parts, ...index, end], { type: "application/zip" });
  }
  async function save(button, name, [, w, h, urls]) {
    if (button.getAttribute("aria-busy") === "true") return;
    button.setAttribute("aria-busy", "true");
    said.textContent = "Preparing…";
    try {
      const made = [];
      for (const url of urls) made.push(await resize(url, w, h));
      const single = made.length === 1, blob = single ? made[0] : zip(await Promise.all(made.map(async (b, i) => [`${name}-${i + 1}.jpg`, new Uint8Array(await b.arrayBuffer())])));
      const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `${name}-${w}x${h}.${single ? "jpg" : "zip"}` });
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      said.textContent = "Saved.";
    } catch { said.textContent = "That didn’t save. Try a smaller size."; } finally { button.removeAttribute("aria-busy"); }
  }
  document.querySelector(".shots").addEventListener("click", (event) => {
    const button = event.target.closest("[data-sizes]");
    if (!button) return;
    box.querySelector("#sizes-for").textContent = button.dataset.title;
    said.textContent = "";
    list.replaceChildren(...JSON.parse(button.dataset.sizes).map((size) => {
      const [label, w, h] = size, row = Object.assign(document.createElement("button"), { type: "button" }), shape = document.createElement("i"), words = document.createElement("span");
      shape.style.cssText = w >= h ? `width:44px;aspect-ratio:${w}/${h}` : `height:44px;aspect-ratio:${w}/${h}`;
      words.append(Object.assign(document.createElement("b"), { textContent: label }), `${w} × ${h}`);
      row.append(shape, words, document.querySelector("#save-icon").content.cloneNode(true));
      row.onclick = () => save(row, button.dataset.name, size);
      return row;
    }));
    box.showModal();
  });
}
