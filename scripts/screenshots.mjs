/**
 * Captures README screenshots and device cover shots with headless Chrome (no extra deps).
 *
 *   npm run dev            # in another terminal
 *   npm run screenshots
 *
 * Env: BASE_URL (default http://localhost:3000), CHROME_PATH (default google-chrome),
 *      ADMIN_USERNAME / ADMIN_PASSWORD from .env.local for the admin screens.
 */
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = process.env.CHROME_PATH ?? "google-chrome";
const ROOT = path.resolve(import.meta.dirname, "..");
const SHOTS_DIR = path.join(ROOT, "docs", "screenshots");
const COVER_DIR = path.join(ROOT, "docs", "cover");
const PORT = 9333;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- Launch Chrome + minimal CDP client ---------- */
const profile = mkdtempSync(path.join(tmpdir(), "griddle-shots-"));
const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    "--hide-scrollbars",
    "--no-first-run",
    "--no-default-browser-check",
    "--force-color-profile=srgb",
    "about:blank",
  ],
  { stdio: "ignore" }
);

let wsUrl;
for (let i = 0; i < 50 && !wsUrl; i++) {
  await sleep(200);
  try {
    const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    wsUrl = targets.find((t) => t.type === "page")?.webSocketDebuggerUrl;
  } catch {
    // not ready yet
  }
}
if (!wsUrl) throw new Error("Could not start Chrome. Set CHROME_PATH to your Chrome binary.");

const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let msgId = 0;
const pending = new Map();
const listeners = new Set();
ws.addEventListener("message", (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(msg.error.message));
    else resolve(msg.result);
  } else if (msg.method) {
    for (const l of listeners) l(msg);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++msgId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
const evaluate = async (expression) =>
  (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result
    ?.value;

await send("Page.enable");
await send("Network.enable");
// Reduced motion: every section renders in its final state (no scroll-reveal gaps).
await send("Emulation.setEmulatedMedia", {
  features: [{ name: "prefers-reduced-motion", value: "reduce" }],
});

/* ---------- Helpers ---------- */
let currentViewport;
async function setViewport({ width, height, scale = 2, mobile = false }) {
  currentViewport = { width, height, scale, mobile };
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: scale,
    mobile,
  });
  await send("Emulation.setTouchEmulationEnabled", { enabled: mobile });
}

async function goto(urlPath) {
  const loaded = new Promise((resolve) => {
    const l = (m) => {
      if (m.method === "Page.loadEventFired") {
        listeners.delete(l);
        resolve();
      }
    };
    listeners.add(l);
  });
  await send("Page.navigate", { url: BASE + urlPath });
  await loaded;
  await settle();
}

async function settle(extra = 700) {
  await evaluate(`(async () => {
    await document.fonts.ready;
    // load lazy images so full-page shots have no blanks
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => (img.loading = "eager"));
    await Promise.all([...document.images].map((img) =>
      img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; })));
    document.querySelector("nextjs-portal")?.remove();
    window.scrollTo(0, 0);
  })()`);
  await sleep(extra);
}

async function capture(file, format, clip) {
  const { data } = await send("Page.captureScreenshot", {
    format,
    ...(format === "png" ? {} : { quality: 88 }),
    captureBeyondViewport: Boolean(clip),
    ...(clip ? { clip } : {}),
  });
  writeFileSync(file, Buffer.from(data, "base64"));
  console.log("✓", path.relative(ROOT, file));
}

async function shot(file, { clipSelector, fullPage = false, format = "webp" } = {}) {
  if (clipSelector) {
    // Size the window to the section and scroll to it. Capturing "beyond the viewport"
    // would stretch full-height sections (100svh hero) and shift everything below.
    const height = await evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(clipSelector)});
      return el ? Math.ceil(el.getBoundingClientRect().height) : null;
    })()`);
    if (!height) throw new Error(`Selector not found: ${clipSelector}`);
    const saved = currentViewport;
    await setViewport({ ...saved, height });
    await evaluate(`(() => {
      document.querySelector("header.sticky")?.style.setProperty("position", "relative");
      const el = document.querySelector(${JSON.stringify(clipSelector)});
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
    })()`);
    await sleep(500);
    await capture(file, format);
    await evaluate(`document.querySelector("header.sticky")?.style.removeProperty("position")`);
    await setViewport(saved);
    await evaluate(`window.scrollTo({ top: 0, behavior: "instant" })`);
    return;
  }
  if (fullPage) {
    const h = await evaluate("document.documentElement.scrollHeight");
    const w = await evaluate("document.documentElement.clientWidth");
    return capture(file, format, { x: 0, y: 0, width: w, height: h, scale: 1 });
  }
  return capture(file, format);
}

async function click(selectorOrText) {
  const ok = await evaluate(`(() => {
    const q = ${JSON.stringify(selectorOrText)};
    let el = null;
    try { el = document.querySelector(q); } catch { /* not a CSS selector: match by text */ }
    el ??= [...document.querySelectorAll("button, a")].find((b) => b.textContent.trim() === q);
    el?.click();
    return Boolean(el);
  })()`);
  if (!ok) throw new Error(`Nothing to click for: ${selectorOrText}`);
  await sleep(900);
}

/** Waits until the chat's streamed answer has stopped changing for 3s (max ~60s). */
async function waitForChatReply() {
  const lastReply = `(() => {
    const bubbles = document.querySelectorAll('[role="dialog"] [aria-live] > div');
    return bubbles[bubbles.length - 1]?.textContent ?? "";
  })()`;
  let previous = "";
  let stableFor = 0;
  for (let i = 0; i < 60; i++) {
    await sleep(1000);
    const text = await evaluate(lastReply);
    stableFor = text && text === previous ? stableFor + 1 : 0;
    if (stableFor >= 3) return;
    previous = text;
  }
  console.warn("• Chat reply did not finish in time");
}

/* ---------- Admin session ---------- */
async function signIn() {
  const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD) return false;
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username: ADMIN_USERNAME, password: ADMIN_PASSWORD }),
  });
  const body = await res.json();
  if (!body.accessToken) return false;
  const { hostname } = new URL(BASE);
  await send("Network.setCookie", {
    name: "griddle_admin_token",
    value: body.accessToken,
    domain: hostname,
    path: "/",
    httpOnly: true,
    sameSite: "Strict",
  });
  return true;
}

/* ---------- Capture ---------- */
mkdirSync(SHOTS_DIR, { recursive: true });
mkdirSync(COVER_DIR, { recursive: true });
const S = (name) => path.join(SHOTS_DIR, name);

try {
  // Public site — desktop
  await setViewport({ width: 1440, height: 900 });
  await goto("/");
  await shot(S("home-hero.webp"));
  await shot(S("home-why.webp"), { clipSelector: "section.bg-paper" });
  await shot(S("home-menu.webp"), { clipSelector: "main > section:nth-of-type(4)" });
  await shot(S("home-best-seller.webp"), { clipSelector: "section.bg-brand" });
  await goto("/menu");
  await shot(S("menu.webp"));

  // Public site — phone
  await setViewport({ width: 390, height: 844, scale: 3, mobile: true });
  await goto("/");
  await shot(S("mobile-home.webp"));
  await goto("/menu");
  await shot(S("mobile-menu.webp"));

  // Admin
  await setViewport({ width: 1440, height: 960 });
  await goto("/admin/login");
  await shot(S("admin-login.webp"));
  if (await signIn()) {
    await goto("/admin");
    await shot(S("admin-overview.webp"));
    await goto("/admin/products");
    await shot(S("admin-products.webp"));
    await click("Edit");
    await shot(S("admin-product-editor.webp"));
    await goto("/admin/categories");
    await shot(S("admin-categories.webp"));
  } else {
    console.warn("• Skipped admin screens (set ADMIN_USERNAME / ADMIN_PASSWORD in .env.local)");
  }

  // Device cover shots (PNG, for mockups) — each device shows a different part of the site
  await send("Network.clearBrowserCookies");

  // Laptop: home page hero
  await setViewport({ width: 1440, height: 900, scale: 2 });
  await goto("/");
  await shot(path.join(COVER_DIR, "laptop.png"), { format: "png" });

  // Tablet: the menu catalog
  await setViewport({ width: 834, height: 1194, scale: 2, mobile: true });
  await goto("/menu");
  await shot(path.join(COVER_DIR, "tablet.png"), { format: "png" });

  // Phone: the chat assistant answering a question (needs OPENROUTER_API_KEY)
  await setViewport({ width: 390, height: 844, scale: 3, mobile: true });
  await goto("/menu");
  // Wait for React to hydrate the chat button before clicking it.
  for (let i = 0; i < 40; i++) {
    const hydrated = await evaluate(`(() => {
      const btn = document.querySelector('button[aria-label="Open chat"]');
      return Boolean(btn && Object.keys(btn).some((k) => k.startsWith("__reactProps")));
    })()`);
    if (hydrated) break;
    await sleep(250);
  }
  await click('button[aria-label="Open chat"]');
  await click("Where are you located?");
  await waitForChatReply();
  await shot(path.join(COVER_DIR, "phone.png"), { format: "png" });
} finally {
  ws.close();
  chrome.kill();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true });
}
