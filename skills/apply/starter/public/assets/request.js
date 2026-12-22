// Asks for an email address, checks for bots with Turnstile, then records one request.
// Nothing outside this site loads until someone presses send.
// Fills a button from left to right while something is being sent. It moves at the usual pace, waits near the end
// if it takes longer, and only reaches the end when the work is really done.
function fill(button, words, usual = 2600) {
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
{
  const box = document.querySelector("#request"), form = box.querySelector("form");
  const submit = form.querySelector('[type="submit"]'), status = box.querySelector('[role="status"]');
  const fallback = box.querySelector(".request-fallback"), check = box.querySelector(".bot-check");
  // A preview never writes to live records. Cloudflare's public test keys start with 1x, 2x or 3x.
  const live = location.hostname === box.dataset.host || /^[123]x0/.test(box.dataset.sitekey);
  let script;
  const loadCheck = () => window.turnstile ? Promise.resolve() : (script ??= new Promise((done, fail) => {
    const tag = Object.assign(document.createElement("script"), { src: "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit", onload: done });
    tag.onerror = () => { script = null; tag.remove(); fail(Error("Check unavailable")); };
    document.head.append(tag);
  }));
  const verify = () => new Promise((done, fail) => window.turnstile.render(check, {
    sitekey: box.dataset.sitekey, appearance: "interaction-only", size: "flexible", callback: done,
    "error-callback": fail, "expired-callback": fail, "timeout-callback": fail,
  }));
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    if (!live) { status.textContent = "This is a preview. Nothing was sent."; return; }
    const stop = new AbortController(), abort = () => stop.abort();
    const stopped = new Promise((_, fail) => stop.signal.addEventListener("abort", () => fail(Error("Stopped"))));
    const timer = setTimeout(abort, 60000);
    box.addEventListener("close", abort, { once: true });
    submit.disabled = true;
    status.textContent = "";
    status.classList.remove("sent");
    const end = fill(submit, "Sending…");
    let worked = false;
    try {
      await Promise.race([loadCheck(), stopped]);
      const turnstile = await Promise.race([verify(), stopped]);
      const response = await fetch(box.dataset.endpoint, {
        method: "POST", credentials: "omit", signal: stop.signal, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project: box.dataset.project, session: crypto.randomUUID(), type: "email", step: box.dataset.step, email: form.elements.email.value.trim(), landing: location.pathname, turnstile }),
      });
      // Say thank you only after the server says it saved the request.
      if (!response.ok || (await response.json()).ok !== true) throw Error("Not saved");
      worked = true;
      await end(true);
      form.reset();
      form.hidden = true;
      fallback.hidden = true;
      status.classList.add("sent");
      status.textContent = "Got it. We’ll email you. Thank you!";
    } catch {
      status.textContent = "That didn’t go through. Try again, or email us.";
    } finally {
      if (!worked) await end(false);
      clearTimeout(timer);
      box.removeEventListener("close", abort);
      if (check.childElementCount) window.turnstile?.remove(check);
      check.replaceChildren();
      submit.disabled = false;
    }
  };
}
