// Serves dist/ and keeps scheduled posts private until their time.
// Add ?sh=a to a blog address to read everything early. That is a shortcut, not a password.

// Returns NaN unless the text is a real date with a time and a timezone.
export function publishTime(text) {
  const [, day, hour] = String(text).match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/) ?? [];
  if (!day || hour === "24") return NaN;
  const check = new Date(day + "T00:00:00Z");
  return !Number.isNaN(+check) && check.toISOString().startsWith(day) ? Date.parse(text) : NaN;
}
// Undo encoding and spare slashes, so no spelling of an address gets past the clock.
export function cleanPath(pathname) {
  let path = pathname;
  for (let i = 0; i < 4; i++) {
    const next = decodeURIComponent(path);
    if (next === path) break;
    path = next;
  }
  // The URL class then settles any ../ that was hiding in the encoding.
  path = new URL("http://x/" + path.replace(/\\/g, "/").replace(/[?#]/g, "").replace(/\/{2,}/g, "/")).pathname;
  return path.replace(/\/{2,}/g, "/").replace(/\/index(\.html)?\/?$/, "").replace(/\.html\/?$/, "").replace(/\/$/, "") || "/";
}

export async function handle(request, env, { schedule, endpoint = "" }, now = Date.now()) {
  if (!["GET", "HEAD"].includes(request.method)) return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  const url = new URL(request.url);
  let path;
  try { path = cleanPath(url.pathname); } catch { path = "/404"; }
  const live = (slug) => publishTime(schedule[slug]) <= now;
  const inBlog = path === "/blog" || path.startsWith("/blog/");
  const preview = inBlog && url.searchParams.get("sh") === "a";
  const slug = path.startsWith("/blog/") ? path.slice(6) : null;
  const missing = path === "/404" || (slug !== null && (!Object.hasOwn(schedule, slug) || (!live(slug) && !preview)));

  // An old ETag must not bring back a list from before a post went live.
  const asked = missing ? new URL("/404", url) : inBlog ? new URL(path, url) : url;
  let response = await env.ASSETS.fetch(new Request(asked, { headers: { Accept: request.headers.get("Accept") ?? "*/*" } }));
  const type = response.headers.get("Content-Type") ?? "";
  const headers = new Headers(response.headers);
  let body = response.body;
  if (/html|xml|plain/.test(type)) {
    body = (await response.text()).replace(/<!--post:([\w-]+)-->([\s\S]*?)<!--\/post-->/g, (_, name, html) =>
      live(name) ? html : preview ? html.replace(/(<p class="eyebrow">)/, `$1<b class="held">${schedule[name] ? "Scheduled" : "Draft"}</b> `) : "");
    if (preview) body = body
      .replace(/href="(\/blog(?:\/[\w-]+)?)(#[^"]*)?"/g, 'href="$1?sh=a$2"')
      .replace("</header>", '</header><p class="preview-note">Preview. Scheduled notes and drafts are showing.</p>');
    headers.delete("ETag");
    headers.delete("Last-Modified");
    headers.delete("Content-Length");
  }
  headers.set("Cache-Control", preview || missing ? "no-store" : response.ok && path.startsWith("/assets/") && url.searchParams.has("v") ? "public, max-age=31536000, immutable" : "no-cache");
  if (preview || missing) headers.set("X-Robots-Tag", "noindex, nofollow");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  const bot = endpoint ? " https://challenges.cloudflare.com" : "";
  headers.set("Content-Security-Policy", `default-src 'self'; script-src 'self'${bot}; frame-src 'self'${bot}; connect-src 'self'${endpoint && " " + endpoint}${bot}; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'`);
  return new Response(request.method === "HEAD" ? null : body, { status: missing ? 404 : response.status, headers });
}
export default {
  async fetch(request, env) {
    return handle(request, env, await import("./.build/data.mjs"));
  },
};
