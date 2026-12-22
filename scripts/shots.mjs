import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const CHROME = "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe";
const BASE = process.env.PREVIEW_BASE || "http://localhost:3000";
const OUT = process.env.PREVIEW_OUT || "previews";
mkdirSync(OUT, { recursive: true });

const args = process.argv.slice(2);
const mode = args[0] || "all";

async function capture(browser, name, path, viewport, opts = {}) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    isMobile: viewport.width < 600,
    hasTouch: viewport.width < 600,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(String(err)));
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(opts.wait ?? 1200);
  if (opts.fullPage) {
    // Scroll through the page so lazy-loaded images settle before a full-page capture.
    await page.evaluate(async () => {
      const step = Math.max(500, Math.floor(window.innerHeight * 0.8));
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 140));
      }
      window.scrollTo(0, 0);
      await new Promise((resolve) => setTimeout(resolve, 500));
    });
    // Make sure every lazy image has actually finished decoding before the full-page capture.
    await page.evaluate(async () => {
      const images = [...document.querySelectorAll("img")];
      images.forEach((img) => {
        img.loading = "eager";
      });
      await Promise.all(
        images.map((img) =>
          img.complete && img.naturalWidth > 0
            ? Promise.resolve()
            : new Promise((resolve) => {
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
                setTimeout(resolve, 5000);
              }),
        ),
      );
    });
    await page.waitForTimeout(500);
  }
  if (opts.click) await opts.click(page);
  const overflow = await page.evaluate(() => {
    const vw = window.innerWidth;
    const bad = [];
    for (const el of document.querySelectorAll("body *")) {
      const style = window.getComputedStyle(el);
      if (style.position === "fixed" || style.visibility === "hidden") continue;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.right > vw + 2 && rect.left >= -2) {
        bad.push({ tag: el.tagName, cls: String(el.className).slice(0, 90), right: Math.round(rect.right), text: (el.textContent || "").trim().slice(0, 40) });
        if (bad.length >= 8) break;
      }
    }
    return { vw, scrollWidth: document.documentElement.scrollWidth, bad };
  });
  const file = join(OUT, `${name}.png`);
  await page.screenshot({ path: file, fullPage: opts.fullPage ?? false });
  console.log(name, JSON.stringify({ overflow, errors: errors.slice(0, 3) }));
  await context.close();
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true });

if (mode === "all" || mode === "mobile") {
  const m = { width: 390, height: 844 };
  await capture(browser, "home-mobile", "/", m, { fullPage: false });
  await capture(browser, "home-mobile-full", "/", m, { fullPage: true });
  await capture(browser, "shop-mobile", "/shop", m);
  await capture(browser, "product-mobile", "/gifts/the-signature-edit", m);
  await capture(browser, "builder-mobile", "/build-a-box", m);
  await capture(browser, "corporate-mobile", "/corporate", m);
  await capture(browser, "about-mobile", "/about", m);
  await capture(browser, "reviews-mobile", "/reviews", m);
  await capture(browser, "faq-mobile", "/faq", m);
  await capture(browser, "contact-mobile", "/contact", m);
}

if (mode === "all" || mode === "desktop") {
  const d = { width: 1440, height: 1000 };
  await capture(browser, "home-desktop", "/", d, { fullPage: true });
  await capture(browser, "shop-desktop", "/shop", d);
  await capture(browser, "product-desktop", "/gifts/the-signature-edit", d, { fullPage: true });
  await capture(browser, "builder-desktop", "/build-a-box", d, { fullPage: true });
  await capture(browser, "corporate-desktop", "/corporate", d, { fullPage: true });
  await capture(browser, "about-desktop", "/about", d, { fullPage: true });
  await capture(browser, "reviews-desktop", "/reviews", d);
  await capture(browser, "faq-desktop", "/faq", d);
  await capture(browser, "contact-desktop", "/contact", d, { fullPage: true });
}

await browser.close();
