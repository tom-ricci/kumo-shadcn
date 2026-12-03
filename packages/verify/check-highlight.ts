#!/usr/bin/env node
// Checks the highlight hook in built verification apps (packages/verify/verify.sh):
// hovers a ghost button, opens a dropdown and hovers an item, and reads the
// sidebar's active item, with real mouse events in headless Chromium (CDP).
// Under kumo-theme the backgrounds must be Kumo's tint (light 97%, dark
// 26.9%); under kumo-cloudflare the highlight shade (light 96.5%, dark 20.5%).
// Under every theme, plain elements outside Kumo (kumo-demo.tsx) must keep
// Tailwind's defaults: Kumo's items change nothing outside Kumo's names.
// Also saves a screenshot of the states for each app and mode.
//
//   CHROMIUM=... node packages/verify/check-highlight.ts <out-dir> <dist-dir>=<kumo-theme|kumo-cloudflare|kumo-binding> ...
import { spawn } from "node:child_process";
import { readFile, writeFile, mkdir, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { createServer } from "node:http";
import { extname, join } from "node:path";

const [outDir, ...apps] = process.argv.slice(2);
const EXPECTED_L: Record<string, { light: number; dark: number } | undefined> = {
  "kumo-theme": { light: 97, dark: 26.9 },
  "kumo-cloudflare": { light: 96.5, dark: 20.5 },
};
// Tailwind's defaults (theme.css) for the plain elements in kumo-demo.tsx:
// font size and line height in px, the transition duration, no animation.
const PLAIN: Record<string, [string, string]> = { "plain-xs": ["12px", "16px"], "plain-sm": ["14px", "20px"], "plain-base": ["16px", "24px"], "plain-lg": ["18px", "28px"] };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let failed = false;
const report = (ok: boolean, line: string) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${line}`);
  if (!ok) failed = true;
};
await mkdir(outDir, { recursive: true });

// Static server for each dist directory (SPA fallback to index.html).
const types: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const urls = await Promise.all(
  apps.map(
    (arg) =>
      new Promise<string>((resolve) => {
        const dir = arg.split("=")[0];
        const server = createServer(async (req, res) => {
          const path = new URL(req.url ?? "/", "http://x").pathname;
          const file = join(dir, path.includes("..") || path === "/" ? "index.html" : path);
          // Read before writing headers, so a missing file can still fall back to index.html.
          const body = await readFile(file).catch(() => null);
          if (body) res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(body);
          else res.writeHead(200, { "content-type": "text/html" }).end(await readFile(join(dir, "index.html")));
        });
        server.listen(0, "127.0.0.1", () => resolve(`http://127.0.0.1:${(server.address() as { port: number }).port}/`));
        server.unref();
      }),
  ),
);

// Chromium with the DevTools protocol.
const profile = await mkdtemp(join(tmpdir(), "kumo-highlight-"));
const chrome = spawn(process.env.CHROMIUM ?? "chromium", ["--headless", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--window-size=1000,1400",
  // Headless reports no hover-capable pointer, and Tailwind wraps hover: in @media (hover: hover).
  "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4"], { stdio: ["ignore", "ignore", "pipe"] });
// Chromium prints "DevTools listening on ws://..." to stderr once its DevTools
// endpoint is up: wait for that line instead of polling. If Chromium exits or
// fails to start first, fail with what it printed. The timeout is only a
// backstop for a browser that hangs without saying anything.
let chromeLog = "";
let finished = false;
const fail = (why: string): never => {
  console.log(`FAIL highlight: ${why}${chromeLog.trim() ? `\nChromium said:\n${chromeLog.trim()}` : ""}`);
  finished = true;
  chrome.kill();
  process.exit(1);
};
chrome.on("error", (e) => fail(`could not start Chromium (${e.message})`));
chrome.on("exit", (code, signal) => finished || fail(`Chromium exited (${signal ?? `code ${code}`})`));
const browserUrl = await new Promise<string>((resolve) => {
  const timer = setTimeout(() => fail("Chromium printed no DevTools address within 120 s"), 120_000);
  chrome.stderr!.setEncoding("utf8").on("data", (chunk: string) => {
    chromeLog = (chromeLog + chunk).slice(-4000); // keep draining so Chromium never blocks on a full pipe
    const url = chromeLog.match(/DevTools listening on (ws:\/\/\S+)/)?.[1];
    if (url) {
      clearTimeout(timer);
      resolve(url);
    }
  });
});
// Open our own page through the browser connection, then talk to that page.
const opened = (url: string) =>
  new Promise<WebSocket>((resolve) => {
    const socket = new WebSocket(url);
    socket.addEventListener("open", () => resolve(socket), { once: true });
    socket.addEventListener("error", () => fail(`could not connect to DevTools at ${url}`), { once: true });
  });
const browser = await opened(browserUrl);
const targetId = await new Promise<string>((resolve) => {
  browser.addEventListener("message", (e) => {
    const msg = JSON.parse(String(e.data));
    if (msg.id === 1) msg.result?.targetId ? resolve(msg.result.targetId) : fail(`could not open a page (${JSON.stringify(msg.error)})`);
  });
  browser.send(JSON.stringify({ id: 1, method: "Target.createTarget", params: { url: "about:blank" } }));
});
browser.close();
const ws = await opened(`${new URL(browserUrl).origin}/devtools/page/${targetId}`);
let nextId = 0;
const pending = new Map<number, (v: any) => void>();
// If the browser goes away mid-run, fail now instead of waiting on replies that never come.
ws.addEventListener("close", () => {
  if (finished) return;
  console.log("FAIL highlight: the browser closed the DevTools connection");
  process.exit(1);
});
ws.addEventListener("message", (e) => {
  const msg = JSON.parse(String(e.data));
  if (msg.id !== undefined) pending.get(msg.id)?.(msg.result ?? msg);
});
const cdp = (method: string, params: object = {}) =>
  new Promise<any>((resolve) => {
    const id = ++nextId;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });
const evaluate = async (expression: string) => (await cdp("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.value;
// OKLab lightness (%) of an element's computed background, via a canvas.
const lightness = (selector: string) =>
  evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return null;
    const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    c.fillStyle = getComputedStyle(el).backgroundColor; c.fillRect(0, 0, 1, 1);
    const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    const l = Math.cbrt(0.4122214708*r + 0.5363325363*g + 0.0514459929*b), m = Math.cbrt(0.2119034982*r + 0.6806995451*g + 0.1073969566*b), s = Math.cbrt(0.0883024619*r + 0.2817188376*g + 0.6299787005*b);
    return Math.round((0.2104542553*l + 0.793617785*m - 0.0040720468*s) * 1000) / 10;
  })()`);
// Center of an element, or a far corner when it isn't on the page (the
// reading that follows then fails instead of the script crashing).
const center = async (selector: string): Promise<number[]> =>
  (await evaluate(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`)) ?? [999, 999];
const mouse = async (type: string, [x, y]: number[]) => cdp("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });

for (const [i, arg] of apps.entries()) {
  const [dir, theme] = arg.split("=");
  const name = dir.split("/").filter(Boolean).at(-2);
  for (const mode of ["light", "dark"] as const) {
    await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: mode }] });
    await cdp("Page.navigate", { url: urls[i] });
    await sleep(2500);
    const plain: [string, string, string, string, string][] = await evaluate(`[...document.querySelectorAll("[data-check^=plain-]")].map((e) => { const s = getComputedStyle(e); return [e.dataset.check, s.fontSize, s.lineHeight, s.transitionDuration, s.animationName]; })`);
    for (const [check, size, lineHeight, duration, animation] of plain) {
      const [wantSize, wantLine] = PLAIN[check] ?? ["", ""];
      report(size === wantSize && lineHeight === wantLine && duration === "0.15s" && animation === "none",
        `${name} ${mode}: plain ${check.slice(6)} element outside Kumo: ${size}/${lineHeight}, transition ${duration}, animation ${animation} (want Tailwind's ${wantSize}/${wantLine}, 0.15s, none)`);
    }
    report(plain.length === Object.keys(PLAIN).length, `${name} ${mode}: ${plain.length} plain elements found (want ${Object.keys(PLAIN).length})`);
    const want = EXPECTED_L[theme]?.[mode];
    const check = (what: string, got: number | null) =>
      want === undefined || report(got !== null && Math.abs(got - want) <= 0.6, `${name} ${mode}: ${what} background L=${got}% (want ${want}%)`);

    await mouse("mouseMoved", [1, 1]);
    check("sidebar active item", await lightness('[data-check="sidebar-active"]'));
    await mouse("mouseMoved", await center('[data-check="ghost"]'));
    await sleep(500);
    check("ghost button hover", await lightness('[data-check="ghost"]'));
    const trigger = await center('[data-check="dropdown-trigger"]');
    await mouse("mousePressed", trigger);
    await mouse("mouseReleased", trigger);
    await sleep(700);
    await mouse("mouseMoved", await center('[data-check="dropdown-item"]'));
    await sleep(500);
    check("dropdown item highlighted", await lightness('[data-check="dropdown-item"]'));
    const top = (await evaluate(`document.querySelector('[data-check="states"]')?.getBoundingClientRect().top + scrollY`)) ?? 24;
    const shot = await cdp("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 40, y: Math.max(0, top - 24), width: 760, height: 220, scale: 1 } });
    await writeFile(join(outDir, `${name}-${mode}.png`), Buffer.from(shot.data, "base64"));
  }
}
finished = true;
ws.close();
chrome.kill();
process.exit(failed ? 1 : 0);
