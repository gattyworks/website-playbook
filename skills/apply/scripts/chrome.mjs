// Drives an installed Chrome or Edge with nothing to install. Needs Node 22 or later.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const places = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
];

// software: draw WebGL without a graphics card. Only for pages you made yourself.
export async function launch({ software = false } = {}) {
  const binary = places.find((path) => path && existsSync(path));
  if (!binary) throw Error("Chrome was not found. Set CHROME to its full path.");
  const profile = mkdtempSync(join(tmpdir(), "playbook-chrome-"));
  const child = spawn(binary, [
    "--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + profile,
    "--no-first-run", "--enable-gpu", "--no-default-browser-check", "--hide-scrollbars", ...(software ? ["--enable-unsafe-swiftshader"] : []),
    // A tab behind another one barely draws, so screenshots and animations stall.
    "--disable-background-timer-throttling", "--disable-backgrounding-occluded-windows", "--disable-renderer-backgrounding", "about:blank",
  ], { stdio: ["ignore", "ignore", "pipe"] });
  const endpoint = await new Promise((resolve, reject) => {
    let log = "";
    const timer = setTimeout(() => reject(Error("Chrome did not start.")), 15000);
    child.stderr.on("data", (chunk) => {
      log += chunk;
      const found = log.match(/ws:\/\/\S+/);
      if (found) { clearTimeout(timer); resolve(found[0]); }
    });
    child.on("error", reject);
  });
  const socket = new WebSocket(endpoint);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let next = 0;
  const waiting = new Map(), listeners = new Set();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) return listeners.forEach((listener) => listener(message));
    const { resolve, reject, timer } = waiting.get(message.id) ?? {};
    if (!waiting.delete(message.id)) return;
    clearTimeout(timer);
    message.error ? reject(Error(message.error.message)) : resolve(message.result);
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++next;
    // Nothing may wait forever. A stuck page should say where it stopped.
    const timer = setTimeout(() => { waiting.delete(id); reject(Error(method + " took over 15 seconds")); }, 15000);
    waiting.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params, sessionId }));
  });

  async function newPage() {
    const { targetId } = await send("Target.createTarget", { url: "about:blank", newWindow: true });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    const call = (method, params) => send(method, params, sessionId);
    const on = (method, run) => {
      const listener = (m) => { if (m.sessionId === sessionId && m.method === method) run(m.params); };
      listeners.add(listener);
      return () => listeners.delete(listener);
    };
    await Promise.all(["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"].map((m) => call(m)));
    const page = {
      call, on,
      size: (width, height, scale = 1, mobile = false) =>
        call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile }),
      media: (features) => call("Emulation.setEmulatedMedia", {
        features: Object.entries(features).map(([name, value]) => ({ name, value })),
      }),
      async goto(url) {
        let stop, timer;
        const loaded = new Promise((resolve, reject) => {
          timer = setTimeout(() => reject(Error("Timed out loading " + url)), 20000);
          stop = page.on("Page.loadEventFired", resolve);
        });
        loaded.catch(() => {});
        try {
          const { errorText } = await call("Page.navigate", { url });
          if (errorText) throw Error(errorText + " at " + url);
          await loaded;
        } finally { clearTimeout(timer); stop(); }
      },
      // Pass a function and plain values. It runs in the page.
      async run(work, ...values) {
        const { result, exceptionDetails: problem } = await call("Runtime.evaluate", {
          expression: `(${work})(...${JSON.stringify(values)})`, awaitPromise: true, returnByValue: true,
        });
        if (problem) throw Error(problem.exception?.description ?? problem.text);
        return result.value;
      },
      async key(key, code = key, keyCode = 0) {
        for (const type of ["keyDown", "keyUp"])
          await call("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: keyCode });
      },
      // A busy computer sometimes refuses the first try.
      async shot(format = "png", quality) {
        for (let tries = 1; ; tries++) {
          try { return Buffer.from((await call("Page.captureScreenshot", { format, quality })).data, "base64"); } catch (error) {
            if (tries === 5) throw error;
            await new Promise((done) => setTimeout(done, 400 * tries));
          }
        }
      },
      close: () => send("Target.closeTarget", { targetId }),
    };
    return page;
  }
  async function close() {
    const gone = new Promise((resolve) => child.once("exit", resolve));
    await send("Browser.close").catch(() => {});
    await Promise.race([gone, new Promise((resolve) => setTimeout(resolve, 2000).unref())]);
    if (child.exitCode === null) child.kill();
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
  }
  return { newPage, close };
}
