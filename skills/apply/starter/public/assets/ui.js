// Header, dialogs and contact drafts. Any button with aria-controls opens that dialog.
{
  const header = document.querySelector(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 4);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  for (const dialog of document.querySelectorAll("dialog"))
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog || event.target.closest("[data-close]")) dialog.close();
    });
  document.addEventListener("click", (event) => {
    const button = event.target.closest('[aria-haspopup="dialog"]');
    const dialog = button && document.getElementById(button.getAttribute("aria-controls"));
    if (!dialog) return;
    // The browser returns focus to whatever had it, so close the first dialog before opening the next.
    button.closest("dialog")?.close();
    dialog.showModal();
  });
  // Back and forward can restore a page with its menu still open.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) document.querySelectorAll("dialog[open]").forEach((dialog) => dialog.close());
  });

  const contact = document.querySelector("#contact");
  function draft() {
    const { subject, message } = contact.querySelector(":checked").dataset;
    const text = encodeURIComponent(message);
    for (const link of contact.querySelectorAll("[data-route]"))
      link.href = link.href.split("?")[0] + (link.dataset.route === "whatsapp" ? "?text=" + text
        : "?subject=" + encodeURIComponent(subject) + "&body=" + text);
  }
  contact.addEventListener("change", draft);
  window.addEventListener("pageshow", draft); // The browser may restore an earlier choice.

  const path = location.pathname.replace(/\.html$/, "");
  for (const link of document.querySelectorAll(".site-footer a, #menu a"))
    if (link.origin === location.origin) {
      if (link.pathname === path) link.setAttribute("aria-current", "page");
      else if (link.pathname === "/blog" && path.startsWith("/blog/")) link.setAttribute("aria-current", "location");
    }
}
