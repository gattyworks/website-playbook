// A local server that runs the same worker code as production. node serve.mjs [port]
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { handle } from "./worker.mjs";

const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8", ".jpg": "image/jpeg", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".zip": "application/zip" };
const root = resolve("dist");
export const assets = {
  async fetch(request) {
    const path = decodeURIComponent(new URL(request.url).pathname);
    const file = resolve(root, "." + (path === "/" ? "/index.html" : extname(path) ? path : path + ".html"));
    try {
      if (!file.startsWith(root + sep)) throw Error("Outside dist");
      return new Response(await readFile(file), { headers: { "Content-Type": types[extname(file)] ?? "application/octet-stream" } });
    } catch {
      return new Response(await readFile(resolve(root, "404.html")), { status: 404, headers: { "Content-Type": types[".html"] } });
    }
  },
};
export async function start(port) {
  const data = await import("./.build/data.mjs");
  const server = createServer(async (from, to) => {
    try {
      const response = await handle(new Request("http://" + from.headers.host + from.url, { method: from.method }), { ASSETS: assets }, data);
      to.writeHead(response.status, Object.fromEntries(response.headers));
      to.end(Buffer.from(await response.arrayBuffer()));
    } catch (error) {
      console.error(error);
      to.writeHead(500).end();
    }
  });
  await new Promise((ready, fail) => server.once("error", fail).listen(port, "127.0.0.1", ready));
  return server;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.argv[2] ?? 4173);
  await start(port);
  console.log("http://localhost:" + port + "  Preview held posts at /blog?sh=a");
}
