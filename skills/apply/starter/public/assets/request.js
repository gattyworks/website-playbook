// Asks for an email address, checks for bots with Turnstile, then records one request.
// Nothing outside this site loads until someone presses send.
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
    status.textContent = "Sending…";
    try {
      await Promise.race([loadCheck(), stopped]);
      const turnstile = await Promise.race([verify(), stopped]);
      const response = await fetch(box.dataset.endpoint, {
        method: "POST", credentials: "omit", signal: stop.signal, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project: box.dataset.project, session: crypto.randomUUID(), type: "email", step: box.dataset.step, email: form.elements.email.value.trim(), landing: location.pathname, turnstile }),
      });
      // Say thank you only after the server says it saved the request.
      if (!response.ok || (await response.json()).ok !== true) throw Error("Not saved");
      form.reset();
      form.hidden = true;
      fallback.hidden = true;
      status.textContent = "Got it. We’ll email you.";
    } catch {
      status.textContent = "That didn’t go through. Try again, or email us.";
    } finally {
      clearTimeout(timer);
      box.removeEventListener("close", abort);
      if (check.childElementCount) window.turnstile?.remove(check);
      check.replaceChildren();
      submit.disabled = false;
    }
  };
}
